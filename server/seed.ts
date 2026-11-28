import 'dotenv/config';
import { initSchema, seedCoreDataIfEmpty, db } from './db.ts';

initSchema();
seedCoreDataIfEmpty();

const surveyTotal = (db.prepare('SELECT COUNT(*) as c FROM survey_responses').get() as { c: number }).c;
const eventTotal = (db.prepare('SELECT COUNT(*) as c FROM awareness_events').get() as { c: number }).c;
const ticketTotal = (db.prepare('SELECT COUNT(*) as c FROM grievance_tickets').get() as { c: number }).c;

console.log(
  `GramSeva Digital seed complete: ${surveyTotal} field survey responses, ${eventTotal} workshops, ${ticketTotal} sample help-desk tickets.`
);
console.log(
  'Note: Admin/Volunteer/Citizen user accounts are registered interactively or claimed on first run for security.'
);
