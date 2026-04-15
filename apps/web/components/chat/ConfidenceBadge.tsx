export function ConfidenceBadge({ label }: { label: 'HIGH' | 'MEDIUM' | 'LOW' | 'UNCERTAIN' | 'SYSTEM' }) {
  return <span style={{ border: '1px solid #999', borderRadius: 12, padding: '2px 8px' }}>{label}</span>;
}
