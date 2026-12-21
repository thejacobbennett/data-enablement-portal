import { geoAlbersUsa } from 'd3-geo';
import { describe, expect, it } from 'vitest';

import { VIEWER_PLACES } from '@/data/content';

import { bubbleRadius, shadeStep } from './ViewerMap';

describe('viewer map', () => {
  it('sizes bubbles by area, growing with viewers', () => {
    expect(bubbleRadius(10, 100)).toBeLessThan(bubbleRadius(50, 100));
    expect(bubbleRadius(100, 100)).toBeCloseTo(31);
  });

  it('shades states in 5 steps, 0 for none', () => {
    expect(shadeStep(0, 200)).toBe(0);
    expect(shadeStep(1, 200)).toBe(1);
    expect(shadeStep(200, 200)).toBe(4);
  });

  it('projects every US place (one with a state) onto the map', () => {
    const proj = geoAlbersUsa();
    for (const p of VIEWER_PLACES.filter((x) => x.state)) expect(proj([p.lon, p.lat]), p.label).not.toBeNull();
  });
});
