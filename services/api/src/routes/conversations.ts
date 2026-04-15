import { Router } from 'express';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { requireConsent } from '../middleware/consent.js';
import { db } from '../db/index.js';

const router = Router({ mergeParams: true });

router.post('/:sessionId/messages', authenticate, requirePermission('conversation:write'), requireConsent(['chat']), async (req, res) => {
  const { sessionId, personaId } = req.params;
  const { content, mode = 'standard' } = req.body;

  const session = await db.conversationSessions.findById(sessionId);
  if (!session || session.userId !== (req as any).user.id) {
    return res.status(404).json({ error: 'Session not found' });
  }

  const dependencySignal = { shouldFriction: false, delta: 0, frictionMessage: '' };

  if (dependencySignal.shouldFriction) {
    return res.json({
      content: dependencySignal.frictionMessage,
      type: 'safety_friction',
      confidence_label: 'SYSTEM',
      sources: []
    });
  }

  const aiResponse = await fetch(`${process.env.AI_SERVICE_URL ?? 'http://localhost:8000'}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: content, personaId, sessionId, childMode: mode === 'child_safe', history: session.recentMessages })
  }).then(async (r) => r.json());

  await db.messages.createMany([
    { sessionId, role: 'user', content, createdAt: new Date() },
    { sessionId, role: 'assistant', content: aiResponse.content, confidenceScore: aiResponse.confidence_score, sourceNodes: aiResponse.sources, isFabricated: aiResponse.is_fabricated }
  ]);

  await db.conversationSessions.increment();

  return res.json(aiResponse);
});

export default router;
