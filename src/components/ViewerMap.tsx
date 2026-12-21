/**
 * Home "Where report viewers are": US states shaded by viewer count (choropleth), with
 * proportional bubbles per city on top and a hover tooltip. The state
 * outlines come from the bundled us-atlas TopoJSON (lazy-loaded as its own chunk; no CDN
 * or tile server) and are drawn with d3-geo's Albers USA projection.
 */
import { geoAlbersUsa, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { useEffect, useMemo, useState } from 'react';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';

import { VIEWER_PLACES, type ViewerPlace } from '@/data/content';
import { formatNumber } from '@/lib/utils';

import { SectionHeader } from './ui';

const W = 975;
const H = 610;

type StateFeature = Feature<Geometry, { name: string }>;
interface Atlas {
  states: StateFeature[];
  borders: string;
}

let atlasPromise: Promise<Atlas> | undefined;
function loadAtlas(): Promise<Atlas> {
  atlasPromise ??= import('us-atlas/states-10m.json').then((m) => {
    const topo = (m.default ?? m) as unknown as Topology<{ states: GeometryCollection<{ name: string }> }>;
    const states = (feature(topo, topo.objects.states) as FeatureCollection<Geometry, { name: string }>).features;
    const path = geoPath(projection());
    return { states, borders: path(mesh(topo, topo.objects.states, (a, b) => a !== b)) ?? '' };
  });
  return atlasPromise;
}

function projection() {
  return geoAlbersUsa().scale(1280).translate([W / 2, H / 2]);
}

/** Bubble radius: area proportional to viewers. */
export function bubbleRadius(users: number, max: number): number {
  return 5 + Math.sqrt(users / max) * 26;
}

/** Choropleth step (0..4) for a state's viewer total. */
export function shadeStep(users: number, max: number): number {
  if (!users) return 0;
  return Math.min(4, 1 + Math.floor((users / max) * 4));
}

const SHADE = ['var(--map-land)', 'var(--map-1)', 'var(--map-2)', 'var(--map-3)', 'var(--map-4)'];

export function ViewerMap() {
  const [atlas, setAtlas] = useState<Atlas | null>(null);
  const [hover, setHover] = useState<{ place: ViewerPlace; x: number; y: number } | null>(null);
  useEffect(() => {
    let live = true;
    loadAtlas().then((a) => live && setAtlas(a));
    return () => {
      live = false;
    };
  }, []);

  const proj = useMemo(projection, []);
  const path = useMemo(() => geoPath(proj), [proj]);
  const total = VIEWER_PLACES.reduce((n, p) => n + p.users, 0);
  const max = Math.max(...VIEWER_PLACES.map((p) => p.users));
  const byState = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of VIEWER_PLACES) if (p.state) m.set(p.state, (m.get(p.state) ?? 0) + p.users);
    return m;
  }, []);
  const stateMax = Math.max(...byState.values());
  // Albers USA does not clip everything outside the US (Toronto projects), so use the fixture's state.
  const us = VIEWER_PLACES.filter((p) => p.state)
    .map((p) => ({ p, xy: proj([p.lon, p.lat]) }))
    .filter((x): x is { p: ViewerPlace; xy: [number, number] } => !!x.xy);
  const abroad = VIEWER_PLACES.filter((p) => !p.state);

  return (
    <section aria-labelledby="viewer-map" className="mt-10">
      <SectionHeader id="viewer-map" title="Where report viewers are · 30 days" />
      <div className="card mt-4 grid gap-6 p-5 lg:grid-cols-[3fr_1fr]">
        <div className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${formatNumber(total)} viewers across ${VIEWER_PLACES.length} places`}>
            {atlas ? (
              <>
                {atlas.states.map((s) => {
                  const n = byState.get(s.properties.name) ?? 0;
                  return (
                    <path key={s.properties.name} d={path(s) ?? ''} fill={SHADE[shadeStep(n, stateMax)]}>
                      <title>
                        {s.properties.name}: {n ? `${formatNumber(n)} viewers` : 'no viewers'}
                      </title>
                    </path>
                  );
                })}
                <path d={atlas.borders} fill="none" stroke="var(--map-border)" strokeWidth={0.8} strokeLinejoin="round" />
              </>
            ) : (
              <text x={W / 2} y={H / 2} textAnchor="middle" fill="var(--color-ink-muted)" fontSize="16">
                Loading map…
              </text>
            )}
            {[...us]
              .sort((a, b) => b.p.users - a.p.users)
              .map(({ p, xy: [x, y] }) => (
                <circle
                  key={p.label}
                  cx={x}
                  cy={y}
                  r={bubbleRadius(p.users, max)}
                  fill="var(--color-accent)"
                  fillOpacity={hover?.place === p ? 0.95 : 0.72}
                  stroke="#ffffff"
                  strokeWidth={1.5}
                  tabIndex={0}
                  aria-label={`${p.label}: ${p.users} viewers`}
                  onMouseEnter={() => setHover({ place: p, x, y })}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover({ place: p, x, y })}
                  onBlur={() => setHover(null)}
                  className="cursor-pointer outline-none"
                />
              ))}
          </svg>
          {hover && (
            <div
              role="tooltip"
              className="card pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full px-3 py-2 text-xs"
              style={{ left: `${(hover.x / W) * 100}%`, top: `calc(${(hover.y / H) * 100}% - 14px)` }}
            >
              <p className="font-bold">{hover.place.label}</p>
              <p className="text-ink-muted">
                {formatNumber(hover.place.users)} viewers · {((hover.place.users / total) * 100).toFixed(1)}% of all
              </p>
            </div>
          )}
        </div>
        <div className="text-sm">
          <p className="text-xs font-semibold tracking-[0.12em] text-ink-muted uppercase">Top places</p>
          <ol className="mt-2 space-y-1.5">
            {[...VIEWER_PLACES]
              .sort((a, b) => b.users - a.users)
              .slice(0, 8)
              .map((p) => (
                <li key={p.label} className="flex justify-between gap-3">
                  <span>{p.label}</span>
                  <span className="text-ink-muted">{p.users}</span>
                </li>
              ))}
          </ol>
          {abroad.length > 0 && (
            <>
              <p className="mt-5 text-xs font-semibold tracking-[0.12em] text-ink-muted uppercase">Outside the US</p>
              <ul className="mt-2 space-y-1.5">
                {abroad.map((p) => (
                  <li key={p.label} className="flex justify-between gap-3">
                    <span>{p.label}</span>
                    <span className="text-ink-muted">{p.users}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="mt-5 text-xs text-ink-muted">States are shaded by total viewers. Hover a bubble for a city's viewers.</p>
        </div>
      </div>
    </section>
  );
}
