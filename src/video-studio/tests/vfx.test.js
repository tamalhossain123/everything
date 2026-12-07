// The VFX pack: catalog shape, shader/param sync, search, application and
// the VFX tab (between Effects and Filters, hidden from the Effects tab).
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { VFX, VFX_CATEGORIES, VFX_PARAMS, isVfxEffect, matchesVfx } from '../src/model/vfx.js';
import { EFFECTS, EFFECT_CATEGORIES } from '../src/model/catalog.js';
import { effectDefaults, normalizeEffectParams, effectUniforms } from '../src/model/effect-params.js';
import { addClipEffect, isKnownEffect } from '../src/model/clip-effects.js';
import { effectShader, EFFECT_SHADERS } from '../src/engine/shaders.js';
import { EditorStore } from '../src/model/store.js';
import { createActions } from '../src/ui/actions.js';
import { ASSET_TABS } from '../src/ui/panels/index.js';
import { vfxTab } from '../src/ui/panels/vfx.js';
import { effectsTab } from '../src/ui/panels/effects.js';
import { setPref } from '../src/ui/prefs.js';
import { fixture, clip, onMain } from './helpers.js';

const ids = (list) => list.map((x) => x.id);
const dupes = (list) => list.filter((x, i) => list.indexOf(x) !== i);

describe('vfx catalog', () => {
  it('lands in the expanded range Tamal asked for, with unique vfx- ids', () => {
    expect(VFX.length).toBeGreaterThanOrEqual(380);
    expect(VFX.length).toBeLessThanOrEqual(430);
    expect(dupes(ids(VFX))).toEqual([]);
    for (const v of VFX) expect(v.id.startsWith('vfx-'), v.id).toBe(true);
    for (const v of VFX) expect(v.label.trim().length, v.id).toBeGreaterThan(0);
  });

  it('groups every item into a known category and leaves no category small', () => {
    const known = new Set(ids(VFX_CATEGORIES));
    for (const v of VFX) expect(known.has(v.cat), `${v.id} in ${v.cat}`).toBe(true);
    for (const c of VFX_CATEGORIES) {
      const n = VFX.filter((v) => v.cat === c.id).length;
      expect(n, `category ${c.id}`).toBeGreaterThanOrEqual(25);
    }
  });

  it('gives every variant its own shader body (no renamed duplicates)', () => {
    const bodies = VFX.map((v) => EFFECT_SHADERS[v.id]);
    for (const b of bodies) expect(b).toBeTruthy();
    expect(new Set(bodies).size).toBe(VFX.length);
    // Within a family the variants differ too, not only across families.
    for (const fam of [...new Set(VFX.map((v) => v.fam))]) {
      const inFam = VFX.filter((v) => v.fam === fam).map((v) => EFFECT_SHADERS[v.id]);
      expect(new Set(inFam).size, fam).toBe(inFam.length);
    }
  });

  it('is in sync with the effect catalog, params and shader registry', () => {
    for (const v of VFX) {
      const e = EFFECTS.find((x) => x.id === v.id);
      expect(e, v.id).toBeTruthy();
      expect(e.cat).toBe(`vfx-${v.cat}`);
      expect(EFFECT_CATEGORIES.some((c) => c.id === e.cat), e.cat).toBe(true);
      expect(VFX_PARAMS[v.id], v.id).toBeTruthy();
      expect(effectShader(v.id), v.id).toBeTruthy();
      expect(isKnownEffect(v.id), v.id).toBe(true);
      expect(isVfxEffect(v.id), v.id).toBe(true);
    }
    expect(isVfxEffect('blur')).toBe(false);
    expect(Object.keys(VFX_PARAMS).sort()).toEqual(ids(VFX).sort());
  });

  it('keeps strength, speed, color and size editable with sane defaults', () => {
    for (const v of VFX) {
      const d = effectDefaults(v.id);
      expect(Object.keys(d).sort(), v.id).toEqual(['color', 'posx', 'posy', 'size', 'speed', 'strength']);
      expect(d.color).toBe(v.col);
      const u = Object.fromEntries(effectUniforms(v.id, d));
      expect(u.u_color).toHaveLength(3);
      expect(u.u_strength).toBeCloseTo(d.strength / 100);
      const clamped = normalizeEffectParams(v.id, { strength: 500, size: -4, color: 'red' });
      expect(clamped.strength).toBe(100);
      expect(clamped.size).toBe(0);
      expect(clamped.color).toBe(v.col);
    }
  });

  it('gives every item Position X/Y defaulting to its baked center, used by its shader', () => {
    // The Y anchor a family is baked with (see posYDef in model/vfx.js).
    const yDef = (v) => {
      if (v.fam === 'flame') return 0;
      if (v.fam === 'liquid' && (v.mode ?? 0) === 3) return 4;
      if (v.fam === 'confetti' && (v.mode ?? 0) === 1) return 3;
      if (v.fam === 'bolt' && (v.mode ?? 0) === 6) return 2;
      return Math.round((v.cy ?? 0.5) * 100);
    };
    for (const v of VFX) {
      const d = effectDefaults(v.id);
      expect(d.posx, v.id).toBe(Math.round((v.cx ?? 0.5) * 100));
      expect(d.posy, v.id).toBe(yDef(v));
      const u = Object.fromEntries(effectUniforms(v.id, d));
      expect(u.u_posx, v.id).toBeCloseTo(d.posx / 100);
      expect(u.u_posy, v.id).toBeCloseTo(d.posy / 100);
      const body = EFFECT_SHADERS[v.id];
      expect(body.includes('u_posx'), v.id).toBe(true);
      expect(body.includes('u_posy'), v.id).toBe(true);
      // Moving the sliders is stored like any other param.
      const moved = normalizeEffectParams(v.id, { posx: 12, posy: 88 });
      expect(moved.posx).toBe(12);
      expect(moved.posy).toBe(88);
    }
  });
});

describe('vfx search', () => {
  it('finds a whole family by its everyday word', () => {
    for (const [word, cat] of [['fire', 'fire'], ['liquid', 'liquid'], ['lightning', 'lightning'], ['confetti', 'celebration'], ['smoke', 'smoke']]) {
      const hits = VFX.filter((v) => matchesVfx(v, word));
      expect(hits.length, word).toBeGreaterThanOrEqual(15);
      expect(hits.some((v) => v.cat === cat), word).toBe(true);
    }
  });

  it('finds the expansion items by their natural words', () => {
    const muzzle = VFX.filter((v) => matchesVfx(v, 'muzzle'));
    expect(muzzle.length).toBeGreaterThanOrEqual(4);
    expect(muzzle.every((v) => v.cat === 'light')).toBe(true);
    expect(matchesVfx(VFX.find((v) => v.id === 'vfx-fire-tornado'), 'tornado')).toBe(true);
    expect(matchesVfx(VFX.find((v) => v.id === 'vfx-fire-candle'), 'candle')).toBe(true);
    expect(matchesVfx(VFX.find((v) => v.id === 'vfx-nature-birds'), 'birds')).toBe(true);
    const sparklers = VFX.filter((v) => matchesVfx(v, 'sparkler'));
    expect(sparklers.length).toBeGreaterThanOrEqual(3);
    expect(matchesVfx(VFX.find((v) => v.id === 'vfx-liquid-inkwater'), 'ink water')).toBe(true);
  });

  it('narrows with several words and misses unrelated looks', () => {
    const splash = VFX.filter((v) => matchesVfx(v, 'liquid splash'));
    expect(splash.length).toBeGreaterThan(0);
    expect(splash.every((v) => v.cat === 'liquid')).toBe(true);
    expect(matchesVfx(VFX.find((v) => v.id === 'vfx-fire-classic'), 'lightning')).toBe(false);
    expect(matchesVfx(VFX.find((v) => v.id === 'vfx-liquid-water'), '')).toBe(true);
  });
});

describe('vfx application', () => {
  it('adds to a clip stack like any effect, with editable params stored', () => {
    const c = clip('video', 0, 5);
    expect(addClipEffect(c, 'vfx-fire-classic')).toBe(0);
    expect(c.effects).toHaveLength(1);
    expect(c.effects[0].id).toBe('vfx-fire-classic');
    expect(c.effects[0].params.strength).toBe(70);
  });

  it('adds as an effect layer through the editor actions', () => {
    const p = fixture();
    onMain(p, clip('video', 0, 5));
    const store = new EditorStore(p);
    const ctx = { store };
    ctx.actions = createActions(ctx);
    const added = ctx.actions.addEffect('vfx-explosion-classic');
    expect(added).toBeTruthy();
    const fxClip = p.tracks.flatMap((t) => t.clips).find((c) => c.type === 'effect');
    expect(fxClip.effect).toBe('vfx-explosion-classic');
    expect(fxClip.name).toBe('Big Explosion');
  });
});

describe('vfx tab', () => {
  let tab;
  let store;

  beforeEach(() => {
    setPref('assetCats', {});
    const p = fixture();
    onMain(p, clip('video', 0, 5));
    store = new EditorStore(p);
    const ctx = { store };
    ctx.actions = createActions(ctx);
    tab = vfxTab(ctx);
    document.body.append(tab.el);
  });

  afterEach(() => {
    tab.dispose();
    tab.el.remove();
  });

  const tiles = () => [...tab.el.querySelectorAll('.tile')];
  const tileFor = (label) => tab.el.querySelector(`.tile[aria-label="${label}"]`);

  it('sits between the Effects and Filters tabs', () => {
    const order = ids(ASSET_TABS);
    expect(order.indexOf('vfx')).toBe(order.indexOf('effects') + 1);
    expect(order.indexOf('vfx')).toBe(order.indexOf('filters') - 1);
    expect(ASSET_TABS.find((t) => t.id === 'vfx').label).toBe('VFX');
  });

  it('lists the whole pack under All and one family under its category', () => {
    expect(tiles()).toHaveLength(VFX.length);
    tab.el.querySelector('.asset-cat[data-cat="fire"]').click();
    expect(tiles()).toHaveLength(VFX.filter((v) => v.cat === 'fire').length);
    expect(tileFor('Add Classic Flames VFX')).toBeTruthy();
  });

  it('searches across the pack from the search box', () => {
    const input = tab.el.querySelector('.asset-search');
    input.value = 'liquid';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const hits = tiles();
    expect(hits.length).toBeGreaterThanOrEqual(15);
    expect(tileFor('Add Water Blobs VFX')).toBeTruthy();
    expect(tileFor('Add Classic Flames VFX')).toBe(null);
  });

  it('applies a clicked overlay as an effect layer', () => {
    tileFor('Add Big Explosion VFX').click();
    const fxClip = store.project.tracks.flatMap((t) => t.clips).find((c) => c.type === 'effect');
    expect(fxClip?.effect).toBe('vfx-explosion-classic');
  });

  it('stays out of the Effects tab', () => {
    const fx = effectsTab({ store, actions: createActions({ store }) });
    document.body.append(fx.el);
    expect(fx.el.querySelector('.tile[aria-label="Add Classic Flames effect"]')).toBe(null);
    expect(fx.el.querySelector('.asset-cat[data-cat="vfx-fire"]')).toBe(null);
    expect(fx.el.querySelector('.tile[aria-label="Add Soft blur effect"]')).toBeTruthy();
    fx.dispose();
    fx.el.remove();
  });
});

// Regression: the first VFX build declared `vec2 POS = vec2(u_posx, u_posy);`
// at global scope. GLSL ES only allows constant expressions as global
// initializers, so every VFX fragment shader failed to compile in WebGL;
// the engine caught the error and silently skipped the effect, so VFX
// rendered nothing in the player and in tile previews while every
// structural test passed. These tests assemble each shader exactly as the
// engine does (effectShader = FX_HEAD + FX_LIB + body) and check the real
// failure modes.
describe('vfx shader compilability', () => {
  const strip = (src) => src.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');

  /** Top-level (brace-depth 0) statements of an assembled shader source. */
  const topLevel = (src) => {
    const out = [];
    let depth = 0;
    let buf = '';
    for (const ch of strip(src)) {
      if (ch === '{') { if (depth === 0) buf = ''; depth++; continue; }
      if (ch === '}') { depth--; continue; }
      if (depth !== 0) continue;
      if (ch === ';') { if (buf.trim()) out.push(buf.trim()); buf = ''; continue; }
      buf += ch;
    }
    return out;
  };

  it('never initializes a global from a non-constant expression', () => {
    for (const v of VFX) {
      const src = effectShader(v.id);
      const uniforms = new Set([...src.matchAll(/\buniform\s+\w+\s+(\w+)\s*;/g)].map((m) => m[1]));
      const consts = new Set();
      for (const stmt of topLevel(src)) {
        const decl = stmt.match(/^(const\s+)?(?:vec[234]|mat[234]|float|int|bool)\s+(\w+)\s*(?:=\s*([\s\S]*))?$/);
        if (!decl) continue;
        const [, isConst, name, init] = decl;
        if (isConst) { consts.add(name); continue; }
        if (init == null) continue;
        // A non-const global initializer must be a constant expression:
        // literals and previously declared consts only. Referencing a
        // uniform (the original bug) or any other identifier is invalid.
        const idents = (init.match(/[A-Za-z_]\w*/g) || []).filter(
          (i) => !['vec2', 'vec3', 'vec4', 'ivec2', 'ivec3', 'ivec4', 'mat2', 'mat3', 'mat4', 'float', 'int', 'bool'].includes(i),
        );
        for (const ident of idents) {
          expect(consts.has(ident), `${v.id}: global ${name} initialized from non-constant '${ident}'`).toBe(true);
          expect(uniforms.has(ident), `${v.id}: global ${name} initialized from uniform '${ident}'`).toBe(false);
        }
      }
    }
  });

  it('declares no uniform twice in the assembled source', () => {
    for (const v of VFX) {
      const src = strip(effectShader(v.id));
      const names = [...src.matchAll(/\buniform\s+\w+\s+(\w+)\s*;/g)].map((m) => m[1]);
      expect(dupes(names), v.id).toEqual([]);
    }
  });

  const hasValidator = spawnSync('glslangValidator', ['--version'], { encoding: 'utf8' }).status === 0;
  it.runIf(hasValidator)('compiles every VFX shader with glslangValidator (GLSL ES 3.00)', () => {
    const dir = mkdtempSync(join(tmpdir(), 'vfx-glsl-'));
    const failures = [];
    try {
      for (const v of VFX) {
        const file = join(dir, `${v.id}.frag`);
        writeFileSync(file, effectShader(v.id));
        try {
          execFileSync('glslangValidator', ['-S', 'frag', file], { encoding: 'utf8' });
        } catch (err) {
          failures.push(`${v.id}: ${String(err.stdout || err.message).split('\n').slice(0, 3).join(' ')}`);
        }
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
    expect(failures).toEqual([]);
  }, 180_000);
});
