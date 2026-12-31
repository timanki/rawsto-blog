import type { APIRoute } from 'astro';
import { buildRssResponse } from '../lib/server/rss';

// English feed lives at /rss.xml (default locale, no prefix).
export const GET: APIRoute = () => buildRssResponse('en');
