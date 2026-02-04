import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { InputHub } from "@/components/InputHub";
import { ProcessingHUD } from "@/components/ProcessingHUD";
import { TrustScoreCard } from "@/components/TrustScoreCard";
import { BiasMeterCard } from "@/components/BiasMeterCard";
import { SourceMapCard } from "@/components/SourceMapCard";
import { AICard } from "@/components/AICard";
import { AnalysisSection } from "@/components/AnalysisSection";
import { useAnalysis } from "@/hooks/useAnalysis";

const Index = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    metrics,
    sources,
    reportData,
    analyze,
    isAnalyzing,
    lastInputType,
  } = useAnalysis();

  const handledAnalyzeRef = useRef(false);
  useEffect(() => {
    if (handledAnalyzeRef.current) return;
    const analyzeParam = searchParams.get("analyze");
    const type = searchParams.get("type");
    const content = searchParams.get("content");
    if (analyzeParam === "1" && type && content) {
      handledAnalyzeRef.current = true;
      try {
        if (type === "text") {
          const text = decodeURIComponent(escape(atob(content)));
          analyze({ type: "text", content: text });
        } else if (type === "url") {
          const url = decodeURIComponent(content);
          analyze({ type: "text", content: url });
        }
      } catch (_) {}
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, analyze, setSearchParams]);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      
      {/* Background gradient effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-1/2 -left-1/4 w-full h-full bg-gradient-radial from-cyber-blue/5 to-transparent blur-3xl" />
        <div className="absolute -bottom-1/2 -right-1/4 w-full h-full bg-gradient-radial from-alert-red/5 to-transparent blur-3xl" />
      </div>

      <div className="relative z-10 container max-w-7xl mx-auto px-4 pb-12">
        <Header />

        {/* METRICS HUD */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <TrustScoreCard
            score={metrics?.trust_score ?? 0}
            isAnalyzing={isAnalyzing}
          />

          <BiasMeterCard
            biasLevel={metrics?.bias_level ?? 0}
            isAnalyzing={isAnalyzing}
          />

          <SourceMapCard
            sourceCount={sources.length}
            isAnalyzing={isAnalyzing}
          />

          <AICard
            is_ai_generated={metrics?.is_ai_generated ?? null}
            ai_confidence={metrics?.ai_confidence ?? null}
            isAnalyzing={isAnalyzing}
          />
        </div>

        {/* MAIN CONTENT */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* LEFT COLUMN */}
          <div className="space-y-6">
            <InputHub
              onAnalyze={analyze}
              isAnalyzing={isAnalyzing}
            />

            <ProcessingHUD
              isAnalyzing={isAnalyzing}
              lastInputType={lastInputType}
            />
          </div>

          {/* RIGHT COLUMN */}
          <div>
            <AnalysisSection
              reportOriginal={reportData?.report_original ?? ""}
              reportEnglish={reportData?.report_english ?? ""}
              detectedLang={reportData?.detected_lang ?? "English"}
              sources={sources}
              trust_score={metrics?.trust_score ?? null}
              is_ai_generated={metrics?.is_ai_generated ?? null}
              ai_confidence={metrics?.ai_confidence ?? null}
            />
          </div>
        </div>

        {/* FOOTER */}
        <footer className="mt-12 text-center text-xs text-muted-foreground">
          <p>
            TruthLens AI Forensic Dashboard • Powered by Advanced Fact-Checking AI
          </p>
          <p className="mt-1 opacity-60">
            v1.0.0 • API: localhost:8000
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Index;