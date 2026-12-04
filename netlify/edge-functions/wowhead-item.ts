import { parseWowheadItem } from '../../src/games/wow/wowhead-item.ts';

const ITEM_PATH = /^\/wowhead-item\/(classic|tbc|forever)\/(\d+)$/;

const json = (status: number, body: unknown, headers: Record<string, string>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });

const fromXml = (xml: string) => {
  const item = parseWowheadItem(xml);
  return item
    ? json(200, item, {
        'Cache-Control': 'public, max-age=86400',
        'Netlify-CDN-Cache-Control': 'public, s-maxage=31536000, durable',
      })
    : json(
        404,
        { error: 'Item not found' },
        {
          'Cache-Control': 'public, max-age=86400',
          'Netlify-CDN-Cache-Control': 'public, s-maxage=86400, durable',
        },
      );
};

const lookUp = async (env: string, itemId: string) => {
  // Wowhead answers 403 to a full browser user agent and to none at all.
  const wowhead = await fetch(`https://www.wowhead.com/${env}/item=${itemId}&xml`, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
  });
  return wowhead.status === 200
    ? fromXml(await wowhead.text())
    : json(502, { error: `Wowhead answered ${wowhead.status}` }, { 'Cache-Control': 'no-store' });
};

/** An item's display and inventory slot, looked up on Wowhead and cached on Netlify's CDN. */
export default function wowheadItem(request: Request): Promise<Response> {
  const match = ITEM_PATH.exec(new URL(request.url).pathname);
  return match
    ? lookUp(match[1], match[2])
    : Promise.resolve(
        json(400, { error: 'Expected /wowhead-item/{classic|tbc|forever}/{itemId}' }, {}),
      );
}

export const config = { path: '/wowhead-item/*', cache: 'manual' };
