import crypto from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { surveySchema } from '../../shared/schemas.ts';
import { db } from '../db.ts';
import { requireAuth, requireRole, sendError } from '../middleware/auth.ts';

export const surveysRouter = Router();

interface SurveyRow {
  id: string;
  age_group: string;
  village_or_mandal: string;
  uses_smartphone: number;
  uses_internet: number;
  awareness_level: string;
  services_aware_of: string;
  usage_frequency: string;
  problems_faced: string;
  payment_confidence: number;
  preferred_language: string;
  created_at: string;
}

const insertSurveyStmt = db.prepare(`
  INSERT INTO survey_responses (
    id, age_group, village_or_mandal, uses_smartphone, uses_internet,
    awareness_level, services_aware_of, usage_frequency, problems_faced,
    payment_confidence, preferred_language, consent_given, submitted_offline_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

surveysRouter.post('/', (req, res) => {
  const parsed = surveySchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid survey response', parsed.error.flatten());
    return;
  }

  const d = parsed.data;
  const id = crypto.randomUUID();
  insertSurveyStmt.run(
    id,
    d.ageGroup,
    d.villageOrMandal,
    d.usesSmartphone ? 1 : 0,
    d.usesInternet ? 1 : 0,
    d.awarenessLevel,
    JSON.stringify(d.servicesAwareOf),
    d.usageFrequency,
    JSON.stringify(d.problemsFaced),
    d.paymentConfidence,
    d.preferredLanguage,
    1,
    d.submittedOfflineAt ?? null
  );

  res.status(201).json({ id, message: 'Survey response recorded anonymously. Thank you for contributing.' });
});

const batchSchema = z.object({
  responses: z.array(surveySchema).min(1).max(25),
});

surveysRouter.post('/batch', (req, res) => {
  const parsed = batchSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 400, 'VALIDATION_ERROR', 'One or more queued survey responses are invalid.');
    return;
  }

  const ids: string[] = [];
  const tx = db.transaction(() => {
    for (const d of parsed.data.responses) {
      const id = crypto.randomUUID();
      insertSurveyStmt.run(
        id,
        d.ageGroup,
        d.villageOrMandal,
        d.usesSmartphone ? 1 : 0,
        d.usesInternet ? 1 : 0,
        d.awarenessLevel,
        JSON.stringify(d.servicesAwareOf),
        d.usageFrequency,
        JSON.stringify(d.problemsFaced),
        d.paymentConfidence,
        d.preferredLanguage,
        1,
        d.submittedOfflineAt ?? null
      );
      ids.push(id);
    }
  });
  tx();

  res.status(201).json({ syncedCount: ids.length, ids });
});

function buildSummary(rows: SurveyRow[]) {
  const total = rows.length;
  const awareCount = rows.filter((r) => r.awareness_level !== 'none').length;
  const unawareCount = total - awareCount;

  const smartphoneUsers = rows.filter((r) => r.uses_smartphone === 1).length;
  const internetUsers = rows.filter((r) => r.uses_internet === 1).length;
  const avgConfidence =
    total > 0
      ? Number((rows.reduce((acc, r) => acc + r.payment_confidence, 0) / total).toFixed(2))
      : 0;

  const degreeMap: Record<string, number> = { none: 0, low: 0, moderate: 0, high: 0 };
  const freqMap: Record<string, number> = { never: 0, monthly: 0, weekly: 0, daily: 0 };
  const ageMap: Record<string, number> = { '18-25': 0, '26-35': 0, '36-50': 0, '51-65': 0, '65+': 0 };
  const problemCounts: Record<string, number> = {};

  for (const r of rows) {
    degreeMap[r.awareness_level] = (degreeMap[r.awareness_level] || 0) + 1;
    freqMap[r.usage_frequency] = (freqMap[r.usage_frequency] || 0) + 1;
    ageMap[r.age_group] = (ageMap[r.age_group] || 0) + 1;
    try {
      const parsedProblems = JSON.parse(r.problems_faced) as string[];
      for (const p of parsedProblems) {
        problemCounts[p] = (problemCounts[p] || 0) + 1;
      }
    } catch {
      // ignore malformed json
    }
  }

  const awarenessPie = [
    { name: 'Aware of Digital Services', value: awareCount },
    { name: 'Not Yet Aware', value: unawareCount },
  ];

  const degreeOfAwareness = [
    { level: 'None', count: degreeMap.none },
    { level: 'Low', count: degreeMap.low },
    { level: 'Moderate', count: degreeMap.moderate },
    { level: 'High', count: degreeMap.high },
  ];

  const usageFrequency = [
    { frequency: 'Never', count: freqMap.never },
    { frequency: 'Monthly', count: freqMap.monthly },
    { frequency: 'Weekly', count: freqMap.weekly },
    { frequency: 'Daily', count: freqMap.daily },
  ];

  const ageBreakdown = Object.entries(ageMap).map(([ageGroup, count]) => ({ ageGroup, count }));

  const problemsIdentified = Object.entries(problemCounts)
    .map(([problem, count]) => ({ problem, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return {
    totalRespondents: total,
    isSmallSample: total < 100,
    sampleNotice:
      total < 100
        ? `Small sample (n = ${total}), not statistically representative of all rural regions.`
        : `Community field sample (n = ${total}). Interpret within surveyed mandals.`,
    smartphoneUsers,
    internetUsers,
    avgPaymentConfidence: avgConfidence,
    awarenessPie,
    degreeOfAwareness,
    usageFrequency,
    ageBreakdown,
    problemsIdentified,
  };
}

// Public lightweight highlight count for Home page (only aggregate counts, no raw rows)
surveysRouter.get('/public-highlights', (_req, res) => {
  const rows = db.prepare('SELECT * FROM survey_responses').all() as SurveyRow[];
  const summary = buildSummary(rows);
  res.json({
    totalRespondents: summary.totalRespondents,
    isSmallSample: summary.isSmallSample,
    sampleNotice: summary.sampleNotice,
    smartphoneUsers: summary.smartphoneUsers,
    internetUsers: summary.internetUsers,
    topProblem: summary.problemsIdentified[0]?.problem || 'Language barrier',
  });
});

// Protected volunteer/admin dashboard insights
surveysRouter.get('/summary', requireAuth, requireRole(['admin', 'volunteer']), (_req, res) => {
  const rows = db.prepare('SELECT * FROM survey_responses ORDER BY created_at DESC').all() as SurveyRow[];
  res.json(buildSummary(rows));
});

function csvSafeCell(value: unknown): string {
  const raw = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

surveysRouter.get('/export', requireAuth, requireRole(['admin', 'volunteer']), (_req, res) => {
  const rows = db.prepare('SELECT * FROM survey_responses ORDER BY created_at DESC').all() as SurveyRow[];
  const headers = [
    'ID',
    'Age Group',
    'Village / Mandal',
    'Smartphone User',
    'Internet User',
    'Awareness Level',
    'Services Aware Of',
    'Usage Frequency',
    'Problems Faced',
    'UPI Confidence (1-5)',
    'Preferred Language',
    'Recorded At',
  ];
  const lines = [headers.map(csvSafeCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.id,
        r.age_group,
        r.village_or_mandal,
        r.uses_smartphone ? 'Yes' : 'No',
        r.uses_internet ? 'Yes' : 'No',
        r.awareness_level,
        r.services_aware_of,
        r.usage_frequency,
        r.problems_faced,
        r.payment_confidence,
        r.preferred_language,
        r.created_at,
      ]
        .map(csvSafeCell)
        .join(',')
    );
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="gramseva-survey-responses.csv"');
  res.send(lines.join('\n'));
});
