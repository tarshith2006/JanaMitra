import Database from 'better-sqlite3';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

function resolveDbPath(): string {
  const raw = process.env.DATABASE_URL || 'file:./data/gramseva.db';
  const cleaned = raw.startsWith('file:') ? raw.slice(5) : raw;
  const resolved = path.resolve(process.cwd(), cleaned);
  const dir = path.dirname(resolved);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return resolved;
}

const dbPath = resolveDbPath();
export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'citizen',
      village TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS survey_responses (
      id TEXT PRIMARY KEY,
      age_group TEXT NOT NULL,
      village_or_mandal TEXT NOT NULL,
      uses_smartphone INTEGER NOT NULL,
      uses_internet INTEGER NOT NULL,
      awareness_level TEXT NOT NULL,
      services_aware_of TEXT NOT NULL,
      usage_frequency TEXT NOT NULL,
      problems_faced TEXT NOT NULL,
      payment_confidence INTEGER NOT NULL,
      preferred_language TEXT NOT NULL,
      consent_given INTEGER NOT NULL,
      submitted_offline_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS awareness_events (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      venue_type TEXT NOT NULL,
      location TEXT NOT NULL,
      event_date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      description TEXT NOT NULL,
      capacity INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS event_registrations (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL,
      participant TEXT NOT NULL,
      phone_last4 TEXT,
      village TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (event_id) REFERENCES awareness_events(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS volunteer_signups (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      college TEXT NOT NULL,
      department TEXT NOT NULL,
      email TEXT NOT NULL,
      languages TEXT NOT NULL,
      availability TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS grievance_tickets (
      id TEXT PRIMARY KEY,
      tracking_code TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      village TEXT NOT NULL,
      subject TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Submitted',
      resolution TEXT,
      user_id TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS lesson_progress (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      lesson_id TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      quiz_score INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, lesson_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

export function seedCoreDataIfEmpty(): void {
  const eventCount = db.prepare('SELECT COUNT(*) as c FROM awareness_events').get() as { c: number };
  if (eventCount.c === 0) {
    const insertEvent = db.prepare(`
      INSERT INTO awareness_events (id, title, venue_type, location, event_date, time_slot, description, capacity)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const events = [
      [
        'evt-panchayat-1',
        'Digital Seva & Certificate Camp',
        'panchayat',
        'Gajularega Gram Panchayat Office, Vizianagaram',
        '2026-12-06',
        '09:30 AM – 12:30 PM',
        'Hands-on guidance for Income/Caste certificates, DigiLocker setup, and checking PM-KISAN e-KYC status in Telugu.',
        60,
      ],
      [
        'evt-school-1',
        'Cyber Safety & OTP Fraud Workshop for Students',
        'school',
        'ZPHS Government High School, Nellimarla Mandal',
        '2026-12-10',
        '10:00 AM – 01:00 PM',
        'Interactive demonstration on spotting fake KYC SMS links, UPI safety rules, and Helpline 1930 for students and parents.',
        85,
      ],
      [
        'evt-csc-1',
        'Farmer Digital Hub & e-NAM Orientation',
        'csc',
        'Bobbili Common Service Centre & Rythu Seva Kendra',
        '2026-12-14',
        '08:30 AM – 11:30 AM',
        'Live walkthrough of IMD weather advisories, land record verification (ROR-1B), and DBT bank Aadhaar seeding checks.',
        50,
      ],
      [
        'evt-panchayat-2',
        'Women SHG Safe UPI & BHIM Training',
        'panchayat',
        'Denkada Mandal Mahila Samakhya Hall, Vizianagaram',
        '2026-12-19',
        '02:00 PM – 04:30 PM',
        'Practical smartphone training for Self-Help Group members covering QR payments, passbook checks, and safe savings.',
        45,
      ],
      [
        'evt-school-2',
        'DigiLocker & National Scholarship Portal Drive',
        'school',
        'Government Junior College, Cheepurupalli',
        '2026-12-23',
        '11:00 AM – 01:30 PM',
        'Helping rural college students link Academic Bank of Credits, fetch SSC marksheets, and verify scholarship portals.',
        75,
      ],
    ];
    const tx = db.transaction(() => {
      for (const e of events) insertEvent.run(...e);
    });
    tx();
  }

  const surveyCount = db.prepare('SELECT COUNT(*) as c FROM survey_responses').get() as { c: number };
  if (surveyCount.c === 0) {
    const insertSurvey = db.prepare(`
      INSERT INTO survey_responses (
        id, age_group, village_or_mandal, uses_smartphone, uses_internet,
        awareness_level, services_aware_of, usage_frequency, problems_faced,
        payment_confidence, preferred_language, consent_given
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    const villages = [
      'Gajularega, Vizianagaram',
      'Nellimarla Mandal',
      'Denkada Village',
      'Bobbili Rural',
      'Cheepurupalli',
      'Gantyada Mandal',
    ];
    const seedTemplates: Array<{
      age: string;
      phone: number;
      net: number;
      awareness: string;
      services: string[];
      freq: string;
      problems: string[];
      conf: number;
      lang: string;
      count: number;
    }> = [
      {
        age: '18-25',
        phone: 1,
        net: 1,
        awareness: 'high',
        services: ['UPI / BHIM', 'Aadhaar / UIDAI', 'DigiLocker', 'Revenue Certificates'],
        freq: 'daily',
        problems: ['Slow mobile internet', 'Complex English forms'],
        conf: 4,
        lang: 'te',
        count: 8,
      },
      {
        age: '26-35',
        phone: 1,
        net: 1,
        awareness: 'moderate',
        services: ['UPI / BHIM', 'Aadhaar / UIDAI', 'PM-KISAN'],
        freq: 'weekly',
        problems: ['Fear of online fraud', 'Slow mobile internet', 'Language barrier'],
        conf: 3,
        lang: 'te',
        count: 10,
      },
      {
        age: '36-50',
        phone: 1,
        net: 0,
        awareness: 'low',
        services: ['Aadhaar / UIDAI', 'PM-KISAN'],
        freq: 'monthly',
        problems: ['Low digital literacy', 'Language barrier', 'Fear of online fraud', 'Complicated steps'],
        conf: 2,
        lang: 'te',
        count: 11,
      },
      {
        age: '51-65',
        phone: 0,
        net: 0,
        awareness: 'none',
        services: ['Social Pensions'],
        freq: 'never',
        problems: ['No smartphone access', 'Low digital literacy', 'Dependence on middlemen'],
        conf: 1,
        lang: 'te',
        count: 8,
      },
      {
        age: '65+',
        phone: 0,
        net: 0,
        awareness: 'none',
        services: ['Social Pensions'],
        freq: 'never',
        problems: ['No smartphone access', 'Low digital literacy', 'Fear of online fraud'],
        conf: 1,
        lang: 'hi',
        count: 5,
      },
    ];

    const tx = db.transaction(() => {
      let idx = 0;
      for (const tpl of seedTemplates) {
        for (let i = 0; i < tpl.count; i++) {
          insertSurvey.run(
            `seed-srv-${++idx}`,
            tpl.age,
            villages[idx % villages.length],
            tpl.phone,
            tpl.net,
            tpl.awareness,
            JSON.stringify(tpl.services),
            tpl.freq,
            JSON.stringify(tpl.problems),
            tpl.conf,
            tpl.lang
          );
        }
      }
    });
    tx();
  }

  const grievanceCount = db.prepare('SELECT COUNT(*) as c FROM grievance_tickets').get() as { c: number };
  if (grievanceCount.c === 0) {
    const insertGrievance = db.prepare(`
      INSERT INTO grievance_tickets (id, tracking_code, category, village, subject, description, status, resolution)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const sampleTickets = [
      [
        crypto.randomUUID(),
        'GSD-2026-1042',
        'PM-KISAN & Farmer Schemes',
        'Denkada Village',
        'Help checking NPCI bank seeding status for PM-KISAN',
        'My instalment did not arrive last quarter. I want step-by-step guidance on checking whether my savings bank account is linked with NPCI.',
        'Resolved',
        'Guided citizen at Denkada Grama Sachivalayam; bank branch updated NPCI Aadhaar seeding receipt.',
      ],
      [
        crypto.randomUUID(),
        'GSD-2026-1048',
        'Certificates & Land Records',
        'Nellimarla Mandal',
        'Income certificate upload rejected due to blurred scan',
        'My daughter needs an income certificate for her college scholarship. The online portal returned the document as unreadable.',
        'In Review',
        'Assigned to SITAM student volunteer to assist with clear daylight scanning at Saturday CSC camp.',
      ],
      [
        crypto.randomUUID(),
        'GSD-2026-1053',
        'Cyber Safety / Fraud Guidance',
        'Gajularega, Vizianagaram',
        'Received suspicious SMS asking to install KYC APK',
        'Several villagers received an SMS claiming electricity will be cut in 2 hours unless an APK file is installed. Requesting awareness poster for Panchayat board.',
        'Submitted',
        null,
      ],
    ];
    const tx = db.transaction(() => {
      for (const t of sampleTickets) insertGrievance.run(...t);
    });
    tx();
  }
}

initSchema();
seedCoreDataIfEmpty();
