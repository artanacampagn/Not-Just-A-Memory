import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../db/index.js';

export type Permission =
  | 'persona:read' | 'persona:write' | 'persona:admin'
  | 'memory:read'  | 'memory:write'  | 'memory:delete'
  | 'consent:read' | 'consent:write'
  | 'conversation:read' | 'conversation:write';

const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  admin: ['persona:read','persona:write','persona:admin','memory:read','memory:write','memory:delete','consent:read','consent:write','conversation:read','conversation:write'],
  contributor: ['persona:read','memory:read','memory:write','conversation:read','conversation:write'],
  viewer: ['persona:read','memory:read','conversation:read','conversation:write']
};

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });

  try {
    const payload = jwt.verify(token, process.env.JWT_PUBLIC_KEY ?? 'dev-public-key', { algorithms: ['HS256', 'RS256'] }) as { sub: string };
    (req as any).user = await db.users.findById(payload.sub);
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

export function requirePermission(permission: Permission) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const membership = await db.personaMemberships.find({
      personaId: req.params.personaId,
      userId: (req as any).user.id
    });
    if (!membership) return res.status(403).json({ error: 'No access' });

    const permissions = ROLE_PERMISSIONS[membership.role] ?? [];
    if (!permissions.includes(permission)) {
      return res.status(403).json({ error: 'Insufficient permission' });
    }

    (req as any).membership = membership;
    return next();
  };
}
