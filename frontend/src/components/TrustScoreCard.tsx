import { motion } from "framer-motion";
import { Shield } from "lucide-react";

interface TrustScoreCardProps {
  score: number;
  isAnalyzing: boolean;
}

export const TrustScoreCard = ({ score, isAnalyzing }: TrustScoreCardProps) => {
  const r = 40; // radius
  const circumference = 2 * Math.PI * r;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  
  const getScoreColor = () => {
    if (score >= 70) return "hsl(var(--trust-green))";
    if (score >= 40) return "hsl(var(--warning))";
    return "hsl(var(--alert-red))";
  };

  const getScoreLabel = () => {
    if (score >= 70) return "Verified";
    if (score >= 40) return "Caution";
    return "Unreliable";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className={`glow-card p-6 ${isAnalyzing ? 'pulse-glow' : ''}`}
    >
      <div className="flex items-center gap-2 mb-4">
        <Shield className="w-5 h-5 text-cyber-blue" />
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Trust Score
        </h3>
      </div>
      
      <div className="flex items-center justify-center">
        <div className="relative w-28 h-28">
          {/* Background circle */}
          <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className="w-full h-full">
            <circle
              cx="50"
              cy="50"
              r={r}
              stroke="hsl(var(--muted))"
              strokeWidth="8"
              fill="none"
            />
            {/* Progress circle */}
            <motion.circle
              cx="50"
              cy="50"
              r={r}
              stroke={getScoreColor()}
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: isAnalyzing ? circumference : strokeDashoffset }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              style={{
                filter: `drop-shadow(0 0 8px ${getScoreColor()})`,
              }}
            />
          </svg>
          
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <motion.span
              key={score}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-3xl font-bold leading-none"
              style={{ color: getScoreColor() }}
            >
              {isAnalyzing ? "—" : score}
            </motion.span>
            <span className="text-xs text-muted-foreground">
              {isAnalyzing ? "Scanning..." : getScoreLabel()}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
