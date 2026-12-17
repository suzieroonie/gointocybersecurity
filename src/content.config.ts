import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const source = z.object({ label: z.string(), url: z.url() });

const spot = z.object({ left: z.number(), top: z.number(), width: z.number(), height: z.number() });

// The three practice cases in the home page tool. Everything in them is made up.
const cases = defineCollection({
  loader: file('src/content/cases.json'),
  schema: z.object({
    order: z.number().int(),
    title: z.string(),
    place: z.string(),
    // Where its lit window and its glow sit on the tower picture, in percent.
    light: z.object({ window: spot, glow: spot }),
    alert: z.string(),
    known: z.string(),
    logTitle: z.string(),
    columns: z.array(z.string()).min(2).max(3),
    rows: z.array(z.object({ cells: z.array(z.string()).min(2).max(3), hint: z.string() })).min(3),
    // Which row is the odd one out. -1 means every line is fine.
    odd: z.number().int().min(-1),
    clearHint: z.string(),
    found: z.string(),
    actions: z.array(z.object({ text: z.string(), reply: z.string(), right: z.boolean() })).length(3),
    likedLabel: z.string(),
    likedReply: z.string(),
    work: reference('work'),
  }),
});

const work = defineCollection({
  loader: file('src/content/work.json'),
  schema: z.object({
    order: z.number().int(),
    name: z.string(),
    day: z.string(),
    suits: z.string(),
    titles: z.string(),
    firstJob: z.enum(['Often', 'Sometimes', 'Rarely']),
  }),
});

// Yearly pay from the U.S. Bureau of Labor Statistics, May 2025.
const jobs = defineCollection({
  loader: file('src/content/jobs.json'),
  schema: z.object({
    order: z.number().int(),
    name: z.string(),
    short: z.string(),
    step: z.string(),
    low: z.number().int(),
    middle: z.number().int(),
    high: z.number().int(),
    need: z.string(),
    does: z.string(),
  }),
});

const routes = defineCollection({
  loader: file('src/content/routes.json'),
  schema: z.object({
    order: z.number().int(),
    name: z.string(),
    time: z.string(),
    monthsFrom: z.number().int().positive(),
    monthsTo: z.number().int().max(48),
    best: z.string(),
    watch: z.string(),
  }),
});

const faqs = defineCollection({
  loader: file('src/content/faqs.json'),
  schema: z.object({
    order: z.number().int(),
    question: z.string(),
    answer: z.string(),
    sources: z.array(source).default([]),
  }),
});

const schoolQuestions = defineCollection({
  loader: file('src/content/school-questions.json'),
  schema: z.object({ order: z.number().int(), question: z.string(), why: z.string(), link: source.optional() }),
});

// Written pages. Each one is a Markdown file; everything above the text is checked here.
const article = z.object({
  title: z.string().max(70), // browser tab and Google result
  description: z.string().max(170),
  h1: z.string(),
  lead: z.string(),
  short: z.string(), // name in menus and lists
  blurb: z.string(), // one line in lists
  order: z.number().int(),
  published: z.coerce.date().default(new Date('2026-12-17')), // set this on pages added after launch
  updated: z.coerce.date(),
  facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
  faqs: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  sources: z.array(source).default([]),
  related: z.array(z.string().regex(/^\/.*\/$/)).default([]),
});
const pages = (name: string) => glob({ pattern: '*.md', base: `./src/content/${name}` });
const careers = defineCollection({ loader: pages('careers'), schema: article.extend({ work: reference('work').optional(), firstJob: z.enum(['Often', 'Sometimes', 'Rarely']), pay: z.string() }) });
const training = defineCollection({ loader: pages('training'), schema: article.extend({ time: z.string() }) });
const exams = defineCollection({ loader: pages('exams'), schema: article.extend({ level: z.enum(['Beginner', 'Next step', 'Experienced']), cost: z.string(), from: z.string() }) });
const guides = defineCollection({ loader: pages('guides'), schema: article.extend({ group: z.enum(['Getting started', 'Paying for it', 'Getting hired']) }) });
const site = defineCollection({ loader: pages('site'), schema: article });

// Built from government records in December 2026. Don't edit single figures by hand; rebuild the file from its source.
const award = z.enum(['certificate', 'associate', 'bachelor', 'graduate-certificate', 'master', 'doctorate']);
const schools = defineCollection({
  loader: file('src/content/schools.json'),
  schema: z.object({
    name: z.string(),
    city: z.string(),
    state: z.string().length(2),
    web: z.string(),
    type: z.enum(['public', 'nonprofit', 'career']),
    awards: z.array(award),
    online: z.array(award).default([]),
    fields: z.array(z.enum(['cybersecurity', 'digital-forensics', 'cyber-policy', 'cyber-operations'])),
    graduates: z.number().int().default(0),
    nsa: z.number().int().optional(), // year the NSA recognition runs through
    broad: z.boolean().default(false), // reports graduates under a wider computing code
    price: z.object({ kind: z.enum(['year', 'program', 'graduate-year']), local: z.number(), away: z.number(), months: z.number().optional() }).optional(),
  }),
});
const money = z.number().int().optional(); // left out where the government holds the figure back
const states = defineCollection({
  loader: file('src/content/states.json'),
  schema: z.object({ abbr: z.string().length(2), name: z.string(), near: z.array(reference('states')), prices: z.number(), analyst: money, low: money, high: money, network: money, support: money, jobs: money, growth: z.number().optional(), openings: money }),
});
const cities = defineCollection({
  loader: file('src/content/cities.json'),
  schema: z.object({ name: z.string(), analyst: z.number().int(), jobs: z.number().int(), support: z.number().int(), state: reference('states') }),
});

export const collections = { cases, work, jobs, routes, faqs, schoolQuestions, careers, training, exams, guides, site, schools, states, cities };
