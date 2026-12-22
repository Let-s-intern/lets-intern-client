'use client';

import { geoNaturalEarth1, geoPath } from 'd3-geo';
import type { FeatureCollection } from 'geojson';
import countries from 'i18n-iso-countries';
import { useMemo } from 'react';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import atlas from 'world-atlas/countries-110m.json';
import { countryName } from '../utils/country';

const topology = atlas as unknown as Topology<{
  countries: GeometryCollection;
}>;
const world = feature(
  topology,
  topology.objects.countries,
) as FeatureCollection;
const shapes = world.features.filter((f) => f.id !== '010');
const path = geoPath(
  geoNaturalEarth1().fitSize([520, 260], {
    type: 'FeatureCollection',
    features: shapes,
  }),
);

const STEPS = ['#cce3fd', '#84b9f3', '#338ced', '#1b64be', '#0e3d7e'];

/** 방문이 많을수록 진하다. */
export default function WorldMap({
  rows,
}: {
  rows: { name: string; views: number }[];
}) {
  const views = useMemo(
    () =>
      new Map(rows.map((r) => [countries.alpha2ToNumeric(r.name), r.views])),
    [rows],
  );
  const max = Math.max(1, ...rows.map((r) => r.views));
  return (
    <svg
      viewBox="0 0 520 260"
      className="mb-4 w-full"
      role="img"
      aria-label="국가별 방문 지도"
    >
      {shapes.map((shape, i) => {
        const count = views.get(String(shape.id)) ?? 0;
        const name = countryName(
          countries.numericToAlpha2(String(shape.id)) ?? '',
        );
        return (
          <path
            key={i}
            d={path(shape) ?? ''}
            fill={
              count
                ? STEPS[Math.ceil((count / max) * STEPS.length) - 1]
                : '#DADBE3'
            }
            stroke="#FFF"
            strokeWidth="0.5"
          >
            {count > 0 && (
              <title>{`${name} ${count.toLocaleString()}회`}</title>
            )}
          </path>
        );
      })}
    </svg>
  );
}
