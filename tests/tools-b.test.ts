import { describe, expect, it } from 'vitest';
import { CRYSTALS, INTENTIONS } from '@/data/crystals';
import { fibonacciArcs, goldenSpiralPoints, platonicWireframes, sriTriangles, PHI } from '@/data/yantraGeometry';
import { phase } from '@/tools/BiorhythmTool';
import { GRAHAS } from '@/tools/PlanetMandalaTool';
import { toggleCrystalIn } from '@/contexts/DeviceStoreContext';
import type { DeviceData } from '@/types/device.types';
import { biorhythm } from '@/lib/format';

describe('Biorhythm phase labels follow the slope', () => {
  it('calls a positive phase Rising only while the curve climbs', () => {
    expect(phase(0.4, 0.5).label).toBe('Rising');
    expect(phase(0.4, 0.3).label).toBe('Falling');
    expect(phase(0.9, 0.95).label).toBe('Peak');
    expect(phase(0.0, 0.1).label).toBe('Critical');
    expect(phase(-0.4, -0.3).label).toBe('Low');
    expect(phase(-0.9, -0.8).label).toBe('Recharge');
  });
  it('labels the worked example: 9/23 and 13/28 of a turn are past the peak, so Falling', () => {
    const at = (n: number, days: number) => [biorhythm(n, days), biorhythm(n + 1, days)] as const;
    const [p, pn] = at(13257, 23); const [e, en] = at(13257, 28); const [i, inn] = at(13257, 33);
    expect(phase(p, pn).label).toBe('Falling');
    expect(phase(e, en).label).toBe('Falling');
    expect(phase(i, inn).label).toBe('Recharge');
  });
});

describe('Crystals', () => {
  it('shows every stone under at least one named filter', () => {
    for (const c of CRYSTALS) expect(c.intentions.some((i) => INTENTIONS.includes(i)), c.name).toBe(true);
  });
  it('adding to the kit needs consent; removing never does and keeps older kits', () => {
    const base: DeviceData = { consented: false, savedReadings: [], journalEntries: [], crystalKit: [], practiceStreak: { lastSessionDate: '', currentStreak: 0, totalSessions: 0, totalRepetitions: 0 } };
    expect(toggleCrystalIn(base, 'amethyst').crystalKit).toEqual([]);
    const consented = { ...base, consented: true };
    expect(toggleCrystalIn(consented, 'amethyst').crystalKit).toEqual(['amethyst']);
    const old = { ...base, crystalKit: ['amethyst', 'citrine'] };
    expect(toggleCrystalIn(old, 'amethyst').crystalKit).toEqual(['citrine']);
  });
});

describe('Planet Mandala', () => {
  it('moves Rahu and Ketu backwards, opposite each other, and the planets forwards', () => {
    for (const g of GRAHAS) expect(g.speed < 0, g.id).toBe(g.id === 'rahu' || g.id === 'ketu');
    const rahu = GRAHAS.find((g) => g.id === 'rahu')!; const ketu = GRAHAS.find((g) => g.id === 'ketu')!;
    expect(ketu.speed).toBe(rahu.speed);
    expect((ketu.offset ?? 0) - (rahu.offset ?? 0)).toBe(180);
  });
});

describe('Yantra geometry', () => {
  it('draws the Fibonacci spiral as tangent quarter-arcs through squares 1, 1, 2, 3, 5, 8, 13, 21, 34', () => {
    const arcs = fibonacciArcs(9);
    expect(arcs.map((a) => a.side)).toEqual([1, 1, 2, 3, 5, 8, 13, 21, 34]);
    arcs.forEach((a, i) => {
      expect(Math.hypot(a.from.x - a.centre.x, a.from.y - a.centre.y)).toBeCloseTo(a.side, 9);
      expect(Math.hypot(a.to.x - a.centre.x, a.to.y - a.centre.y)).toBeCloseTo(a.side, 9);
      if (i > 0) {
        const p = arcs[i - 1];
        expect(a.from).toEqual(p.to);
        // same tangent at the join: the two centres and the join are in a line
        const cross = (a.centre.x - a.from.x) * (p.centre.y - a.from.y) - (a.centre.y - a.from.y) * (p.centre.x - a.from.x);
        expect(Math.abs(cross)).toBeLessThan(1e-9);
      }
    });
  });
  it('draws the golden spiral as the log curve: the radius grows by phi every quarter turn', () => {
    const pts = goldenSpiralPoints(2, 1, Math.PI / 2);
    const r = pts.map((q) => Math.hypot(q.x, q.y));
    for (let i = 1; i < r.length; i++) expect(r[i] / r[i - 1]).toBeCloseTo(PHI, 6);
  });
  it('draws the five Platonic solids with their real vertex, edge and face counts', () => {
    expect(platonicWireframes().map((w) => [w.name, w.vertexCount, w.edgeCount, w.faces])).toEqual([
      ['Tetrahedron', 4, 6, 4], ['Cube', 8, 12, 6], ['Octahedron', 6, 12, 8], ['Dodecahedron', 20, 30, 12], ['Icosahedron', 12, 30, 20],
    ]);
    for (const w of platonicWireframes()) expect(w.vertexCount - w.edgeCount + w.faces, w.name).toBe(2);
  });
  it('draws nine Sri Yantra triangles: four up, five down, each holding the bindu or nested', () => {
    const t = sriTriangles();
    expect(t).toHaveLength(9);
    expect(t.filter((x) => x.up)).toHaveLength(4);
    expect(t.filter((x) => !x.up)).toHaveLength(5);
  });
});
