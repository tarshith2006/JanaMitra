import crypto from 'crypto';
import { Router } from 'express';
import { eventRegistrationSchema, volunteerSignupSchema } from '../../shared/schemas.ts';
import { db } from '../db.ts';
import { sendError } from '../middleware/auth.ts';

export const eventsRouter = Router();

eventsRouter.get('/', (_req, res) => {
  const events = db
    .prepare(
      `SELECT e.*,
        (SELECT COUNT(*) FROM event_registrations r WHERE r.event_id = e.id) as registered_count
       FROM awareness_events e
       ORDER BY e.event_date ASC`
    )
    .all();
  res.json({ events });
});

eventsRouter.post('/:id/register', (req, res) => {
  const eventId = String(req.params.id || '');
  const event = db.prepare('SELECT id, capacity FROM awareness_events WHERE id = ?').get(eventId) as
    | { id: string; capacity: number }
    | undefined;
  if (!event) {
    sendError(res, 404, 'EVENT_NOT_FOUND', 'Workshop event not found.');
    return;
  }

  const parsed = eventRegistrationSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid registration input');
    return;
  }

  const countRow = db
    .prepare('SELECT COUNT(*) as c FROM event_registrations WHERE event_id = ?')
    .get(eventId) as { c: number };
  if (countRow.c >= event.capacity) {
    sendError(res, 409, 'EVENT_FULL', 'This workshop has reached seat capacity.');
    return;
  }

  const id = crypto.randomUUID();
  db.prepare(
    'INSERT INTO event_registrations (id, event_id, participant, phone_last4, village) VALUES (?, ?, ?, ?, ?)'
  ).run(id, eventId, parsed.data.participant, parsed.data.phoneLast4 || null, parsed.data.village);

  res.status(201).json({
    id,
    registeredCount: countRow.c + 1,
    message: 'Seat reserved! Show your name at the workshop desk.',
  });
});

eventsRouter.post('/volunteers', (req, res) => {
  const parsed = volunteerSignupSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid volunteer details');
    return;
  }

  const id = crypto.randomUUID();
  db.prepare(
    'INSERT INTO volunteer_signups (id, full_name, college, department, email, languages, availability) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(
    id,
    parsed.data.fullName,
    parsed.data.college,
    parsed.data.department,
    parsed.data.email.toLowerCase(),
    JSON.stringify(parsed.data.languages),
    parsed.data.availability
  );

  res.status(201).json({
    id,
    message: 'Thank you for volunteering with GramSeva Digital! Our SITAM coordinator will contact you.',
  });
});
