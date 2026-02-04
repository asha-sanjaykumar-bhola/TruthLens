import { motion } from "framer-motion";
import { Shield, Scan } from "lucide-react";

export const Header = () => {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-between py-6"
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyber-blue to-cyber-glow">
            <Shield className="w-6 h-6 text-background" />
          </div>
          <motion.div
            className="absolute -inset-1 rounded-xl bg-cyber-blue/30 blur-sm -z-10"
            animate={{ opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>
        
        <div>
          <h1 className="text-xl font-bold tracking-tight">
            <span className="cyber-gradient-text">TruthLens</span>
            <span className="text-muted-foreground font-normal ml-2">AI</span>
          </h1>
          <p className="text-xs text-muted-foreground">Forensic Verification System</p>
        </div>
      </div>

      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/50 border border-border/50">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        >
          <Scan className="w-4 h-4 text-cyber-blue" />
        </motion.div>
        <span className="text-xs font-medium text-muted-foreground">
          System Online
        </span>
        <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
      </div>
    </motion.header>
  );
};
