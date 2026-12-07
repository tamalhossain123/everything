/**
 * Built-in color templates in the exact shape of a saved color preset
 * (ui/color-tools.js): plain adjust values plus a grade. Applying one writes
 * those editable values onto the clip, so the look can be fine-tuned with the
 * usual Color controls afterwards and re-saved as a personal preset. They are
 * derived from the matching filter definitions (cat 'templates') so the
 * Filters panel and this preset list can never drift apart. Split toning
 * becomes color wheels: the tint hue sets the puck direction and the split
 * amount its distance from the center.
 */
import { FILTERS } from './catalog.js';
import { DEFAULT_ADJUST } from './project.js';

function hexHue(hex) {
  const n = parseInt(String(hex).slice(1), 16);
  if (!Number.isFinite(n)) return 0;
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return 0;
  let h;
  if (mx === r) h = ((g - b) / d) % 6;
  else if (mx === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

const neutral = () => ({ x: 0, y: 0, l: 0 });

function wheelFor(hex, amount) {
  const rad = (hexHue(hex) * Math.PI) / 180;
  const m = Math.max(0, Math.min(1, amount));
  return { x: Math.round(Math.cos(rad) * m * 100) / 100, y: Math.round(Math.sin(rad) * m * 100) / 100, l: 0 };
}

/** One filter definition as a preset (adjust values plus grade). */
export function presetFromFilter(f) {
  const adjust = {};
  for (const k of Object.keys(DEFAULT_ADJUST)) adjust[k] = f.p?.[k] ?? 0;
  const grade = {};
  if (f.hsl) grade.hsl = structuredClone(f.hsl);
  if (f.curves) grade.curves = structuredClone(f.curves);
  const amt = f.p?.splitAmount ?? 0;
  if (amt > 0 && (f.p?.shadowTint || f.p?.highlightTint)) {
    grade.wheels = {
      intensity: 100,
      shadows: f.p.shadowTint ? wheelFor(f.p.shadowTint, amt) : neutral(),
      midtones: neutral(),
      highlights: f.p.highlightTint ? wheelFor(f.p.highlightTint, amt) : neutral(),
      offset: neutral(),
    };
  }
  return { id: `builtin-${f.id}`, name: f.label, builtin: true, adjust, grade: Object.keys(grade).length ? grade : null };
}

export const BUILTIN_PRESETS = FILTERS.filter((f) => f.cat === 'templates').map(presetFromFilter);
