import { describe, expect, it } from 'vitest';
import { getAskGramSevaReply } from '../../shared/data/chatbot.ts';
import { matchSchemes, WELFARE_SCHEMES } from '../../shared/data/schemes.ts';
import { GOVERNANCE_SERVICES } from '../../shared/data/services.ts';
import { searchGramSeva } from '../../shared/search.ts';
import {
  calculateSafetyScore,
  containsSensitiveId,
  grievanceCreateSchema,
  isOfficialPortalUrl,
  surveySchema,
} from '../../shared/schemas.ts';

describe('Privacy & Security Validators', () => {
  it('blocks 12-digit Aadhaar-like strings in free text fields', () => {
    expect(containsSensitiveId('My Aadhaar is 1234 5678 9012')).toBe(true);
    expect(containsSensitiveId('ID: 1234-5678-9012')).toBe(true);
    expect(containsSensitiveId('Helpline 1930 in Vizianagaram')).toBe(false);

    const rejected = grievanceCreateSchema.safeParse({
      category: 'Aadhaar & DigiLocker',
      village: 'Denkada',
      subject: 'Update problem',
      description: 'Please check my number 1234 5678 9012 immediately',
    });
    expect(rejected.success).toBe(false);
  });

  it('validates that every service and scheme links exclusively to live official government/NPCI portals', () => {
    const deprecatedHosts = new Set([
      'services.india.gov.in',
      'nsap.nic.in',
      'rural.nic.in',
      'pmayg.nic.in',
      'www.enam.gov.in',
      'gramawardsachivalayam.ap.gov.in',
    ]);

    for (const srv of GOVERNANCE_SERVICES) {
      expect(isOfficialPortalUrl(srv.officialPortalUrl)).toBe(true);
      expect(deprecatedHosts.has(new URL(srv.officialPortalUrl).hostname)).toBe(false);
      if (srv.alternatePortalUrl) {
        expect(isOfficialPortalUrl(srv.alternatePortalUrl)).toBe(true);
        expect(deprecatedHosts.has(new URL(srv.alternatePortalUrl).hostname)).toBe(false);
      }
    }

    for (const scheme of WELFARE_SCHEMES) {
      expect(isOfficialPortalUrl(scheme.officialPortalUrl)).toBe(true);
      expect(deprecatedHosts.has(new URL(scheme.officialPortalUrl).hostname)).toBe(false);
      if (scheme.alternatePortalUrl) {
        expect(isOfficialPortalUrl(scheme.alternatePortalUrl)).toBe(true);
        expect(deprecatedHosts.has(new URL(scheme.alternatePortalUrl).hostname)).toBe(false);
      }
    }

    expect(isOfficialPortalUrl('https://pmkisan-bonus.xyz')).toBe(false);
    expect(isOfficialPortalUrl('http://pmkisan.gov.in')).toBe(false);
  });

  it('requires informed consent on field surveys', () => {
    const res = surveySchema.safeParse({
      ageGroup: '26-35',
      villageOrMandal: 'Nellimarla',
      usesSmartphone: true,
      usesInternet: true,
      awarenessLevel: 'low',
      servicesAwareOf: ['UPI / BHIM'],
      usageFrequency: 'weekly',
      problemsFaced: ['Language barrier'],
      paymentConfidence: 3,
      preferredLanguage: 'te',
      consentGiven: false,
    });
    expect(res.success).toBe(false);
  });
});

describe('Scheme Matching & Scoring Utilities', () => {
  it('matches PM-KISAN and AP Grama Sachivalayam for Andhra Pradesh farmers', () => {
    const matches = matchSchemes({
      age: 40,
      occupation: 'farmer',
      state: 'Andhra Pradesh',
      annualIncome: 'below_1_lakh',
    });
    const ids = matches.map((m) => m.scheme.id);
    expect(ids).toContain('pm-kisan');
    expect(ids).toContain('ap-grama-sachivalayam');
  });

  it('calculates safety quiz tiers accurately', () => {
    expect(calculateSafetyScore(5, 5)).toEqual({ percentage: 100, level: 'Cyber Guardian' });
    expect(calculateSafetyScore(3, 5)).toEqual({ percentage: 60, level: 'Cautious Citizen' });
    expect(calculateSafetyScore(1, 5)).toEqual({ percentage: 20, level: 'Needs Practice' });
  });

  it('replies in Telugu, Hindi, and English for Ask GramSeva FAQ rules', () => {
    const teReply = getAskGramSevaReply('UPI PIN safety', 'te');
    expect(teReply.answer).toContain('UPI PIN');
    const hiReply = getAskGramSevaReply('1930 fraud', 'hi');
    expect(hiReply.answer).toContain('1930');
    const fallback = getAskGramSevaReply('completely unrelated query xyz', 'en');
    expect(fallback.isFallback).toBe(true);
  });

  it('searches across services, schemes, and literacy lessons with deep-link routes', () => {
    const upiResults = searchGramSeva('UPI');
    expect(upiResults.services.some((r) => r.to === '/services?service=upi-bhim')).toBe(true);
    expect(upiResults.literacy.some((r) => r.to.startsWith('/literacy?lesson='))).toBe(true);

    const kisanResults = searchGramSeva('PM-KISAN');
    expect(kisanResults.services.some((r) => r.to === '/services?service=pm-kisan')).toBe(true);
    expect(kisanResults.schemes.some((r) => r.to === '/schemes?scheme=pm-kisan')).toBe(true);

    const filteredSchemesOnly = searchGramSeva('scholarship', 'scheme');
    expect(filteredSchemesOnly.schemes.length).toBeGreaterThan(0);
    expect(filteredSchemesOnly.services.length).toBe(0);
    expect(filteredSchemesOnly.literacy.length).toBe(0);
  });

  it('resolves Telugu and Hindi spoken search terms to matching services, schemes, and lessons', () => {
    const teAadhaar = searchGramSeva('ఆధార్');
    expect(teAadhaar.services.some((r) => r.to === '/services?service=aadhaar')).toBe(true);

    const teFarmer = searchGramSeva('రైతు');
    expect(teFarmer.schemes.some((r) => r.to === '/schemes?scheme=pm-kisan')).toBe(true);

    const hiKisan = searchGramSeva('किसान');
    expect(hiKisan.services.some((r) => r.to === '/services?service=pm-kisan')).toBe(true);
    expect(hiKisan.schemes.some((r) => r.to === '/schemes?scheme=pm-kisan')).toBe(true);

    const hiPension = searchGramSeva('पेंशन');
    expect(hiPension.services.some((r) => r.to === '/services?service=pensions')).toBe(true);

    const hiScholarship = searchGramSeva('छात्रवृत्ति', 'scheme');
    expect(hiScholarship.schemes.length).toBeGreaterThan(0);
  });
});

