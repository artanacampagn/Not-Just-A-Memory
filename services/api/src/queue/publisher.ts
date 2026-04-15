export async function publishJob(topic: string, payload: Record<string, unknown>) {
  return { topic, payload, queued: true };
}
