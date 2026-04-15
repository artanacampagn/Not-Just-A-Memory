import { ConfidenceBadge } from './ConfidenceBadge';

export function Message({ content, confidence }: { content: string; confidence: 'HIGH' | 'MEDIUM' | 'LOW' | 'UNCERTAIN' | 'SYSTEM' }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <p>{content}</p>
      <ConfidenceBadge label={confidence} />
    </div>
  );
}
