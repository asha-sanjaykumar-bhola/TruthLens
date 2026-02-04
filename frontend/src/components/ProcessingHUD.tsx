import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, CheckCircle2, Circle } from "lucide-react";
import type { InputMode } from "@/types/api";

interface ProcessingHUDProps {
  isAnalyzing: boolean;
  lastInputType?: InputMode | null;
}

const BASE_SCAN_STEPS = [
  { id: 1, text: "Initializing forensic analysis...", delay: 0 },
  { id: 2, text: "Extracting claims from content...", delay: 800 },
  { id: 3, text: "Searching global news databases...", delay: 2000 },
  { id: 4, text: "Cross-referencing fact-check archives...", delay: 3500 },
  { id: 5, text: "Analyzing bias patterns...", delay: 5000 },
  { id: 6, text: "Calculating trust metrics...", delay: 6500 },
  { id: 7, text: "Compiling forensic report...", delay: 7500 },
];

export const ProcessingHUD = ({ isAnalyzing, lastInputType }: ProcessingHUDProps) => {
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

  // Build dynamic steps: if analyzing an image, insert an image-artifact-check step
  const dynamicSteps = (() => {
    const steps = [...BASE_SCAN_STEPS];
    if (lastInputType === "image") {
      // insert a dedicated image artifact check after news search (after index 2)
      steps.splice(3, 0, { id: 999, text: "Running image artifact detection (EXIF + AI artifact checks)...", delay: 3000 });
      // normalize IDs to sequential integers while preserving order
      return steps.map((s, i) => ({ ...s, id: i + 1 }));
    }
    return steps;
  })();

  useEffect(() => {
    if (!isAnalyzing) {
      setCompletedSteps([]);
      setCurrentStep(0);
      return;
    }

    const timers: NodeJS.Timeout[] = [];

    dynamicSteps.forEach((step) => {
      const timer = setTimeout(() => {
        setCurrentStep(step.id);
        if (step.id > 1) {
          setCompletedSteps((prev) => [...prev, step.id - 1]);
        }
      }, step.delay);
      timers.push(timer);
    });

    return () => timers.forEach(clearTimeout);
  }, [isAnalyzing, /* include dynamicSteps reference so effect reruns when lastInputType changes */ dynamicSteps.length]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="terminal-window rounded-xl overflow-hidden"
    >
      <div className="flex items-center gap-2 px-4 py-3 bg-muted/30 border-b border-border/50">
        <Terminal className="w-4 h-4 text-cyber-blue" />
        <span className="text-sm font-medium">Processing HUD</span>
        <div className="ml-auto flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-destructive/60" />
          <div className="w-3 h-3 rounded-full bg-warning/60" />
          <div className="w-3 h-3 rounded-full bg-success/60" />
        </div>
      </div>

      <div className="p-4 h-[200px] overflow-y-auto space-y-2">
        <AnimatePresence>
          {isAnalyzing ? (
            dynamicSteps.map((step) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ 
                  opacity: currentStep >= step.id ? 1 : 0.3,
                  x: 0 
                }}
                className="flex items-center gap-2 text-sm"
              >
                {completedSteps.includes(step.id) ? (
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                ) : currentStep === step.id ? (
                  <motion.div
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    <Circle className="w-4 h-4 text-cyber-blue shrink-0" />
                  </motion.div>
                ) : (
                  <Circle className="w-4 h-4 text-muted-foreground shrink-0" />
                )}
                <span className={`font-mono ${
                  currentStep === step.id 
                    ? "text-cyber-blue" 
                    : completedSteps.includes(step.id)
                    ? "text-success"
                    : "text-muted-foreground"
                }`}>
                  {step.text}
                </span>
                {currentStep === step.id && (
                  <span className="typing-cursor text-cyber-blue" />
                )}
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-muted-foreground text-sm font-mono"
            >
              <span className="text-cyber-blue">$</span> Awaiting input for verification...
              <span className="typing-cursor" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
