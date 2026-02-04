import { motion } from "framer-motion";
import { Cpu } from "lucide-react";

interface AICardProps {
  is_ai_generated?: boolean | null;
  ai_confidence?: number | null;
  isAnalyzing: boolean;
}

export const AICard = ({ is_ai_generated = null, ai_confidence = null, isAnalyzing }: AICardProps) => {
  const conf = ai_confidence != null ? Math.round(ai_confidence) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className={`glow-card p-4 ${isAnalyzing ? 'pulse-glow' : ''}`}
    >
      <div className="flex items-center gap-2 mb-2">
        <Cpu className="w-5 h-5 text-cyber-blue" />
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">AI Detection</h3>
      </div>

      <div className="mt-3">
        {is_ai_generated == null || conf == null ? (
          <p className="text-sm text-muted-foreground">No AI analysis available</p>
        ) : is_ai_generated ? (
          <div className="text-sm text-destructive">
            <p className="font-semibold">Potentially AI-generated</p>
            <p className="opacity-80">Confidence {conf}%</p>
          </div>
        ) : (
          <div className="text-sm text-success">
            <p className="font-semibold">No AI artifacts detected</p>
            <p className="opacity-80">Confidence {conf}%</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
