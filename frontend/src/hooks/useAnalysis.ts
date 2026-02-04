import { useState, useCallback } from "react";
import type {
  AnalysisState,
  InputMode,
  SourceLink,
  AnalysisMetrics
} from "@/types/api";

// In production (website build), use relative path.
// In dev or extension, use full backend URL.s
const API_URL =
  import.meta?.env?.PROD
    ? "/analyze"
    : "http://localhost:8000/analyze";

export interface ReportData {
  report_original: string;
  report_english: string;
  detected_lang: string;
  lastInput: string;
}

export const useAnalysis = () => {
  const [state, setState] = useState<AnalysisState>("idle");

  const [metrics, setMetrics] = useState<AnalysisMetrics>({
    trust_score: 0,
    bias_level: 0,
    is_ai_generated: null,
    ai_confidence: null,
    bias_label: undefined,
    sentiment: undefined,
    source_count: undefined
  });

  const [sources, setSources] = useState<SourceLink[]>([]);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastInputType, setLastInputType] = useState<InputMode | null>(null);

  // ---------------------------------------------
  // Normalize Backend Response
  // ---------------------------------------------
  const normalizeResult = (
    result: any,
    inputRef: string
  ): {
    metrics: AnalysisMetrics;
    sources: SourceLink[];
    reportData: ReportData;
  } => {
    const metrics: AnalysisMetrics = {
      trust_score: result.metrics?.trust_score ?? 0,
      bias_level: result.metrics?.bias_level ?? 0,
      is_ai_generated: result.metrics?.is_ai_generated ?? null,
      ai_confidence: result.metrics?.ai_confidence ?? null,
      bias_label: result.metrics?.bias_label,
      sentiment: result.metrics?.sentiment,
      source_count: result.metrics?.source_count
    };

    const sources = result.links ?? [];

    const reportData: ReportData = {
      report_original: result.report_original ?? "",
      report_english: result.report_english ?? "",
      detected_lang: result.detected_lang ?? "English",
      lastInput: inputRef
    };

    return { metrics, sources, reportData };
  };

  // ---------------------------------------------
  // ANALYZE FUNCTION
  // ---------------------------------------------
  const analyze = useCallback(
    async (data: { type: InputMode; content: string | File }) => {
      setState("analyzing");
      setError(null);
      setLastInputType(data.type);

      try {
        // --------------------------
        // TEXT OR URL INPUT
        // --------------------------
        if (data.type === "text") {
          const textContent = data.content as string;

          const bodyPayload: any = {};

          const isUrl = /^https?:\/\//i.test(textContent);

          if (isUrl) {
            bodyPayload.url = textContent;
          } else {
            bodyPayload.text = textContent;
          }

          const response = await fetch(API_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(bodyPayload)
          });

          if (!response.ok) {
            const text = await response.text();
            throw new Error(text || "Analysis failed");
          }

          const result = await response.json();

          if (!result?.metrics) {
            throw new Error(result?.error || "Invalid response from API");
          }

          const inputRef =
            textContent.length > 200
              ? textContent.slice(0, 200) + "..."
              : textContent;

          const { metrics, sources, reportData } =
            normalizeResult(result, inputRef);

          setMetrics(metrics);
          setSources(sources);
          setReportData(reportData);
          setState("complete");
        }

        // --------------------------
        // FILE INPUT
        // --------------------------
        else {
          const file = data.content as File;
          const formData = new FormData();
          formData.append("file", file, file.name);

          const response = await fetch(API_URL, {
            method: "POST",
            body: formData
          });

          if (!response.ok) {
            const text = await response.text();
            throw new Error(text || "Analysis failed");
          }

          const result = await response.json();

          if (!result?.metrics) {
            throw new Error(result?.error || "Invalid response from API");
          }

          const { metrics, sources, reportData } =
            normalizeResult(result, `file:${file.name}`);

          setMetrics(metrics);
          setSources(sources);
          setReportData(reportData);
          setState("complete");
        }
      } catch (err: any) {
        console.error("TruthLens API Error:", err);
        setError(err?.message || "Unknown error");
        setState("error");
      }
    },
    []
  );

  // ---------------------------------------------
  // RESET
  // ---------------------------------------------
  const reset = useCallback(() => {
    setState("idle");
    setMetrics({
      trust_score: 0,
      bias_level: 0,
      is_ai_generated: null,
      ai_confidence: null
    });
    setSources([]);
    setReportData(null);
    setError(null);
    setLastInputType(null);
  }, []);

  return {
    state,
    metrics,
    sources,
    reportData,
    error,
    analyze,
    reset,
    isAnalyzing: state === "analyzing",
    lastInputType
  };
};