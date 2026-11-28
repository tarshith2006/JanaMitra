import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { AuthUser, UserRole } from '../../shared/schemas.ts';

const COOKIE_NAME = 'gramseva_session';
const TOKEN_TTL_SECONDS = 60 * 60 * 12; // 12 hours

// In-memory random fallback when JWT_SECRET is unset (never hardcoded)
const FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getJwtSecret(): string {
  return process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
    ? process.env.JWT_SECRET.trim()
    : FALLBACK_SECRET;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
}

export function sendError(
  res: Response,
  status: number,
  code: string,
  message: string,
  details?: unknown
): void {
  res.status(status).json({
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
  });
}

export function signSessionToken(user: AuthUser): string {
  return jwt.sign(
    {
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      village: user.village ?? null,
    },
    getJwtSecret(),
    { expiresIn: TOKEN_TTL_SECONDS }
  );
}

export function setSessionCookie(req: Request, res: Response, token: string): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${TOKEN_TTL_SECONDS}`,
    'HttpOnly',
  ];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.append('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req: Request, res: Response): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [`${COOKIE_NAME}=`, 'Path=/', 'Max-Age=0', 'HttpOnly'];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.append('Set-Cookie', parts.join('; '));
}

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieToken = req.cookies?.[COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) {
    return cookieToken;
  }
  return null;
}

export function verifyToken(token: string): AuthUser | null {
  try {
    const payload = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
    if (!payload.sub || !payload.email || !payload.role) return null;
    return {
      id: String(payload.sub),
      name: String(payload.name || ''),
      email: String(payload.email),
      role: payload.role as UserRole,
      village: payload.village ? String(payload.village) : null,
    };
  } catch {
    return null;
  }
}

export function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (token) {
    const user = verifyToken(token);
    if (user) req.user = user;
  }
  next();
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) {
    sendError(res, 401, 'UNAUTHENTICATED', 'Please sign in to access this resource.');
    return;
  }
  const user = verifyToken(token);
  if (!user) {
    clearSessionCookie(req, res);
    sendError(res, 401, 'SESSION_EXPIRED', 'Your session has expired. Please sign in again.');
    return;
  }
  req.user = user;
  next();
}

export function requireRole(allowed: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 401, 'UNAUTHENTICATED', 'Please sign in first.');
      return;
    }
    if (!allowed.includes(req.user.role)) {
      sendError(
        res,
        403,
        'FORBIDDEN',
        'This section is restricted to verified volunteers and administrators.'
      );
      return;
    }
    next();
  };
}

/**
 * CSRF defense-in-depth for cookie-authenticated mutations:
 * Requires X-Requested-With header or same-origin Origin header on state-changing API calls.
 */
export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    next();
    return;
  }
  const customHeader = req.headers['x-requested-with'];
  if (customHeader === 'GramSeva') {
    next();
    return;
  }
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString();
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
    } catch {
      // fall through to rejection
    }
  }
  sendError(res, 403, 'CSRF_CHECK_FAILED', 'Request blocked by origin verification.');
}
