import { describe, it, expect } from 'vitest';
import { realmsOf, toRealmLabel, toRealmSlug } from './realms.ts';

const slugs = (...args: Parameters<typeof realmsOf>) => realmsOf(...args).map((r) => r.slug);

describe('realmsOf', () => {
  it('gives each mode its own realms, in each region', () => {
    expect(slugs('ERA_HARDCORE', 'eu')).toEqual(['nekrosh', 'soulseeker', 'stitches']);
    expect(slugs('ERA_HARDCORE', 'us')).toEqual(['defias-pillager', 'doomhowl', 'skull-rock']);
    expect(slugs('ERA', 'eu')).toContain('firemaw');
    expect(slugs('ERA', 'eu')).not.toContain('stitches');
    expect(slugs('ERA', 'us')).toContain('whitemane');
  });
});

describe('toRealmSlug', () => {
  it('turns the name /data gives into the slug the backend asks for', () => {
    expect(toRealmSlug("Nek'Rosh", 'eu')).toBe('nekrosh');
    expect(toRealmSlug('Chromie (RU)', 'eu')).toBe('chromie-ru');
  });

  it('leaves a slug as it is', () => {
    expect(toRealmSlug('defias-pillager', 'us')).toBe('defias-pillager');
  });

  it('works out the slug of a realm missing from the list', () => {
    expect(toRealmSlug("Zul'Gurub East", 'eu')).toBe('zulgurub-east');
  });
});

describe('toRealmLabel', () => {
  it('names a realm by its slug', () => {
    expect(toRealmLabel('skull-rock', 'us')).toBe('Skull Rock');
  });
});
