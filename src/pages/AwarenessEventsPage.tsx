import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Users, X } from 'lucide-react';
import { eventRegistrationSchema, volunteerSignupSchema } from '../../shared/schemas.ts';
import { apiRequest } from '../lib/api.ts';
import { SkeletonCard } from '../components/motion/MotionPrimitives.tsx';

interface AwarenessEventRow {
  id: string;
  title: string;
  venue_type: 'school' | 'panchayat' | 'csc';
  location: string;
  event_date: string;
  time_slot: string;
  description: string;
  capacity: number;
  registered_count: number;
}

const GALLERY_ITEMS = [
  {
    src: '/src/assets/images/workshop_panchayat_digital_1795873439752.jpg',
    title: 'Panchayat Digital Seva Camp',
    caption: 'Student volunteers assisting village elders with smartphone basics and e-governance navigation.',
  },
  {
    src: '/src/assets/images/workshop_school_students_1795873440202.jpg',
    title: 'Rural School Cyber Safety Session',
    caption: 'Interactive demonstration on strong passwords, OTP privacy, and safe browsing for students.',
  },
  {
    src: '/src/assets/images/farmer_mobile_advisory_1795873441253.jpg',
    title: 'Field Walk with Farmers',
    caption: 'Demonstrating IMD weather alerts and PM-KISAN status checks directly beside paddy fields.',
  },
  {
    src: '/src/assets/images/csc_village_kiosk_1795873442548.jpg',
    title: 'Common Service Centre (CSC) Orientation',
    caption: 'Connecting rural citizens with local Digital Seva operators for error-free certificate uploads.',
  },
];

export const AwarenessEventsPage: React.FC = () => {
  const [events, setEvents] = useState<AwarenessEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [venueFilter, setVenueFilter] = useState<'all' | 'panchayat' | 'school' | 'csc'>('all');
  const [registerTarget, setRegisterTarget] = useState<AwarenessEventRow | null>(null);
  const [regForm, setRegForm] = useState({ participant: '', village: '', phoneLast4: '' });
  const [regFeedback, setRegFeedback] = useState<{ ok?: string; err?: string }>({});

  const [volForm, setVolForm] = useState({
    fullName: '',
    college: 'SITAM, Vizianagaram',
    department: 'Computer Science & Engineering',
    email: '',
    languages: ['English', 'Telugu'] as Array<'English' | 'Telugu' | 'Hindi'>,
    availability: 'Weekends' as 'Weekends' | 'Weekdays' | 'Flexible',
  });
  const [volFeedback, setVolFeedback] = useState<{ ok?: string; err?: string }>({});
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const loadEvents = () => {
    setLoading(true);
    apiRequest<{ events: AwarenessEventRow[] }>('/api/events')
      .then((res) => setEvents(res.events))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const filteredEvents =
    venueFilter === 'all' ? events : events.filter((e) => e.venue_type === venueFilter);

  const handleEventRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerTarget) return;
    const parsed = eventRegistrationSchema.safeParse(regForm);
    if (!parsed.success) {
      setRegFeedback({ err: parsed.error.issues[0]?.message || 'Check your inputs.' });
      return;
    }
    try {
      const res = await apiRequest<{ message: string; registeredCount: number }>(
        `/api/events/${registerTarget.id}/register`,
        {
          method: 'POST',
          body: JSON.stringify(parsed.data),
        }
      );
      setRegFeedback({ ok: res.message });
      setRegForm({ participant: '', village: '', phoneLast4: '' });
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === registerTarget.id ? { ...ev, registered_count: res.registeredCount } : ev
        )
      );
    } catch (err) {
      setRegFeedback({ err: err instanceof Error ? err.message : 'Registration failed.' });
    }
  };

  const handleVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = volunteerSignupSchema.safeParse(volForm);
    if (!parsed.success) {
      setVolFeedback({ err: parsed.error.issues[0]?.message || 'Please complete all fields.' });
      return;
    }
    try {
      const res = await apiRequest<{ message: string }>('/api/events/volunteers', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });
      setVolFeedback({ ok: res.message });
      setVolForm((f) => ({ ...f, fullName: '', email: '' }));
    } catch (err) {
      setVolFeedback({ err: err instanceof Error ? err.message : 'Unable to submit signup.' });
    }
  };

  const toggleLanguage = (lang: 'English' | 'Telugu' | 'Hindi') => {
    setVolForm((prev) => {
      const exists = prev.languages.includes(lang);
      const next = exists
        ? prev.languages.filter((l) => l !== lang)
        : [...prev.languages, lang];
      return { ...prev, languages: next };
    });
  };

  return (
    <div className="space-y-12">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold text-[#D95B07] dark:text-[#F97316]">
          Village Outreach · Schools, Panchayats & CSCs
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Awareness Programs & Field Workshops
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Reserve a free seat at upcoming rural digital literacy camps across Vizianagaram mandals or register as a student volunteer.
        </p>
      </div>

      {/* Venue Filter & Calendar Schedule */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            01. Upcoming Workshop Calendar
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'All Venues' },
                { id: 'panchayat', label: 'Panchayat Offices' },
                { id: 'school', label: 'Rural Schools' },
                { id: 'csc', label: 'CSC Kiosks' },
              ] as const
            ).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVenueFilter(v.id)}
                className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition ${
                  venueFilter === v.id
                    ? 'bg-[#0C1B33] text-white dark:bg-[#F97316] dark:text-slate-950'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((ev) => {
              const seatsLeft = Math.max(0, ev.capacity - ev.registered_count);
              return (
                <article
                  key={ev.id}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                      <span className="font-mono-tabular font-semibold text-[#D95B07] dark:text-[#F97316]">
                        {ev.event_date}
                      </span>
                      <span className="capitalize">{ev.venue_type}</span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                      {ev.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {ev.description}
                    </p>
                    <div className="mt-4 space-y-1.5 text-xs text-[var(--text-secondary)]">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                        {ev.location}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                        {ev.time_slot}
                      </p>
                      <p className="flex items-center gap-1.5 font-mono-tabular">
                        <Users className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                        {ev.registered_count} registered · {seatsLeft} seats available
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={seatsLeft === 0}
                    onClick={() => {
                      setRegisterTarget(ev);
                      setRegFeedback({});
                    }}
                    className="mt-5 min-h-[44px] w-full rounded-xl bg-[#D95B07] px-4 text-sm font-semibold text-white transition hover:bg-[#BE4D04] disabled:opacity-45"
                  >
                    {seatsLeft === 0 ? 'Workshop Full' : 'Register Free Seat'}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Gallery with Lightbox */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          02. Field Drive Photo Gallery
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-left transition hover:border-[#D95B07]"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[var(--bg-surface-muted)]">
                <img
                  src={item.src}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  {item.title}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Student Volunteer Sign-up */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            03. Student Volunteer Sign-Up
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Join B.Tech student volunteers from SITAM and partner colleges to conduct weekend village literacy camps in Telugu, Hindi, and English.
          </p>
        </div>

        <form onSubmit={handleVolunteerSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="vol-name" className="block text-xs font-semibold text-[var(--text-primary)]">
              Full Name
            </label>
            <input
              id="vol-name"
              required
              value={volForm.fullName}
              onChange={(e) => setVolForm((f) => ({ ...f, fullName: e.target.value }))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label htmlFor="vol-email" className="block text-xs font-semibold text-[var(--text-primary)]">
              Email Address
            </label>
            <input
              id="vol-email"
              type="email"
              required
              value={volForm.email}
              onChange={(e) => setVolForm((f) => ({ ...f, email: e.target.value }))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label htmlFor="vol-college" className="block text-xs font-semibold text-[var(--text-primary)]">
              College / Institution
            </label>
            <input
              id="vol-college"
              required
              value={volForm.college}
              onChange={(e) => setVolForm((f) => ({ ...f, college: e.target.value }))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label htmlFor="vol-dept" className="block text-xs font-semibold text-[var(--text-primary)]">
              Department
            </label>
            <input
              id="vol-dept"
              required
              value={volForm.department}
              onChange={(e) => setVolForm((f) => ({ ...f, department: e.target.value }))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[var(--text-primary)]">
              Languages Spoken
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {(['English', 'Telugu', 'Hindi'] as const).map((lang) => (
                <label
                  key={lang}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-primary)]"
                >
                  <input
                    type="checkbox"
                    checked={volForm.languages.includes(lang)}
                    onChange={() => toggleLanguage(lang)}
                    className="accent-[#D95B07]"
                  />
                  {lang}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="vol-avail" className="block text-xs font-semibold text-[var(--text-primary)]">
              Availability
            </label>
            <select
              id="vol-avail"
              value={volForm.availability}
              onChange={(e) =>
                setVolForm((f) => ({
                  ...f,
                  availability: e.target.value as 'Weekends' | 'Weekdays' | 'Flexible',
                }))
              }
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            >
              <option value="Weekends">Weekends</option>
              <option value="Weekdays">Weekdays</option>
              <option value="Flexible">Flexible</option>
            </select>
          </div>

          <div className="md:col-span-2">
            {volFeedback.err && (
              <p role="alert" className="mb-3 text-xs font-semibold text-red-600 dark:text-red-400">
                {volFeedback.err}
              </p>
            )}
            {volFeedback.ok && (
              <p role="status" className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#15803D] dark:text-[#22C55E]">
                <CheckCircle2 className="h-4 w-4" />
                {volFeedback.ok}
              </p>
            )}
            <button
              type="submit"
              className="min-h-[46px] rounded-xl bg-[#15803D] px-6 text-sm font-semibold text-white transition hover:bg-[#166534]"
            >
              Submit Volunteer Application
            </button>
          </div>
        </form>
      </section>

      {/* Workshop Seat Registration Modal */}
      {registerTarget && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[var(--text-muted)]">{registerTarget.event_date}</p>
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  {registerTarget.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRegisterTarget(null)}
                aria-label="Close registration modal"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleEventRegister} className="mt-5 space-y-4">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold text-[var(--text-primary)]">
                  Your Name
                </label>
                <input
                  id="reg-name"
                  required
                  value={regForm.participant}
                  onChange={(e) => setRegForm((f) => ({ ...f, participant: e.target.value }))}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label htmlFor="reg-village" className="block text-xs font-semibold text-[var(--text-primary)]">
                  Village / Mandal
                </label>
                <input
                  id="reg-village"
                  required
                  value={regForm.village}
                  onChange={(e) => setRegForm((f) => ({ ...f, village: e.target.value }))}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label htmlFor="reg-phone" className="block text-xs font-semibold text-[var(--text-primary)]">
                  Last 4 Digits of Phone (Optional, for check-in only)
                </label>
                <input
                  id="reg-phone"
                  maxLength={4}
                  placeholder="e.g. 4821"
                  value={regForm.phoneLast4}
                  onChange={(e) => setRegForm((f) => ({ ...f, phoneLast4: e.target.value }))}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 font-mono-tabular text-sm text-[var(--text-primary)]"
                />
              </div>

              {regFeedback.err && <p className="text-xs font-semibold text-red-600">{regFeedback.err}</p>}
              {regFeedback.ok && <p className="text-xs font-semibold text-[#15803D]">{regFeedback.ok}</p>}

              <button
                type="submit"
                className="min-h-[44px] w-full rounded-xl bg-[#D95B07] text-sm font-semibold text-white hover:bg-[#BE4D04]"
              >
                Confirm Workshop Seat
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Gallery Lightbox */}
      {lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-[#0C1B33] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={GALLERY_ITEMS[lightboxIdx].src}
              alt={GALLERY_ITEMS[lightboxIdx].title}
              referrerPolicy="no-referrer"
              className="max-h-[70vh] w-full object-contain bg-black"
            />
            <div className="flex items-center justify-between gap-4 p-5">
              <div>
                <h3 className="font-display text-lg font-semibold">
                  {GALLERY_ITEMS[lightboxIdx].title}
                </h3>
                <p className="mt-1 text-sm text-slate-300">{GALLERY_ITEMS[lightboxIdx].caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close lightbox"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/20 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
