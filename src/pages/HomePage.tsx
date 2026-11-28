import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CreditCard,
  Landmark,
  ShieldCheck,
  Sprout,
  Sun,
  Moon,
  Users,
  Briefcase,
} from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import { OfficialPortalLink } from '../components/OfficialPortalLink.tsx';
import {
  AnimatedCounter,
  MagneticButton,
  ScrollReveal,
  SplitTextReveal,
  TiltCard3D,
  usePrefersReducedMotion,
} from '../components/motion/MotionPrimitives.tsx';

gsap.registerPlugin(ScrollTrigger);

const VillageScene3D = lazy(() =>
  import('../components/three/VillageScene3D.tsx').then((m) => ({ default: m.VillageScene3D }))
);

interface PublicSurveyHighlight {
  totalRespondents: number;
  isSmallSample: boolean;
  sampleNotice: string;
  smartphoneUsers: number;
  internetUsers: number;
  topProblem: string;
}

const SERVICE_PILLARS = [
  {
    code: 'G2C',
    title: 'Citizen Services',
    desc: 'Birth, caste & income certificates, land records (ROR-1B), Aadhaar, DigiLocker, and social security pensions.',
    count: '6 verified guides',
    icon: Users,
    to: '/services?category=G2C',
  },
  {
    code: 'Payments',
    title: 'UPI, BHIM & DBT',
    desc: 'Safe QR payments, NPCI bank seeding checks, and direct benefit transfers straight to family accounts.',
    count: '2 payment guides',
    icon: CreditCard,
    to: '/services?category=Payments',
  },
  {
    code: 'Agriculture',
    title: 'PM-KISAN, e-NAM & IMD',
    desc: 'Income support e-KYC, transparent mandi auctions, and daily district weather advisories for farmers.',
    count: '3 farmer portals',
    icon: Sprout,
    to: '/services?category=Agriculture',
  },
  {
    code: 'G2B',
    title: 'Rural Micro-Business',
    desc: 'Free Udyam MSME registration, MUDRA credit pathways, and PM Vishwakarma artisan support.',
    count: '1 enterprise portal',
    icon: Briefcase,
    to: '/services?category=G2B',
  },
  {
    code: 'G2G',
    title: 'Panchayat Transparency',
    desc: 'Inspect village development plans, public budgets, and completed works through e-Gram Swaraj.',
    count: '1 transparency guide',
    icon: Landmark,
    to: '/services?category=G2G',
  },
  {
    code: 'G2E',
    title: 'Rural Functionaries',
    desc: 'Official Ministry of Rural Development circulars, MGNREGA frameworks, and village staff digital tools.',
    count: '1 staff resource',
    icon: Building2,
    to: '/services?category=G2E',
  },
];

export const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();

  const pageRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const [nightValue, setNightValue] = useState(0);
  const [manualOverride, setManualOverride] = useState(false);
  const [highlights, setHighlights] = useState<PublicSurveyHighlight | null>(null);

  useEffect(() => {
    apiRequest<PublicSurveyHighlight>('/api/surveys/public-highlights')
      .then(setHighlights)
      .catch(() => {
        // Non-blocking fallback
      });
  }, []);

  // Lenis smooth scroll + GSAP ScrollTrigger scrubbing day->night village transition
  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: pageRef.current,
        start: 'top top',
        end: '+=1600',
        scrub: 0.6,
        onUpdate: (self) => {
          if (!manualOverride) {
            scrollProgressRef.current = self.progress;
            setNightValue(self.progress);
          }
        },
      });
    }, pageRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reducedMotion, manualOverride]);

  const handleManualTimeSlider = (val: number) => {
    setManualOverride(true);
    scrollProgressRef.current = val;
    setNightValue(val);
  };

  return (
    <div ref={pageRef} className="relative">
      {/* SECTION 1: Full-Screen Cinematic 3D Rural-to-Digital Hero */}
      <section className="relative min-h-[calc(100vh-4rem)] w-full overflow-hidden border-b border-[var(--border-subtle)]">
        {/* 3D Canvas Layer (Lazy loaded with Suspense loader + automatic 2D fallback) */}
        <div className="absolute inset-0 z-0">
          <Suspense
            fallback={
              <div className="civic-mesh-bg flex h-full w-full flex-col items-center justify-center bg-[var(--bg-canvas)]">
                <div className="h-1.5 w-48 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                  <div className="h-full w-2/3 animate-pulse rounded-full bg-[#D95B07]" />
                </div>
                <p className="mt-3 text-xs font-medium text-[var(--text-muted)]">
                  Preparing 3D rural-to-digital village scene...
                </p>
              </div>
            }
          >
            <VillageScene3D
              scrollProgressRef={scrollProgressRef}
              reducedMotion={reducedMotion}
              nightPreviewValue={nightValue}
            />
          </Suspense>
        </div>

        {/* Measured readability scrim on left flank only — keeps center/right 3D island clear */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#071226]/82 via-[#071226]/42 to-transparent"
        />

        {/* Semantic DOM Hero Content */}
        <div className="relative z-20 mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col justify-between px-4 py-12 sm:px-6 lg:px-8">
          <div className="my-auto max-w-xl py-8">
            <p className="text-xs font-semibold tracking-wide text-amber-300">
              {t('hero.kicker')}
            </p>

            <SplitTextReveal
              as="h1"
              text={t('hero.headline')}
              className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]"
            />

            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-200 sm:text-lg">
              {t('hero.subheadline')}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <MagneticButton
                onClick={() => navigate('/services')}
                className="min-h-[48px] rounded-xl bg-[#D95B07] px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[#BE4D04]"
              >
                {t('hero.ctaPrimary')}
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>

              <MagneticButton
                onClick={() => navigate('/literacy')}
                className="min-h-[48px] rounded-xl border border-white/30 bg-[#0C1B33]/80 px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0C1B33]"
              >
                <BookOpen className="h-4 w-4" />
                {t('hero.ctaSecondary')}
              </MagneticButton>
            </div>
          </div>

          {/* Bottom compact Day-to-Night Interactive Dock (no backdrop-blur over WebGL) */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/15 bg-[#0C1B33]/90 px-4 py-3 text-xs text-slate-200">
            <span className="font-medium">{t('hero.scrollPrompt')}</span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Sun className="h-3.5 w-3.5" />
                Day
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={nightValue}
                onChange={(e) => handleManualTimeSlider(Number(e.target.value))}
                aria-label="Village day to digital night lighting slider"
                className="h-1.5 w-28 cursor-pointer accent-[#F97316] sm:w-36"
              />
              <span className="inline-flex items-center gap-1 text-sky-300">
                <Moon className="h-3.5 w-3.5" />
                Digital Night
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: The Digital Divide (India Inequality Report 2022, Fig 5.3) */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="max-w-2xl">
            <p className="text-xs font-semibold text-[#D95B07] dark:text-[#F97316]">
              01. The Rural Digital Divide
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              {t('divide.heading')}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
              {t('divide.subtitle')}
            </p>
          </ScrollReveal>

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {/* Metric 1: Internet Access */}
            <ScrollReveal className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 sm:p-8">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  Internet Access Gap
                </h3>
                <span className="font-mono-tabular text-xs text-[var(--text-muted)]">Fig 5.3 · National Share</span>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium text-[var(--text-secondary)]">{t('divide.ruralInternet')}</span>
                    <AnimatedCounter target={31} prefix="≈" suffix="%" className="font-mono-tabular text-2xl font-bold text-[#D95B07] dark:text-[#F97316]" />
                  </div>
                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                    <div className="h-full rounded-full bg-[#D95B07]" style={{ width: '31%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium text-[var(--text-secondary)]">{t('divide.urbanInternet')}</span>
                    <AnimatedCounter target={69} suffix="%" className="font-mono-tabular text-2xl font-bold text-[#0F766E] dark:text-[#2DD4BF]" />
                  </div>
                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                    <div className="h-full rounded-full bg-[#0F766E]" style={{ width: '69%' }} />
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Metric 2: Digital Literacy */}
            <ScrollReveal delay={0.08} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 sm:p-8">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  Digital Literacy Gap
                </h3>
                <span className="font-mono-tabular text-xs text-[var(--text-muted)]">Fig 5.3 · National Share</span>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium text-[var(--text-secondary)]">{t('divide.ruralLiteracy')}</span>
                    <AnimatedCounter target={25} suffix="%" className="font-mono-tabular text-2xl font-bold text-[#D95B07] dark:text-[#F97316]" />
                  </div>
                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                    <div className="h-full rounded-full bg-[#D95B07]" style={{ width: '25%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium text-[var(--text-secondary)]">{t('divide.urbanLiteracy')}</span>
                    <AnimatedCounter target={61} suffix="%" className="font-mono-tabular text-2xl font-bold text-[#15803D] dark:text-[#22C55E]" />
                  </div>
                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                    <div className="h-full rounded-full bg-[#15803D]" style={{ width: '61%' }} />
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>

          <p className="mt-6 text-xs text-[var(--text-muted)]">
            {t('divide.sourceNote')}
          </p>
        </div>
      </section>

      {/* SECTION 3: Services Showcase (3D Tilt Cards) */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <ScrollReveal className="max-w-2xl">
              <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                02. Verified Portal Directory
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                {t('sections.servicesTitle')}
              </h2>
              <p className="mt-3 text-base text-[var(--text-secondary)]">
                {t('sections.servicesSubtitle')}
              </p>
            </ScrollReveal>

            <Link
              to="/services"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#D95B07] hover:underline dark:text-[#F97316]"
            >
              Browse all 14 services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <ScrollReveal key={pillar.code} delay={idx * 0.05}>
                  <TiltCard3D className="h-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[#D95B07]/50">
                    <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                      <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                        {pillar.code}
                      </span>
                      <span>{pillar.count}</span>
                    </div>
                    <div className="mt-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface-muted)] text-[#D95B07] dark:text-[#F97316]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-[var(--text-primary)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {pillar.desc}
                    </p>
                    <Link
                      to={pillar.to}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:underline dark:text-[#2DD4BF]"
                    >
                      Open {pillar.code} guides
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </TiltCard3D>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: Digital Literacy Journey */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <ScrollReveal className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#15803D] dark:text-[#22C55E]">
                03. Digital Literacy Academy
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                {t('sections.literacyTitle')}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
                {t('sections.literacySubtitle')}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/literacy"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#166534]"
                >
                  Open Academy
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/schemes"
                  className="inline-flex min-h-[46px] items-center rounded-xl border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-muted)]"
                >
                  Check Scheme Eligibility
                </Link>
              </div>
            </ScrollReveal>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  step: '01',
                  title: 'Smartphone & Telugu/Hindi Typing',
                  meta: '5 min · Audio Narration',
                  body: 'Lock your phone safely, switch keyboards to Telugu or Hindi, and use voice input.',
                },
                {
                  step: '02',
                  title: 'Verify .gov.in Portals',
                  meta: '6 min · Domain Check',
                  body: 'Recognize genuine government portals and avoid lookalike .xyz or .com sites.',
                },
                {
                  step: '03',
                  title: 'UPI / BHIM Confidence',
                  meta: '7 min · Practical Rules',
                  body: 'Scan shop QR codes safely and master why you never enter PIN to receive money.',
                },
                {
                  step: '04',
                  title: 'Quiz & PDF Certificate',
                  meta: 'Instant Feedback · PDF',
                  body: 'Complete all modules to earn badges and download a printable completion certificate.',
                },
              ].map((item, idx) => (
                <ScrollReveal
                  key={item.step}
                  delay={idx * 0.05}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5"
                >
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span className="font-mono-tabular font-semibold text-[#15803D] dark:text-[#22C55E]">
                      Step {item.step}
                    </span>
                    <span>{item.meta}</span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.body}
                  </p>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: Stay Safe Online */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-8 lg:grid-cols-12">
            <ScrollReveal className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[#0C1B33] p-8 text-white lg:col-span-7">
              <div>
                <p className="text-xs font-semibold text-amber-400">04. Data Privacy & Fraud Awareness</p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  {t('sections.safetyTitle')}
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
                  {t('sections.safetySubtitle')}
                </p>

                <div className="mt-8 grid gap-4 sm:grid-cols-3">
                  {[
                    { title: 'Fake OTP Call', detail: 'Spot urgent bank KYC scare calls' },
                    { title: 'Phishing SMS', detail: 'Detect fake .xyz & APK links' },
                    { title: 'UPI Collect Scam', detail: 'Refuse PIN prompts to receive' },
                  ].map((sim) => (
                    <div key={sim.title} className="rounded-xl border border-white/15 bg-white/5 p-4">
                      <p className="font-display text-sm font-semibold text-white">{sim.title}</p>
                      <p className="mt-1 text-xs text-slate-300">{sim.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/stay-safe"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-[#fb923c]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Launch Scam Simulator
                </Link>
                <OfficialPortalLink
                  href="https://cybercrime.gov.in/"
                  label="National Cybercrime Portal (1930)"
                  className="text-sm font-medium text-sky-300 underline-offset-4 hover:underline"
                >
                  National Cybercrime Portal (1930)
                </OfficialPortalLink>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.08} className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:col-span-5">
              <img
                src="/src/assets/images/workshop_panchayat_digital_1795873439752.jpg"
                alt="SITAM student volunteers guiding rural elders on smartphones at a village Panchayat office"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="h-64 w-full object-cover lg:h-full"
              />
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* SECTION 6: Field Survey & Impact Highlights */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <ScrollReveal className="max-w-2xl">
              <p className="text-xs font-semibold text-[#D95B07] dark:text-[#F97316]">
                05. Field Evidence & Community Drives
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                {t('sections.impactTitle')}
              </h2>
              <p className="mt-3 text-base text-[var(--text-secondary)]">
                {t('sections.impactSubtitle')}
              </p>
            </ScrollReveal>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/survey"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#D95B07] px-5 text-sm font-semibold text-white transition hover:bg-[#BE4D04]"
              >
                Take Field Survey
              </Link>
              <Link
                to="/insights"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-subtle)] px-5 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-muted)]"
              >
                Volunteer Dashboard
              </Link>
            </div>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6">
              <p className="text-xs text-[var(--text-muted)]">Recorded Survey Responses</p>
              <p className="mt-2 font-mono-tabular text-3xl font-bold text-[var(--text-primary)]">
                n = {highlights?.totalRespondents ?? 42}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">Anonymous · Consent-verified</p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6">
              <p className="text-xs text-[var(--text-muted)]">Smartphone Access (in sample)</p>
              <p className="mt-2 font-mono-tabular text-3xl font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                {highlights?.smartphoneUsers ?? 29} / {highlights?.totalRespondents ?? 42}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">Direct respondent count</p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6">
              <p className="text-xs text-[var(--text-muted)]">Active Internet Users (in sample)</p>
              <p className="mt-2 font-mono-tabular text-3xl font-bold text-[#15803D] dark:text-[#22C55E]">
                {highlights?.internetUsers ?? 18} / {highlights?.totalRespondents ?? 42}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">Regular online access</p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6">
              <p className="text-xs text-[var(--text-muted)]">Top Reported Barrier</p>
              <p className="mt-2 font-display text-xl font-bold text-[#D95B07] dark:text-[#F97316]">
                {highlights?.topProblem ?? 'Low digital literacy'}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">Directly informs village camps</p>
            </div>
          </div>

          <p className="mt-5 text-xs text-[var(--text-muted)]">
            {highlights?.sampleNotice ??
              'Small sample (n = 42), not statistically representative of all rural regions. Figures reflect community survey entries collected for educational awareness.'}
          </p>
        </div>
      </section>

      {/* SECTION 7: Footer Call to Action */}
      <section className="civic-mesh-bg py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <ScrollReveal>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              {t('sections.ctaHeading')}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-[var(--text-secondary)]">
              {t('sections.ctaBody')}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                to="/services"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#D95B07] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#BE4D04]"
              >
                Explore Services Directory
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/events"
                className="inline-flex min-h-[48px] items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-muted)]"
              >
                Join a Village Workshop
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
};
