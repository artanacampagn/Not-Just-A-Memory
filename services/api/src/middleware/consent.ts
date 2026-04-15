import type { NextFunction, Request, Response } from 'express';
import { db } from '../db/index.js';

export function requireConsent(scopes: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const consent = await db.consentRecords.findLatest(req.params.personaId);

    if (!consent || consent.status !== 'granted') {
      return res.status(403).json({
        error: 'consent_required',
        message: 'This persona has not been activated with consent.',
        required_scopes: scopes
      });
    }

    const missingScopes = scopes.filter((scope) => !consent.scope.includes(scope));
    if (missingScopes.length > 0) {
      return res.status(403).json({
        error: 'scope_insufficient',
        message: `Consent not granted for: ${missingScopes.join(', ')}`,
        missing_scopes: missingScopes
      });
    }

    (req as any).consent = consent;
    return next();
  };
}
