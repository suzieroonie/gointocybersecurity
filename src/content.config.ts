import { defineCollection, reference } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

const source = z.object({ label: z.string(), url: z.url() });

// The three practice cases in the home page tool. Everything in them is made up.
const cases = defineCollection({
  loader: file('src/content/cases.json'),
  schema: z.object({
    order: z.number().int(),
    title: z.string(),
    place: z.string(),
    // Where its lit window sits in the tower. columnSmall is for phones, which show six columns.
    row: z.number().int().min(1).max(9),
    column: z.number().int().min(1).max(8),
    columnSmall: z.number().int().min(1).max(6),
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

// What the hero says as the lights go out.
const night = defineCollection({
  loader: file('src/content/night.json'),
  schema: z.object({ left: z.number().int(), hook: z.string(), button: z.string() }),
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

export const collections = { cases, night, work, jobs, routes, faqs, schoolQuestions };
