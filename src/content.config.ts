import { defineCollection, z } from 'astro:content';

// All fields use .optional() so content creators can leave any field blank.
// Templates conditionally render only fields that have values.

const projects = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    shortDescription: z.string().optional(),
    association: z.string().optional(),
    timeFrame: z.string().optional(),
    role: z.string().optional(),
    techStack: z.array(z.string()).default([]),
    steps: z.array(z.string()).default([]), // short words, drawn as a small pipeline
    featuredImage: z.string().optional(),
    githubUrl: z.string().url().optional().or(z.literal('')),
    liveUrl: z.string().url().optional().or(z.literal('')),
    isPublished: z.boolean().default(true),
    order: z.number().default(0),
  }),
});

const publications = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    venue: z.string().optional(), // journal, conference, Kaggle, blog
    pubType: z
      .enum(['paper', 'kaggle', 'blog', 'competition', 'other'])
      .default('other'),
    date: z.string().optional(), // e.g. "2026-03" or "Mar 2026"
    url: z.string().url().optional().or(z.literal('')),
    description: z.string().optional(),
    order: z.number().default(0),
  }),
});

const certifications = defineCollection({
  type: 'content',
  schema: z.object({
    name: z.string(),
    issuer: z.string().optional(),
    date: z.string().optional(),
    credentialUrl: z.string().url().optional().or(z.literal('')),
    credentialId: z.string().optional(),
    badgeImage: z.string().optional(),
    description: z.string().optional(),
    order: z.number().default(0),
  }),
});

const experience = defineCollection({
  type: 'content',
  schema: z.object({
    position: z.string(),
    company: z.string().optional(),
    shortDescription: z.string().optional(),
    location: z.string().optional(),
    startDate: z.string(), // ISO date "2026-01"
    endDate: z.string().optional(), // omit if current
    isCurrent: z.boolean().default(false),
    type: z.enum(['experience', 'internship', 'research']).default('experience'),
    order: z.number().default(0),
  }),
});

const education = defineCollection({
  type: 'content',
  schema: z.object({
    degree: z.string(),
    institution: z.string().optional(),
    location: z.string().optional(),
    startDate: z.string(), // ISO date "2021"
    endDate: z.string().optional(),
    isCurrent: z.boolean().default(false),
    order: z.number().default(0),
  }),
});

export const collections = {
  projects,
  publications,
  certifications,
  experience,
  education,
};
