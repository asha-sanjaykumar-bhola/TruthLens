import { useState } from "react";
import { motion } from "framer-motion";
import { FileSearch, Globe, Languages } from "lucide-react";
import { ForensicReport } from "./ForensicReport";
import { SourceGallery } from "./SourceGallery";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import type { SourceLink } from "@/types/api";

interface AnalysisSectionProps {
  reportOriginal: string;
  reportEnglish: string;
  detectedLang: string;
  sources: SourceLink[];
  trust_score?: number | null;
  is_ai_generated?: boolean | null;
  ai_confidence?: number | null;
}

export const AnalysisSection = ({
  reportOriginal,
  reportEnglish,
  detectedLang,
  sources,
  trust_score = null,
  is_ai_generated = null,
  ai_confidence = null
}: AnalysisSectionProps) => {

  const [activeTab, setActiveTab] = useState<"report" | "sources">("report");
  // Default: show in original/input language. Toggle to switch to English.
  const [showInEnglish, setShowInEnglish] = useState(false);

  const reportMarkdown = showInEnglish ? reportEnglish : reportOriginal;
  const hasBothLanguages = Boolean(reportOriginal && reportEnglish);

  // Show warning when: trust_score < 40 OR ai_confidence > 40
  const shouldWarn =
    (typeof trust_score === "number" && trust_score < 40) ||
    (typeof ai_confidence === "number" && ai_confidence > 40);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="glow-card"
    >
      {/* Tabs */}
      <div className="flex border-b border-border/50">
        <button
          onClick={() => setActiveTab("report")}
          className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all relative ${
            activeTab === "report"
              ? "text-cyber-blue"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <FileSearch className="w-4 h-4" />
          Forensic Report
          {activeTab === "report" && (
            <motion.div
              layoutId="tab-indicator"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyber-blue"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab("sources")}
          className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all relative ${
            activeTab === "sources"
              ? "text-cyber-blue"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Globe className="w-4 h-4" />
          Source Gallery
          {sources.length > 0 && (
            <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-cyber-blue/20 text-cyber-blue">
              {sources.length}
            </span>
          )}
          {activeTab === "sources" && (
            <motion.div
              layoutId="tab-indicator"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyber-blue"
            />
          )}
        </button>
      </div>

      {/* Content */}
      <div className="p-6 min-h-[300px] max-h-[500px] overflow-y-auto">

        {activeTab === "report" ? (
          <>
            {/* LANGUAGE TOGGLE */}
            {hasBothLanguages && (
              <div className="flex items-center gap-3 mb-4 p-3 rounded-lg bg-muted/50 border border-border/50">
                <Languages className="w-4 h-4 text-muted-foreground" />
                <div className="flex-1">
                  <Label htmlFor="lang-toggle" className="text-sm font-medium">
                    {showInEnglish ? "English" : detectedLang}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {showInEnglish ? "Showing report in English" : `Showing report in original language (${detectedLang})`}
                  </p>
                </div>
                <Switch
                  id="lang-toggle"
                  checked={showInEnglish}
                  onCheckedChange={setShowInEnglish}
                />
                <span className="text-sm text-muted-foreground">
                  {showInEnglish ? "EN" : "Original"}
                </span>
              </div>
            )}

            {/* FORENSIC REPORT */}
            <ForensicReport
              markdown={reportMarkdown || "No report available."}
              is_ai_generated={is_ai_generated}
              ai_confidence={ai_confidence}
            />

            {/* MISINFORMATION WARNING */}
            {shouldWarn && (
              <div className="mt-6 p-4 rounded-xl border border-amber-500/40 bg-amber-500/5 shadow-[0_0_20px_rgba(245,158,11,0.15)]">
                <p className="text-sm text-amber-800 dark:text-amber-200 leading-relaxed mb-2">
                  This content may contain misinformation or AI-generated manipulation. Please verify claims before sharing.
                </p>
                <a
                  href="https://cybercrime.gov.in/Default.aspx"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-2.5 py-1.5 text-xs rounded-lg border border-amber-500/50 bg-amber-500/15 text-amber-900 dark:text-amber-100 hover:bg-amber-500/25 hover:border-amber-500/60 transition-colors"
                >
                  Report to Cyber Cell
                </a>
              </div>
            )}
          </>
        ) : (
          <SourceGallery sources={sources} />
        )}

      </div>
    </motion.div>
  );
};