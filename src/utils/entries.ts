import { getCollection } from 'astro:content';
import { formatDateRange, newestFirst, plainRange } from './dates';
import { readNotes } from './notes';

export interface Entry {
  slug: string;
  kind: 'project' | 'experience' | 'education';
  /** Project title, company, or degree. */
  title: string;
  /** Position or institution. */
  subtitle?: string;
  dates: string;
  href: string;
  description?: string;
  steps: string[];
  /** The file's first known limit, if it has one. */
  limit?: string;
  codeUrl?: string;
  liveUrl?: string;
  start: string;
  end?: string;
  isCurrent: boolean;
  order: number;
}

/** Every job, published project and degree, in that order. */
export async function loadEntries(): Promise<Entry[]> {
  const [jobs, projects, degrees] = await Promise.all([
    getCollection('experience'),
    getCollection('projects', ({ data }) => data.isPublished),
    getCollection('education'),
  ]);
  const base = import.meta.env.BASE_URL;
  const slugOf = (id: string) => id.replace(/\.md$/, '');
  const limitOf = (body?: string) => readNotes(body).find((note) => note.limit)?.text;
  const datesOf = (data: { startDate: string; endDate?: string; isCurrent: boolean; order: number }) => ({
    dates: formatDateRange(data.startDate, data.endDate, data.isCurrent),
    start: data.startDate,
    end: data.endDate,
    isCurrent: data.isCurrent,
    order: data.order,
  });

  return [
    ...newestFirst(
      jobs.map(({ id, body, data }): Entry => ({
        slug: slugOf(id),
        kind: 'experience',
        title: data.company || data.position,
        subtitle: data.company ? data.position : undefined,
        href: `${base}experience/${slugOf(id)}/`,
        description: data.shortDescription,
        steps: [],
        limit: limitOf(body),
        ...datesOf(data),
      })),
    ),
    ...projects
      .map(({ id, body, data }): Entry => ({
        slug: slugOf(id),
        kind: 'project',
        title: data.title,
        dates: plainRange(data.timeFrame ?? ''),
        href: `${base}projects/${slugOf(id)}/`,
        description: data.shortDescription,
        steps: data.steps,
        limit: limitOf(body),
        codeUrl: data.githubUrl,
        liveUrl: data.liveUrl,
        start: '',
        isCurrent: false,
        order: data.order,
      }))
      .sort((a, b) => a.order - b.order),
    ...newestFirst(
      degrees.map(({ id, body, data }): Entry => ({
        slug: slugOf(id),
        kind: 'education',
        title: data.degree,
        subtitle: data.institution,
        href: '#before',
        steps: [],
        limit: limitOf(body),
        ...datesOf(data),
      })),
    ),
  ];
}
