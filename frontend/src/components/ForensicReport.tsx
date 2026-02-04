import { motion } from "framer-motion";
import { FileText } from "lucide-react";

interface ForensicReportProps {
  markdown: string;
  is_ai_generated?: boolean | null;
  ai_confidence?: number | null;
}

export const ForensicReport = ({ markdown, is_ai_generated = null, ai_confidence = null }: ForensicReportProps) => {
  // Simple markdown-to-JSX conversion
  const renderMarkdown = (text: string) => {
    const lines = text.split('\n');
    
    return lines.map((line, i) => {
      // Headers
      if (line.startsWith('### ')) {
        return (
          <h3 key={i} className="text-lg font-semibold mt-4 mb-2 text-cyber-blue">
            {line.replace('### ', '')}
          </h3>
        );
      }
      if (line.startsWith('## ')) {
        return (
          <h2 key={i} className="text-xl font-bold mt-6 mb-3 cyber-gradient-text">
            {line.replace('## ', '')}
          </h2>
        );
      }
      if (line.startsWith('# ')) {
        return (
          <h1 key={i} className="text-2xl font-bold mt-6 mb-4">
            {line.replace('# ', '')}
          </h1>
        );
      }
      
      // Bold
      if (line.includes('**')) {
        const parts = line.split(/\*\*(.*?)\*\*/g);
        return (
          <p key={i} className="mb-2">
            {parts.map((part, j) => 
              j % 2 === 1 ? <strong key={j} className="text-foreground">{part}</strong> : part
            )}
          </p>
        );
      }
      
      // Lists
      if (line.startsWith('- ')) {
        return (
          <li key={i} className="ml-4 mb-1 list-disc list-inside text-muted-foreground">
            {line.replace('- ', '')}
          </li>
        );
      }
      
      // Empty lines
      if (line.trim() === '') {
        return <div key={i} className="h-2" />;
      }
      
      // Regular paragraphs
      return (
        <p key={i} className="mb-2 text-muted-foreground leading-relaxed">
          {line}
        </p>
      );
    });
  };

  const renderAIBadge = () => {
    if (is_ai_generated == null || ai_confidence == null) return null;
    const conf = Math.round(ai_confidence);
    if (is_ai_generated) {
      return (
        <div className="mb-4 inline-flex items-center gap-3 px-3 py-1 rounded-md bg-destructive/10 text-destructive text-sm">
          <strong>Potential AI-generated content</strong>
          <span className="opacity-80">Confidence: {conf}%</span>
        </div>
      );
    }
    return (
      <div className="mb-4 inline-flex items-center gap-3 px-3 py-1 rounded-md bg-success/10 text-success text-sm">
        <strong>No AI artifacts detected</strong>
        <span className="opacity-80">Confidence: {conf}%</span>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {markdown ? (
        <div className="prose prose-invert max-w-none">
          {/* AI badge */}
          {renderAIBadge()}
          {renderMarkdown(markdown)}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <FileText className="w-12 h-12 mb-4 opacity-50" />
          <p>No analysis report yet</p>
          <p className="text-sm">Submit content to generate a forensic report</p>
        </div>
      )}
    </motion.div>
  );
};
