import wowheadItem from '../netlify/edge-functions/wowhead-item.ts';

/**
 * Vercel's /wowhead-item: vercel.json rewrites /wowhead-item/{env}/{itemId} here, and this hands
 * the original path to the Netlify edge function, telling Vercel's CDN how long to keep the answer.
 */
export async function GET(request: Request): Promise<Response> {
  const query = new URL(request.url).searchParams;
  const original = new URL(`/wowhead-item/${query.get('env')}/${query.get('itemId')}`, request.url);
  const response = await wowheadItem(new Request(original));
  const cdnCache = response.headers.get('Netlify-CDN-Cache-Control');
  if (cdnCache !== null) {
    response.headers.set('Vercel-CDN-Cache-Control', cdnCache.replace(', durable', ''));
  }
  return response;
}
