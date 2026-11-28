import crypto from 'crypto';
import { Router } from 'express';
import { literacyProgressSchema } from '../../shared/schemas.ts';
import { db } from '../db.ts';
import { requireAuth, sendError, type AuthedRequest } from '../middleware/auth.ts';

export const literacyRouter = Router();

literacyRouter.get('/progress', requireAuth, (req: AuthedRequest, res) => {
  const rows = db
    .prepare('SELECT lesson_id, completed, quiz_score, updated_at FROM lesson_progress WHERE user_id = ?')
    .all(req.user!.id);
  res.json({ progress: rows });
});

literacyRouter.post('/progress', requireAuth, (req: AuthedRequest, res) => {
  const parsed = literacyProgressSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 400, 'VALIDATION_ERROR', 'Invalid lesson progress payload.');
    return;
  }

  const existing = db
    .prepare('SELECT id, quiz_score FROM lesson_progress WHERE user_id = ? AND lesson_id = ?')
    .get(req.user!.id, parsed.data.lessonId) as { id: string; quiz_score: number } | undefined;

  if (existing) {
    const bestScore = Math.max(existing.quiz_score, parsed.data.quizScore);
    db.prepare(
      `UPDATE lesson_progress SET completed = ?, quiz_score = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(parsed.data.completed ? 1 : 0, bestScore, existing.id);
  } else {
    db.prepare(
      `INSERT INTO lesson_progress (id, user_id, lesson_id, completed, quiz_score) VALUES (?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      req.user!.id,
      parsed.data.lessonId,
      parsed.data.completed ? 1 : 0,
      parsed.data.quizScore
    );
  }

  res.json({ ok: true });
});
