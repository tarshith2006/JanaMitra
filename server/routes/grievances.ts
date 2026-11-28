import crypto from 'crypto';
import { Router } from 'express';
import { grievanceCreateSchema, grievanceStatusSchema } from '../../shared/schemas.ts';
import { db } from '../db.ts';
import { optionalAuth, requireAuth, requireRole, sendError, type AuthedRequest } from '../middleware/auth.ts';

export const grievancesRouter = Router();

function generateTrackingCode(): string {
  const num = crypto.randomInt(1000, 9999);
  return `GSD-2026-${num}`;
}

grievancesRouter.get('/', optionalAuth, (req: AuthedRequest, res) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'volunteer')) {
    const tickets = db.prepare('SELECT * FROM grievance_tickets ORDER BY created_at DESC LIMIT 50').all();
    res.json({ tickets });
    return;
  }
  if (req.user) {
    const tickets = db
      .prepare('SELECT * FROM grievance_tickets WHERE user_id = ? ORDER BY created_at DESC LIMIT 20')
      .all(req.user.id);
    res.json({ tickets });
    return;
  }
  // Public recent anonymized examples so first-time visitors see how tracking works
  const publicExamples = db
    .prepare(
      'SELECT id, tracking_code, category, village, subject, status, resolution, created_at FROM grievance_tickets ORDER BY created_at DESC LIMIT 5'
    )
    .all();
  res.json({ tickets: publicExamples });
});

grievancesRouter.get('/track/:code', (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  if (!/^GSD-\d{4}-\d{4}$/.test(code)) {
    sendError(res, 400, 'INVALID_CODE', 'Enter a valid tracking code like GSD-2026-1042.');
    return;
  }
  const ticket = db
    .prepare(
      'SELECT id, tracking_code, category, village, subject, description, status, resolution, created_at, updated_at FROM grievance_tickets WHERE tracking_code = ?'
    )
    .get(code);
  if (!ticket) {
    sendError(res, 404, 'TICKET_NOT_FOUND', 'No ticket found with that tracking code.');
    return;
  }
  res.json({ ticket });
});

grievancesRouter.post('/', optionalAuth, (req: AuthedRequest, res) => {
  const parsed = grievanceCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid ticket details');
    return;
  }

  const id = crypto.randomUUID();
  let trackingCode = generateTrackingCode();
  for (let i = 0; i < 5; i++) {
    const exists = db.prepare('SELECT id FROM grievance_tickets WHERE tracking_code = ?').get(trackingCode);
    if (!exists) break;
    trackingCode = generateTrackingCode();
  }

  db.prepare(
    `INSERT INTO grievance_tickets (id, tracking_code, category, village, subject, description, status, user_id)
     VALUES (?, ?, ?, ?, ?, ?, 'Submitted', ?)`
  ).run(
    id,
    trackingCode,
    parsed.data.category,
    parsed.data.village,
    parsed.data.subject,
    parsed.data.description,
    req.user?.id ?? null
  );

  const created = db.prepare('SELECT * FROM grievance_tickets WHERE id = ?').get(id);
  res.status(201).json({ ticket: created });
});

grievancesRouter.patch('/:id/status', requireAuth, requireRole(['admin', 'volunteer']), (req, res) => {
  const ticketId = String(req.params.id || '');
  const parsed = grievanceStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid status update');
    return;
  }

  const existing = db.prepare('SELECT id FROM grievance_tickets WHERE id = ?').get(ticketId);
  if (!existing) {
    sendError(res, 404, 'TICKET_NOT_FOUND', 'Ticket not found.');
    return;
  }

  db.prepare(
    `UPDATE grievance_tickets
     SET status = ?, resolution = COALESCE(?, resolution), updated_at = datetime('now')
     WHERE id = ?`
  ).run(parsed.data.status, parsed.data.resolution ?? null, ticketId);

  const updated = db.prepare('SELECT * FROM grievance_tickets WHERE id = ?').get(ticketId);
  res.json({ ticket: updated });
});
