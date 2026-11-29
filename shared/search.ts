import { LITERACY_LESSONS } from './data/lessons.ts';
import { WELFARE_SCHEMES } from './data/schemes.ts';
import { GOVERNANCE_SERVICES } from './data/services.ts';

export type SearchResultType = 'service' | 'scheme' | 'literacy';
export type SearchCategoryFilter = 'all' | SearchResultType;

export interface GlobalSearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  subtitle: string;
  meta: string;
  to: string;
  score: number;
}

export interface GlobalSearchGrouped {
  all: GlobalSearchResult[];
  services: GlobalSearchResult[];
  schemes: GlobalSearchResult[];
  literacy: GlobalSearchResult[];
}

export const POPULAR_SEARCH_TOPICS = [
  'Aadhaar',
  'PM-KISAN',
  'DigiLocker',
  'Certificates',
  'UPI',
  'Pension',
  'Scholarship',
  'Land Records',
] as const;

function scoreTextMatch(
  tokens: string[],
  rawQuery: string,
  primaryFields: string[],
  secondaryFields: string[]
): number {
  const primaryLower = primaryFields.join(' ').toLowerCase();
  const secondaryLower = secondaryFields.join(' ').toLowerCase();
  const combined = `${primaryLower} ${secondaryLower}`;

  // Require every query token to appear somewhere in combined text
  for (const token of tokens) {
    if (!combined.includes(token)) {
      return 0;
    }
  }

  let score = 0;

  // Strong boosts for exact phrase & title prefix matches
  if (primaryFields[0]?.toLowerCase().startsWith(rawQuery)) {
    score += 120;
  } else if (primaryLower.includes(rawQuery)) {
    score += 80;
  } else if (secondaryLower.includes(rawQuery)) {
    score += 35;
  }

  for (const token of tokens) {
    if (primaryLower.includes(token)) {
      score += 25;
    } else if (secondaryLower.includes(token)) {
      score += 10;
    }
  }

  return score;
}

export function searchGramSeva(
  rawInput: string,
  filter: SearchCategoryFilter = 'all',
  limitPerGroup = 5
): GlobalSearchGrouped {
  const normalized = rawInput.trim().toLowerCase();
  if (!normalized) {
    return { all: [], services: [], schemes: [], literacy: [] };
  }

  const tokens = normalized.split(/\s+/).filter(Boolean);

  const services: GlobalSearchResult[] = [];
  if (filter === 'all' || filter === 'service') {
    for (const srv of GOVERNANCE_SERVICES) {
      const score = scoreTextMatch(
        tokens,
        normalized,
        [srv.name, srv.shortName, srv.category, srv.officialPortalLabel],
        [srv.summary, srv.whoItIsFor, ...srv.documentsNeeded, ...srv.steps, srv.cscTip]
      );
      if (score > 0) {
        services.push({
          id: `service-${srv.id}`,
          type: 'service',
          title: srv.name,
          subtitle: srv.summary,
          meta: `${srv.category} · ${srv.estimatedTime}`,
          to: `/services?service=${encodeURIComponent(srv.id)}`,
          score,
        });
      }
    }
    services.sort((a, b) => b.score - a.score);
  }

  const schemes: GlobalSearchResult[] = [];
  if (filter === 'all' || filter === 'scheme') {
    for (const scheme of WELFARE_SCHEMES) {
      const score = scoreTextMatch(
        tokens,
        normalized,
        [scheme.name, scheme.ministry, scheme.level, ...scheme.occupations],
        [scheme.benefitSummary, scheme.eligibilitySummary, ...scheme.howToApply, ...scheme.documents]
      );
      if (score > 0) {
        schemes.push({
          id: `scheme-${scheme.id}`,
          type: 'scheme',
          title: scheme.name,
          subtitle: scheme.benefitSummary,
          meta: `${scheme.level} · ${scheme.ministry}`,
          to: `/schemes?scheme=${encodeURIComponent(scheme.id)}`,
          score,
        });
      }
    }
    schemes.sort((a, b) => b.score - a.score);
  }

  const literacy: GlobalSearchResult[] = [];
  if (filter === 'all' || filter === 'literacy') {
    for (const lesson of LITERACY_LESSONS) {
      const score = scoreTextMatch(
        tokens,
        normalized,
        [lesson.title, lesson.badgeName, lesson.level],
        [
          lesson.summary,
          ...lesson.steps.flatMap((step) => [step.title, step.body, step.tip]),
        ]
      );
      if (score > 0) {
        literacy.push({
          id: `literacy-${lesson.id}`,
          type: 'literacy',
          title: lesson.title,
          subtitle: lesson.summary,
          meta: `Lesson 0${lesson.order} · ${lesson.durationMinutes} min · ${lesson.level}`,
          to: `/literacy?lesson=${encodeURIComponent(lesson.id)}`,
          score,
        });
      }
    }
    literacy.sort((a, b) => b.score - a.score);
  }

  const slicedServices = services.slice(0, limitPerGroup);
  const slicedSchemes = schemes.slice(0, limitPerGroup);
  const slicedLiteracy = literacy.slice(0, limitPerGroup);

  const all = [...slicedServices, ...slicedSchemes, ...slicedLiteracy];

  return {
    all,
    services: slicedServices,
    schemes: slicedSchemes,
    literacy: slicedLiteracy,
  };
}
