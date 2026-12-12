import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { agentView, readNotes } from '../../utils/notes';

// The same data the page's "For agents" view shows, as a file of its own.
export const getStaticPaths = (async () =>
  (await getCollection('projects', ({ data }) => data.isPublished)).map(({ id, data, body }) => ({
    params: { slug: id.replace(/\.md$/, '') },
    props: { json: agentView(data, readNotes(body)) },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify(props.json, null, 2), { headers: { 'Content-Type': 'application/json' } });
