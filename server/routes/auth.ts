import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Router } from 'express';
import { claimAdminSchema, loginSchema, registerSchema } from '../../shared/schemas.ts';
import type { AuthUser, UserRole } from '../../shared/schemas.ts';
import { db } from '../db.ts';
import {
  clearSessionCookie,
  optionalAuth,
  sendError,
  setSessionCookie,
  signSessionToken,
  type AuthedRequest,
} from '../middleware/auth.ts';

export const authRouter = Router();

interface DbUserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  village: string | null;
}

authRouter.get('/me', optionalAuth, (req: AuthedRequest, res) => {
  res.json({ user: req.user ?? null });
});

authRouter.get('/admin-status', (_req, res) => {
  const row = db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'admin'").get() as { c: number };
  const passcodeConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  res.json({
    adminClaimed: row.c > 0,
    passcodeRequired: passcodeConfigured,
  });
});

authRouter.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid registration details', parsed.error.flatten());
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    sendError(res, 409, 'EMAIL_EXISTS', 'An account with this email already exists.');
    return;
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const id = crypto.randomUUID();
  const village = parsed.data.village ? parsed.data.village.trim() : null;

  db.prepare(
    'INSERT INTO users (id, name, email, password_hash, role, village) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, parsed.data.name, email, passwordHash, parsed.data.role, village);

  const user: AuthUser = { id, name: parsed.data.name, email, role: parsed.data.role, village };
  const token = signSessionToken(user);
  setSessionCookie(req, res, token);
  res.status(201).json({ user });
});

authRouter.post('/claim-admin', async (req, res) => {
  const parsed = claimAdminSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid admin setup input');
    return;
  }

  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  const existingAdmin = db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'admin'").get() as { c: number };

  if (envPasscode) {
    if (!parsed.data.passcode || parsed.data.passcode !== envPasscode) {
      sendError(res, 403, 'INVALID_PASSCODE', 'Admin setup passcode does not match server configuration.');
      return;
    }
  } else if (existingAdmin.c > 0) {
    sendError(res, 403, 'ADMIN_ALREADY_CLAIMED', 'An administrator account has already been claimed. Please sign in.');
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const duplicate = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (duplicate) {
    sendError(res, 409, 'EMAIL_EXISTS', 'This email is already registered.');
    return;
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const id = crypto.randomUUID();
  db.prepare(
    "INSERT INTO users (id, name, email, password_hash, role, village) VALUES (?, ?, ?, ?, 'admin', 'SITAM Vizianagaram')"
  ).run(id, parsed.data.name, email, passwordHash);

  const user: AuthUser = {
    id,
    name: parsed.data.name,
    email,
    role: 'admin',
    village: 'SITAM Vizianagaram',
  };
  const token = signSessionToken(user);
  setSessionCookie(req, res, token);
  res.status(201).json({ user });
});

authRouter.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid credentials');
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const row = db
    .prepare('SELECT id, name, email, password_hash, role, village FROM users WHERE email = ?')
    .get(email) as DbUserRow | undefined;

  if (!row) {
    sendError(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    return;
  }

  const ok = await bcrypt.compare(parsed.data.password, row.password_hash);
  if (!ok) {
    sendError(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    return;
  }

  const user: AuthUser = {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    village: row.village,
  };
  const token = signSessionToken(user);
  setSessionCookie(req, res, token);
  res.json({ user });
});

authRouter.post('/logout', (req, res) => {
  clearSessionCookie(req, res);
  res.json({ ok: true });
});
