// A plain-text guide to the site for AI tools, at /llms.txt. It's built from the same content as the pages.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../config';
import { byOrder, count, money, placeName, US } from '../lib';

export const GET: APIRoute = async () => {
  const [careers, training, exams, guides, pages, states, schools] = await Promise.all([getCollection('careers'), getCollection('training'), getCollection('exams'), getCollection('guides'), getCollection('site'), getCollection('states'), getCollection('schools')]);
  const line = (path: string, name: string, about: string): string => `- [${name}](${site.url}${path}): ${about}`;
  const list = (folder: string, items: { id: string; data: { order: number; title: string; description: string } }[]): string => byOrder(items).map((item) => line(`${folder}${item.id}/`, item.data.title, item.data.description)).join('\n');
  const text = `# ${site.name}

> A free guide for people in the United States who are new to cybersecurity. It covers careers, pay, training, certification exams and schools. Figures come from government records and official sources, which each page names.

Edited by ${site.author}. Schools are sorted by recent graduates and never ranked, and paid listings are marked "Sponsored."

## Key figures

- Information security analysts earned a middle ${money(US.analyst)} a year in May 2025. The lowest-paid tenth earned under ${money(US.analystLow)} (Bureau of Labor Statistics).
- Computer user support, the help desk work many people start in, paid a middle ${money(US.support)} a year (Bureau of Labor Statistics, May 2025).
- The site lists ${count(schools.length)} U.S. schools that teach cybersecurity. ${count(schools.filter((s) => s.data.nsa).length)} are recognized by the NSA, and ${count(schools.filter((s) => s.data.online.length > 0).length)} report an online program (IPEDS and the CAE Community).

## Start here

${line('/', 'How to get into cybersecurity', 'Three short practice cases, then the kinds of work, first jobs, pay and training.')}
${list('/', pages.filter((page) => ['start-here', 'about', 'how-we-work'].includes(page.id)))}

## Careers

${line('/careers/', 'All careers', 'Nine jobs compared, including which ones hire beginners.')}
${list('/careers/', careers)}

## Pay

${line('/pay/', 'Pay by state and metro area', 'Official May 2025 figures, adjusted for living costs.')}

## Training

${line('/training/', 'Ways to train', 'Five routes compared by time and trade-offs.')}
${list('/training/', training)}

## Certification exams

${line('/exams/', 'All exams', 'Which to take first, and which can wait.')}
${list('/exams/', exams)}

## Guides

${line('/guides/', 'All guides', 'Getting started, paying for it and getting hired.')}
${list('/guides/', guides)}

## Schools

${line('/schools/', 'Schools by state', 'Prices, degree levels, online options and NSA recognition.')}
${line('/schools/online/', 'Online schools', 'Schools with at least one program you can finish at a distance.')}
${states.map((state) => line(`/schools/${state.id}/`, placeName(state), `${count(schools.filter((s) => s.data.state === state.data.abbr).length)} listed`)).join('\n')}
`;
  return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
