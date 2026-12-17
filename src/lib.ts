import { getCollection, type CollectionEntry } from 'astro:content';
import { site } from './config';

export const byOrder = <T extends { data: { order: number } }>(items: T[]): T[] => [...items].sort((a, b) => a.data.order - b.data.order);
export const money = (value: number): string => `$${Math.round(value).toLocaleString('en-US')}`;
export const count = (value: number): string => value.toLocaleString('en-US');
export const plural = (value: number, word: string): string => `${count(value)} ${word}${value === 1 ? '' : 's'}`;
export const longDate = (date: Date): string => date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
export const median = (values: number[]): number | undefined => {
  const sorted = [...values].sort((a, b) => a - b);
  const high = sorted[Math.floor(sorted.length / 2)];
  const low = sorted[Math.floor((sorted.length - 1) / 2)];
  return high === undefined || low === undefined ? undefined : (high + low) / 2;
};

// U.S. middle pay, May 2025, Bureau of Labor Statistics.
export const US = { analyst: 129180, analystLow: 75090, analystHigh: 199850, network: 76220, support: 61860 } as const;

export type School = CollectionEntry<'schools'>;
export type State = CollectionEntry<'states'>;
export const AWARD = { certificate: 'Certificate', associate: 'Associate', bachelor: "Bachelor's", 'graduate-certificate': 'Graduate certificate', master: "Master's", doctorate: 'Doctorate' } as const;
export const TYPE = { public: 'Public', nonprofit: 'Private nonprofit', career: 'For-profit' } as const;
export const placeName = (state: State): string => (state.data.abbr === 'DC' ? 'Washington, D.C.' : state.data.name);

// Facts about the site for search engines and AI tools. Base.astro joins them into one connected block on every page.
type Schema = Record<string, unknown>;
const ORG = { '@id': `${site.url}/#organization` };
export const isoDate = (date: Date): string => date.toISOString().slice(0, 10);
export const editor = { '@type': 'Person', '@id': `${site.url}/about/#editor`, name: site.author, jobTitle: 'Founder and editor', url: `${site.url}/about/#who-runs-this-site`, worksFor: ORG };
export const siteSchema: Schema[] = [
  { '@type': 'Organization', ...ORG, name: site.name, url: `${site.url}/`, description: 'A free guide for people who are new to cybersecurity: careers, pay, training, exams and schools, from government records and official sources.', logo: { '@type': 'ImageObject', url: `${site.url}/logo.png`, width: 512, height: 512 }, founder: { '@id': editor['@id'] }, contactPoint: { '@type': 'ContactPoint', contactType: 'editorial', url: `${site.url}/contact/` }, publishingPrinciples: `${site.url}/how-we-work/` },
  { '@type': 'WebSite', '@id': `${site.url}/#website`, name: site.name, url: `${site.url}/`, inLanguage: 'en-US', publisher: ORG },
  editor,
];
export const crumbs = (items: [string, string][]): Schema => ({
  '@type': 'BreadcrumbList',
  '@id': `${site.url}${items.at(-1)?.[1] ?? '/'}#breadcrumb`,
  itemListElement: [['Home', '/'] as [string, string], ...items].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site.url + path })),
});
// What a section's front page tells search engines: the pages in it, and when one last changed.
export const sectionInfo = async (name: 'careers' | 'training' | 'exams' | 'guides'): Promise<{ items: { href: string; short: string }[]; updated: Date }> => {
  const entries = byOrder<CollectionEntry<typeof name>>(await getCollection(name));
  return { items: entries.map((entry) => ({ href: `/${name}/${entry.id}/`, short: entry.data.short })), updated: new Date(Math.max(...entries.map((entry) => entry.data.updated.getTime()))) };
};
export const pageList = (name: string, items: { href: string; short: string }[]): Schema => ({ '@type': 'ItemList', name, numberOfItems: items.length, itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.short, url: site.url + item.href })) });
export const faqSchema = (items: { q: string; a: string }[]): Record<string, unknown>[] => (items.length === 0 ? [] : [{ '@type': 'FAQPage', mainEntity: items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }]);

// Every page that can be linked to as "related", with its name and one-line description.
export interface PageLink { href: string; short: string; blurb: string }
const FIXED: PageLink[] = [
  { href: '/pay/', short: 'Pay by state and city', blurb: 'What analysts and support staff earn where you live.' },
  { href: '/schools/', short: 'Schools by state', blurb: 'Every U.S. school with recent cybersecurity graduates, with prices.' },
  { href: '/schools/online/', short: 'Online schools', blurb: 'Programs you can finish without visiting a campus.' },
  { href: '/careers/', short: 'Careers', blurb: 'Nine jobs, what each day is like and how people get in.' },
  { href: '/training/', short: 'Ways to train', blurb: 'Five routes, from a few months to four years.' },
  { href: '/exams/', short: 'Certification exams', blurb: 'Which to take first, and which can wait.' },
];
export const allLinks = async (): Promise<PageLink[]> => {
  const groups = await Promise.all([
    getCollection('careers').then((items) => items.map((e) => ({ href: `/careers/${e.id}/`, short: e.data.short, blurb: e.data.blurb }))),
    getCollection('training').then((items) => items.map((e) => ({ href: `/training/${e.id}/`, short: e.data.short, blurb: e.data.blurb }))),
    getCollection('exams').then((items) => items.map((e) => ({ href: `/exams/${e.id}/`, short: e.data.short, blurb: e.data.blurb }))),
    getCollection('guides').then((items) => items.map((e) => ({ href: `/guides/${e.id}/`, short: e.data.short, blurb: e.data.blurb }))),
    getCollection('site').then((items) => items.map((e) => ({ href: `/${e.id}/`, short: e.data.short, blurb: e.data.blurb }))),
  ]);
  return [...FIXED, ...groups.flat()];
};
