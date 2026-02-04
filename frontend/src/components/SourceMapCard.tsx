import { motion } from "framer-motion";
import { Globe, ExternalLink } from "lucide-react";

interface SourceMapCardProps {
  sourceCount: number;
  isAnalyzing: boolean;
}

export const SourceMapCard = ({ sourceCount, isAnalyzing }: SourceMapCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="glow-card p-6"
    >
      <div className="flex items-center gap-2 mb-4">
        <Globe className="w-5 h-5 text-cyber-blue" />
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Source Map
        </h3>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <motion.div
            key={sourceCount}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-4xl font-bold cyber-gradient-text"
          >
            {isAnalyzing ? "..." : sourceCount}
          </motion.div>
          <p className="text-sm text-muted-foreground mt-1">
            {isAnalyzing ? "Searching databases..." : "Verified sources found"}
          </p>
        </div>

        <div className="relative">
          {/* Animated nodes */}
          <div className="w-16 h-16 relative">
            {[...Array(4)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-3 h-3 rounded-full bg-cyber-blue"
                style={{
                  top: `${50 + 35 * Math.sin((i * Math.PI) / 2)}%`,
                  left: `${50 + 35 * Math.cos((i * Math.PI) / 2)}%`,
                  transform: "translate(-50%, -50%)",
                }}
                animate={{
                  scale: isAnalyzing ? [1, 1.5, 1] : 1,
                  opacity: isAnalyzing ? [0.5, 1, 0.5] : 0.8,
                }}
                transition={{
                  duration: 1,
                  repeat: isAnalyzing ? Infinity : 0,
                  delay: i * 0.2,
                }}
              />
            ))}
            <motion.div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              animate={{ rotate: isAnalyzing ? 360 : 0 }}
              transition={{ duration: 3, repeat: isAnalyzing ? Infinity : 0, ease: "linear" }}
            >
              <ExternalLink className="w-5 h-5 text-cyber-glow" />
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
