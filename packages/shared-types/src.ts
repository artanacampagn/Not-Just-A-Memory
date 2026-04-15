export type ConfidenceLabel = 'HIGH' | 'MEDIUM' | 'LOW' | 'UNCERTAIN' | 'SYSTEM';

export interface ChatResponse {
  content: string;
  confidence_score: number;
  confidence_label: ConfidenceLabel;
  sources: string[];
  safety_flags: string[];
  is_ai_generated: boolean;
  is_fabricated: boolean;
}
