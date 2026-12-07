/**
 * VFX tab: the procedural overlay pack (model/vfx.js). A VFX item is an
 * effect under the hood, so it applies exactly like one: click adds it to
 * the selected clip's own effect stack, or, with no clip selected, as an
 * effect layer at the playhead over everything below it. Dropping a tile
 * on a clip adds it to that clip. Search matches names, categories and
 * keywords, so "fire" lists every fire look in the pack.
 */
import { h } from '../../lib/dom.js';
import { VFX, VFX_CATEGORIES, matchesVfx } from '../../model/vfx.js';
import { canHaveEffects, MAX_CLIP_EFFECTS } from '../../model/clip-effects.js';
import { tabLayout, tileGrid, tile, emptyState } from './common.js';
import { lookPreview, hoverAnimate } from './previews.js';

export function vfxTab(ctx) {
  const { store, actions } = ctx;
  const target = () => {
    const s = store.selected;
    return s && store.selectedIds.length === 1 && canHaveEffects(s.clip) ? s.clip : null;
  };
  const hint = h('p.asset-hint', { role: 'status' });
  const syncHint = () => {
    const c = target();
    const n = c?.effects?.length || 0;
    hint.textContent = c
      ? `Click a VFX overlay to add it to the selected clip (${n} of ${MAX_CLIP_EFFECTS}). Drag one onto empty timeline space for a layer over everything below.`
      : 'Click a VFX overlay to add it as a layer at the playhead. Select a clip first, or drop one on a clip, to apply it to that clip only.';
  };
  const layout = tabLayout({
    title: 'VFX',
    categories: [{ id: 'all', label: 'All' }, ...VFX_CATEGORIES],
    render(cat, q) {
      syncHint();
      const list = VFX.filter((v) => (cat === 'all' || v.cat === cat) && matchesVfx(v, q));
      if (!list.length) return h('div', hint, emptyState('search', 'No VFX found', 'Try another word.'));
      return h('div', hint, tileGrid(list.map((v) => {
        const t = tile({
          label: v.label,
          preview: lookPreview('effect', v.id),
          onAdd: () => {
            const c = target();
            if (c) actions.addClipEffect(c.id, v.id);
            else actions.addEffect(v.id);
          },
          drag: { kind: 'effect', id: v.id },
          addLabel: `Add ${v.label} VFX`,
        });
        hoverAnimate(t, 'effect', v.id);
        return t;
      }), { label: 'VFX' }));
    },
  });
  const offs = [store.on('select', syncHint), store.on('change', syncHint)];
  return { el: layout.el, shown: syncHint, dispose: () => offs.forEach((f) => f()) };
}
