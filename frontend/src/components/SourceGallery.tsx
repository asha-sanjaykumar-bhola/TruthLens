import { motion } from "framer-motion";
import { ExternalLink, Shield, AlertTriangle, CheckCircle2, Globe } from "lucide-react";
import type { SourceLink } from "@/types/api";

interface SourceGalleryProps {
  sources: SourceLink[];
}

const getCredibilityConfig = (credibility?: string) => {
  switch (credibility) {
    case 'high':
      return {
        icon: CheckCircle2,
        color: 'text-success',
        bg: 'bg-success/10',
        border: 'border-success/30',
        label: 'High Credibility'
      };
    case 'low':
      return {
        icon: AlertTriangle,
        color: 'text-destructive',
        bg: 'bg-destructive/10',
        border: 'border-destructive/30',
        label: 'Low Credibility'
      };
    default:
      return {
        icon: Shield,
        color: 'text-warning',
        bg: 'bg-warning/10',
        border: 'border-warning/30',
        label: 'Medium Credibility'
      };
  }
};

export const SourceGallery = ({ sources }: SourceGalleryProps) => {
  if (sources.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <Globe className="w-12 h-12 mb-4 opacity-50" />
        <p>No sources found yet</p>
        <p className="text-sm">Submit content to discover verified sources</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {sources.map((source, index) => {
        const config = getCredibilityConfig(source.credibility);
        const Icon = config.icon;
        
        return (
          <motion.a
            key={index}
            href={source.link}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`block p-4 rounded-lg border ${config.border} ${config.bg} hover:bg-opacity-20 transition-all group`}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${config.bg}`}>
                <Icon className={`w-5 h-5 ${config.color}`} />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-medium text-foreground truncate group-hover:text-cyber-blue transition-colors">
                    {source.title}
                  </h4>
                  <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                
                <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                  {source.snippet}
                </p>
                
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${config.bg} ${config.color} font-medium`}>
                    {config.label}
                  </span>
                  <span className="text-xs text-muted-foreground truncate">
                    {new URL(source.link).hostname}
                  </span>
                </div>
              </div>
            </div>
          </motion.a>
        );
      })}
    </div>
  );
};
