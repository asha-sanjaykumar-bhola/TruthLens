// Use relative path in production (so Nginx proxy handles it), full URL in dev
export const API_BASE_URL = import.meta.env.PROD ? "" : "http://localhost:8000";

export const startVerification = async (data: any) => {
  const response = await fetch(`${API_BASE_URL}/analyze`, {
    method: "POST",
    body: data, //Form data for files/text
  });
  return response.json();
};

export interface AnalysisMetrics {
  trust_score: number;
  bias_level: number; // -100 to 100, negative = left, positive = right
  report_markdown?: string; // deprecated - use report_original/report_english
  is_ai_generated?: boolean;
  ai_confidence?: number; // 0-100
  bias_label?: string;
  sentiment?: string;
  source_count?: number;
}

export interface SourceLink {
  title: string;
  link: string;
  snippet: string;
  credibility?: 'high' | 'medium' | 'low';
  icon?: string;
}

export interface AnalysisResponse {
  metrics: AnalysisMetrics;
  links: SourceLink[];
  report_original?: string;
  report_english?: string;
  detected_lang?: string;
}

export type AnalysisState = 'idle' | 'analyzing' | 'complete' | 'error';

export type InputMode = 'text' | 'video' | 'image';
