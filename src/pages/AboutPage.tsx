import React from 'react';
import { BookOpen, GraduationCap, Users } from 'lucide-react';
import { ScrollReveal } from '../components/motion/MotionPrimitives.tsx';

const TEAM_MEMBERS = [
  { name: 'Akula Sanjay Das', role: 'B.Tech CSE · Community Research & Platform Engineering' },
  { name: 'Bantupalli Tarshith', role: 'B.Tech CSE · Systems Architecture & Digital Outreach' },
  { name: 'Karrothu Akash', role: 'B.Tech CSE · Field Survey & Rural Literacy Coordination' },
  { name: 'Konduru Sailaja', role: 'B.Tech CSE · Multilingual Content & Citizen Experience' },
  { name: 'Lenka Jayanthi', role: 'B.Tech CSE · Cyber Safety Modules & Data Documentation' },
];

const TIMELINE = [
  {
    phase: 'Phase 01',
    title: 'Problem Identification & Village Reconnaissance',
    detail:
      'Visited villages around Vizianagaram to observe challenges citizens face accessing certificates, pensions, PM-KISAN, and mobile payments.',
  },
  {
    phase: 'Phase 02',
    title: 'Structured Field Survey (Informed Consent)',
    detail:
      'Collected anonymous household responses assessing smartphone availability, mobile internet usage, awareness levels, and cyber-fraud anxiety.',
  },
  {
    phase: 'Phase 03',
    title: 'Awareness Workshops at Panchayats, Schools & CSCs',
    detail:
      'Delivered practical Telugu and English walkthroughs covering DigiLocker, safe UPI PIN discipline, official .gov.in verification, and Helpline 1930.',
  },
  {
    phase: 'Phase 04',
    title: 'GramSeva Digital Open-Access Web Platform',
    detail:
      'Synthesized field insights into an installable offline-capable multilingual web platform so citizens and future student batches can continue the mission.',
  },
];

const REFERENCES = [
  'Oxfam India (2022). India Inequality Report 2022: Digital Divide (Figure 5.3 — Rural vs Urban Internet Access & Digital Literacy).',
  'Ministry of Electronics and Information Technology (MeitY), Government of India — Digital India & e-Governance Framework (meity.gov.in).',
  'Ministry of Rural Development, Government of India — Rural Development Schemes & NSAP Guidelines (rural.gov.in / nsap.dord.gov.in).',
  'Unique Identification Authority of India (UIDAI) & DigiLocker Official Documentation (uidai.gov.in, digilocker.gov.in).',
  'National Payments Corporation of India (NPCI) — BHIM UPI Citizen Safety Guidelines (bhimupi.org.in).',
  'Indian Cyber Crime Coordination Centre (I4C) — National Cybercrime Reporting Portal & Helpline 1930 (cybercrime.gov.in).',
];

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-12">
      <div className="grid items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-xs font-semibold text-[#D95B07] dark:text-[#F97316]">
            B.Tech Community Service Project · Dept. of CSE, SITAM
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Digital Governance for Rural Development
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
            GramSeva Digital translates our Community Service Project at Satya Institute of Technology and Management (SITAM), Vizianagaram, Andhra Pradesh into an enduring, multilingual public utility that helps rural households navigate e-governance confidently and safely.
          </p>
          <div className="mt-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm">
            <p className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
              <GraduationCap className="h-4 w-4 text-[#0F766E]" />
              Project Mentor: Mr. G. Sridhar
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Department of Computer Science & Engineering, SITAM, Vizianagaram, Andhra Pradesh
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:col-span-5">
          <img
            src="/src/assets/images/csc_village_kiosk_1795873442548.jpg"
            alt="Rural Digital Seva Common Service Centre helping a citizen collect an official certificate"
            referrerPolicy="no-referrer"
            className="h-60 w-full object-cover lg:h-full"
          />
        </div>
      </div>

      {/* Team Section */}
      <section className="space-y-5">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-[var(--text-primary)]">
          <Users className="h-5 w-5 text-[#D95B07]" />
          Project Team (Dept. of CSE, SITAM)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TEAM_MEMBERS.map((member, idx) => (
            <ScrollReveal
              key={member.name}
              delay={idx * 0.04}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
            >
              <p className="font-mono-tabular text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                0{idx + 1}
              </p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-[var(--text-primary)]">
                {member.name}
              </h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{member.role}</p>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Methodology Timeline */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Objectives & Field Methodology Timeline
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {TIMELINE.map((item, idx) => (
            <ScrollReveal
              key={item.phase}
              delay={idx * 0.05}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
            >
              <p className="font-mono-tabular text-xs font-semibold text-[#D95B07] dark:text-[#F97316]">
                {item.phase}
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.detail}
              </p>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Learning Outcomes & References */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-5">
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Key Learning Outcomes
          </h2>
          <ul className="mt-4 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
            <li>Regional language clarity (Telugu & Hindi) dramatically improves rural citizens’ willingness to use online services.</li>
            <li>Fear of OTP and UPI fraud is a major psychological barrier that practical scam simulations directly reduce.</li>
            <li>Pairing digital portals with local Common Service Centres (CSCs) and Grama Sachivalayams bridges last-mile connectivity gaps.</li>
            <li>Privacy-by-design data collection builds community trust during village surveys.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-7">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[var(--text-primary)]">
            <BookOpen className="h-5 w-5 text-[#0F766E]" />
            Cited References
          </h2>
          <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
            {REFERENCES.map((ref) => (
              <li key={ref}>{ref}</li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
};
