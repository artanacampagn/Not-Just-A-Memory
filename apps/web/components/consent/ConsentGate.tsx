export function ConsentGate({ allowed, children }: { allowed: boolean; children: React.ReactNode }) {
  if (!allowed) return <p>Consent is required before this feature can be used.</p>;
  return <>{children}</>;
}
