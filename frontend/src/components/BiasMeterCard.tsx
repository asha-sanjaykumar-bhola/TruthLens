import { motion } from "framer-motion";
import { Scale } from "lucide-react";

interface BiasMeterCardProps {
  biasLevel: number; // -100 to 100
  isAnalyzing: boolean;
}

export const BiasMeterCard = ({ biasLevel, isAnalyzing }: BiasMeterCardProps) => {
  // Convert -100 to 100 range to 0-100 for positioning
  const position = ((biasLevel + 100) / 200) * 100;

  const getBiasLabel = () => {
    if (Math.abs(biasLevel) < 20) return "Neutral";
    if (biasLevel < -50) return "Strong Left";
    if (biasLevel < -20) return "Left Lean";
    if (biasLevel > 50) return "Strong Right";
    return "Right Lean";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glow-card p-6"
    >
      <div className="flex items-center gap-2 mb-4">
        <Scale className="w-5 h-5 text-cyber-blue" />
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Bias Meter
        </h3>
      </div>

      <div className="space-y-4">
        {/* Gradient bar */}
        <div className="relative h-4 rounded-full overflow-hidden bg-muted">
          <div 
            className="absolute inset-0"
            style={{
              background: "linear-gradient(to right, hsl(220 90% 55%), hsl(var(--muted)), hsl(0 70% 55%))"
            }}
          />
          
          {/* Indicator */}
          <motion.div
            className="absolute top-1/2 -translate-y-1/2 w-4 h-6 rounded-sm bg-foreground border-2 border-background"
            style={{
              boxShadow: "0 0 10px hsl(var(--foreground) / 0.5)"
            }}
            initial={{ left: "50%" }}
            animate={{ left: isAnalyzing ? "50%" : `${position}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>

        {/* Labels */}
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Left</span>
          <motion.span 
            className="font-medium text-foreground"
            key={biasLevel}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {isAnalyzing ? "Analyzing..." : getBiasLabel()}
          </motion.span>
          <span>Right</span>
        </div>
      </div>
    </motion.div>
  );
};
