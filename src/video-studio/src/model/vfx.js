/**
 * The VFX pack: premium procedural overlays (fire, explosions, smoke,
 * liquid, lightning, energy, particles, weather, celebration, light,
 * glitch, nature, bubbles, shockwaves). All original: every item is
 * generated live by a GLSL family template in engine/vfx-shaders.js from
 * the baked-in variant values below, never from stock footage or files.
 *
 * A VFX item is an ordinary effect under the hood: it lives in EFFECTS,
 * EFFECT_PARAMS and EFFECT_SHADERS like the body effects do, so it applies
 * to a clip's own stack or as an effect layer, is removable, and its
 * strength, speed, color and size stay editable in the inspector. The
 * Effects tab hides them; they have their own tab between Effects and
 * Filters, grouped by the categories below and searchable by name,
 * category and the extra keywords in `keys`.
 */

/** Panel categories, in tab order. `keys` are extra search words. */
export const VFX_CATEGORIES = [
  { id: 'fire', label: 'Fire & Flames', keys: 'fire flame flames burn burning inferno blaze heat tornado candle ring jet wildfire' },
  { id: 'explosion', label: 'Explosions', keys: 'explosion blast bomb burst nuke impact explosion' },
  { id: 'smoke', label: 'Smoke & Fog', keys: 'smoke fog mist steam haze cloud vapor' },
  { id: 'colorsmoke', label: 'Color Smoke', keys: 'smoke color colorful coloured rainbow fog neon' },
  { id: 'liquid', label: 'Liquid & Splash', keys: 'liquid splash water drip pour slime lava blobs melt' },
  { id: 'lightning', label: 'Lightning', keys: 'lightning bolt electric thunder storm energy' },
  { id: 'energy', label: 'Energy & Magic', keys: 'energy magic portal plasma beam rays burst power aura' },
  { id: 'particles', label: 'Magic Particles', keys: 'particles sparkles dust magic glitter stars orbs glow' },
  { id: 'embers', label: 'Embers & Sparks', keys: 'embers sparks fireworks ash fire fly' },
  { id: 'weather', label: 'Rain & Snow', keys: 'rain snow storm weather hail blizzard thunder' },
  { id: 'celebration', label: 'Celebration', keys: 'confetti party celebration balloons birthday wedding streamer' },
  { id: 'light', label: 'Light & Flare', keys: 'light leak flare glow rays sun lens beam muzzle flash gun' },
  { id: 'glitch', label: 'Glitch & Digital', keys: 'glitch digital hologram pixel cyber matrix data' },
  { id: 'nature', label: 'Nature', keys: 'nature leaves petals flowers autumn spring feathers pollen birds flock' },
  { id: 'bubbles', label: 'Bubbles & Water', keys: 'bubbles water underwater foam soap ocean fizz' },
  { id: 'shockwave', label: 'Shockwaves', keys: 'shockwave rings pulse sonar impact wave ring' },
];

/**
 * One row per variant: [suffix, label, baked values]. Baked values (all
 * optional): col/col2 primary and secondary colors, dir degrees, scl size
 * scale, den density 0..1, spd speed multiplier, gain intensity, mode the
 * family template's style switch, cx/cy center 0..1, multi 1 for
 * hash-varied hues, size the default Size parameter.
 */
const pack = (cat, fam, rows) => rows.map(([suffix, label, o = {}]) => ({ id: `vfx-${cat}-${suffix}`, label, cat, fam, ...o }));

export const VFX = [
  // ---- Fire & Flames (family: flame) --------------------------------------
  ...pack('fire', 'flame', [
    ['classic', 'Classic Flames', { col: '#ff7a26', col2: '#e63312' }],
    ['blue', 'Blue Gas Fire', { col: '#57b6ff', col2: '#2745e0' }],
    ['green', 'Witchfire Green', { col: '#62ff7a', col2: '#0f9e4d' }],
    ['purple', 'Arcane Purple Fire', { col: '#b46bff', col2: '#5b1fd6' }],
    ['white', 'White Hot Flames', { col: '#fff3d6', col2: '#ffb84d', gain: 1.25 }],
    ['ground', 'Ground Fire Line', { col: '#ff8a2a', col2: '#d92626', scl: 1.7, gain: 0.9 }],
    ['wall', 'Wall of Fire', { col: '#ff7a26', col2: '#c20f0f', scl: 2.6, gain: 1.15 }],
    ['torch-left', 'Torch Fire Left', { col: '#ffa03c', col2: '#e64d12', cx: 0.16, scl: 0.55 }],
    ['torch-right', 'Torch Fire Right', { col: '#ffa03c', col2: '#e64d12', cx: 0.84, scl: 0.55 }],
    ['campfire', 'Campfire Flames', { col: '#ff9440', col2: '#b33c08', scl: 0.7, den: 0.45, spd: 0.8 }],
    ['inferno', 'Inferno', { col: '#ff6a1a', col2: '#a80f0f', gain: 1.5, spd: 1.4 }],
    ['lazy', 'Lazy Flames', { col: '#ff8a3c', col2: '#cc4414', gain: 0.7, spd: 0.45 }],
    ['wild', 'Wild Flames', { col: '#ff7a26', col2: '#e63312', spd: 1.7, scl: 0.8 }],
    ['pink', 'Neon Pink Fire', { col: '#ff5fc8', col2: '#a11fd6' }],
    ['emberfire', 'Ember Fire', { col: '#ff9440', col2: '#8f1d04', den: 0.85, gain: 1.1 }],
  ]),
  // ---- Explosions (family: blast) -----------------------------------------
  ...pack('explosion', 'blast', [
    ['classic', 'Big Explosion', { col: '#ff8a2a', col2: '#e63c10' }],
    ['ground', 'Ground Blast', { col: '#ff8a2a', col2: '#d92626', cy: 0.2 }],
    ['nuke', 'Mega Blast', { col: '#ffa03c', col2: '#e63312', scl: 1.6, gain: 1.4, spd: 0.6 }],
    ['pop', 'Quick Pop Blast', { col: '#ffb347', col2: '#e64d12', scl: 0.55, spd: 1.6 }],
    ['plasma', 'Plasma Blast', { col: '#6bd8ff', col2: '#2a4fe6' }],
    ['toxic', 'Toxic Blast', { col: '#9dff57', col2: '#1f9e2a' }],
    ['void', 'Void Blast', { col: '#c07dff', col2: '#4a12c9' }],
    ['white', 'White Flash Blast', { col: '#fff6e0', col2: '#ffc44d', gain: 1.2 }],
    ['ring', 'Ring Blast', { col: '#ff9440', col2: '#c23c08', mode: 1 }],
    ['debris', 'Debris Blast', { col: '#ff8a2a', col2: '#8f4d12', mode: 2 }],
    ['mushroom', 'Mushroom Blast', { col: '#ffa03c', col2: '#b33c08', mode: 3, scl: 1.3 }],
    ['left', 'Left Blast', { col: '#ff8a2a', col2: '#e63c10', cx: 0.2 }],
    ['right', 'Right Blast', { col: '#ff8a2a', col2: '#e63c10', cx: 0.8 }],
    ['twin', 'Twin Blast', { col: '#ff9440', col2: '#d92626', mode: 4 }],
    ['ember', 'Ember Blast', { col: '#ffb347', col2: '#b33c08', den: 0.9 }],
  ]),
  // ---- Smoke & Fog (family: smoke, neutral mode) ---------------------------
  ...pack('smoke', 'smoke', [
    ['screen', 'Smoke Screen', { col: '#cfd4da', col2: '#8a929c' }],
    ['fog', 'Fog Bank', { col: '#e8edf2', col2: '#b9c2cc', gain: 0.8 }],
    ['ground', 'Ground Fog', { col: '#dfe6ec', col2: '#aab6c2', mode: 1 }],
    ['chimney', 'Chimney Smoke', { col: '#c9ced4', col2: '#878e98', mode: 2 }],
    ['incense', 'Incense Wisps', { col: '#e2e6ea', col2: '#b4bac2', mode: 2, scl: 0.4, den: 0.4 }],
    ['dryice', 'Dry Ice Fog', { col: '#f4f7fa', col2: '#ccd4dc', mode: 1, den: 0.85, gain: 1.1 }],
    ['storm', 'Storm Clouds', { col: '#5a626e', col2: '#2e343c', mode: 3 }],
    ['steam', 'Steam Burst', { col: '#f7fafc', col2: '#d3dbe2', mode: 2, spd: 1.6, scl: 0.8 }],
    ['mist', 'Soft Mist', { col: '#e8edf2', col2: '#c2ccd4', gain: 0.5 }],
    ['ash', 'Ash Haze', { col: '#9a938a', col2: '#6a645c' }],
    ['dusthaze', 'Dust Haze', { col: '#d8b98a', col2: '#a8845a' }],
    ['drift', 'Slow Smoke Drift', { col: '#ccd1d8', col2: '#969ea8', dir: 20, spd: 0.6 }],
    ['fogwall', 'Fog Wall', { col: '#d8dee4', col2: '#a8b2bc', den: 0.9, gain: 1.2 }],
    ['nightfog', 'Night Fog', { col: '#7d8aa0', col2: '#454f61', gain: 0.85 }],
    ['campfire', 'Campfire Smoke', { col: '#d8c4ae', col2: '#9a8468', mode: 2, scl: 0.6 }],
  ]),
  // ---- Color Smoke (family: smoke, vivid modes) ----------------------------
  ...pack('colorsmoke', 'smoke', [
    ['magenta', 'Magenta Smoke', { col: '#ff3fd4', col2: '#7a1fd0', mode: 10 }],
    ['cyan', 'Cyan Smoke', { col: '#2fd8ff', col2: '#1f5fe0', mode: 10 }],
    ['rainbow', 'Rainbow Smoke', { col: '#ff5f5f', col2: '#5f5fff', mode: 14 }],
    ['sunset', 'Sunset Smoke', { col: '#ff9a3c', col2: '#e63c6e', mode: 10 }],
    ['toxic', 'Toxic Smoke', { col: '#7dff3c', col2: '#0f8f5a', mode: 10 }],
    ['royal', 'Royal Purple Smoke', { col: '#9a4dff', col2: '#3c0f9e', mode: 10 }],
    ['ocean', 'Ocean Smoke', { col: '#2a7fff', col2: '#12c9b0', mode: 10 }],
    ['cotton', 'Cotton Candy Smoke', { col: '#ff9ad5', col2: '#8ab8ff', mode: 10, gain: 0.85 }],
    ['gold', 'Gold Smoke', { col: '#ffd23c', col2: '#b06a12', mode: 10 }],
    ['duo', 'Duo Tone Smoke', { col: '#ff3f8a', col2: '#2a6fe0', mode: 15 }],
    ['swirl', 'Swirl Smoke', { col: '#b46bff', col2: '#2fd8c9', mode: 16 }],
    ['neon', 'Neon Fog', { col: '#39ffb0', col2: '#123fd0', mode: 10, gain: 1.15 }],
    ['pastel', 'Pastel Smoke', { col: '#ffc4dd', col2: '#a8c8f0', mode: 10, gain: 0.7 }],
    ['lava', 'Lava Smoke', { col: '#ff5a2a', col2: '#4a0f0f', mode: 10 }],
    ['galaxy', 'Galaxy Smoke', { col: '#7a5cff', col2: '#12b5e5', mode: 17 }],
  ]),
  // ---- Liquid & Splash (family: liquid) ------------------------------------
  ...pack('liquid', 'liquid', [
    ['water', 'Water Blobs', { col: '#39a7ff', col2: '#0f4fd0', mode: 0 }],
    ['lava', 'Lava Blobs', { col: '#ff6a26', col2: '#c20f0f', mode: 0, gain: 1.15, spd: 0.7 }],
    ['slime', 'Slime Ooze', { col: '#7de63c', col2: '#1f8f2a', mode: 0, scl: 1.4, spd: 0.5 }],
    ['fill-water', 'Water Fill', { col: '#2a8fff', col2: '#0f3fa0', mode: 1 }],
    ['fill-lava', 'Lava Fill', { col: '#ff5a1f', col2: '#8f0f0f', mode: 1, spd: 0.7 }],
    ['honey', 'Honey Drips', { col: '#ffb52e', col2: '#a86a08', mode: 2, spd: 0.55 }],
    ['ink', 'Ink Drops', { col: '#2a2f3a', col2: '#05070c', mode: 2 }],
    ['paint', 'Paint Splash', { col: '#ff4f9a', col2: '#7a1fd6', mode: 3 }],
    ['splash-blue', 'Splash Burst', { col: '#35c4ff', col2: '#0f3fd0', mode: 3 }],
    ['soda', 'Soda Blobs', { col: '#b46bff', col2: '#5b1fd6', mode: 0, scl: 0.6, spd: 1.5, den: 0.85 }],
    ['milk', 'Milky Swirl', { col: '#f2ede2', col2: '#cfc4ae', mode: 0, gain: 0.85, spd: 0.6 }],
    ['blood', 'Blood Drips', { col: '#c20f22', col2: '#5c0410', mode: 2, spd: 0.8 }],
    ['toxic', 'Toxic Splash', { col: '#8fe63c', col2: '#0f7a2a', mode: 3 }],
    ['ice', 'Ice Melt Fill', { col: '#a8e6ff', col2: '#3f8fd0', mode: 1, spd: 0.5 }],
    ['oil', 'Oil Slick Blobs', { col: '#ff5f5f', col2: '#5f5fff', mode: 4 }],
  ]),
  // ---- Lightning (family: bolt) --------------------------------------------
  ...pack('lightning', 'bolt', [
    ['classic', 'Lightning Strike', { col: '#cfe8ff', col2: '#7ab0ff', mode: 0 }],
    ['blue', 'Blue Lightning', { col: '#6bb8ff', col2: '#1f3fe0', mode: 0 }],
    ['purple', 'Purple Lightning', { col: '#d09aff', col2: '#6a1fe0', mode: 0 }],
    ['red', 'Red Lightning', { col: '#ff9a8a', col2: '#e01f1f', mode: 0 }],
    ['green', 'Green Lightning', { col: '#a8ffc9', col2: '#1fe06a', mode: 0 }],
    ['forked', 'Forked Bolt', { col: '#cfe8ff', col2: '#7ab0ff', mode: 1 }],
    ['twin', 'Twin Strike', { col: '#d8ecff', col2: '#5f9ae0', mode: 5 }],
    ['web', 'Storm Web', { col: '#a8d4ff', col2: '#3f6fe0', mode: 2, den: 0.85 }],
    ['arc', 'Plasma Arc', { col: '#9ae6ff', col2: '#2a4fe6', mode: 3 }],
    ['tesla', 'Tesla Coil', { col: '#d09aff', col2: '#7a1fe0', mode: 3, scl: 0.7, den: 0.85 }],
    ['side', 'Side Bolt', { col: '#cfe8ff', col2: '#7ab0ff', mode: 4 }],
    ['ground', 'Ground Strike', { col: '#ffe9a8', col2: '#e09a2a', mode: 6 }],
    ['chain', 'Chain Lightning', { col: '#a8ffc9', col2: '#1fa05a', mode: 4, cy: 0.3, scl: 0.8 }],
    ['strobe', 'Storm Strobe', { col: '#e8f2ff', col2: '#8ab8ff', mode: 2, gain: 1.3, spd: 1.5 }],
    ['soft', 'Soft Glow Bolt', { col: '#bcd8ff', col2: '#5f7ee0', mode: 0, gain: 0.6, scl: 1.6 }],
  ]),
  // ---- Energy & Magic (family: energy) --------------------------------------
  ...pack('energy', 'energy', [
    ['rays-gold', 'Golden Rays Burst', { col: '#ffd23c', col2: '#ff8a2a', mode: 0 }],
    ['rays-cyan', 'Cyan Energy Burst', { col: '#3fd8ff', col2: '#1f5fe0', mode: 0 }],
    ['portal-purple', 'Magic Portal', { col: '#b46bff', col2: '#4a12c9', mode: 1 }],
    ['portal-green', 'Emerald Portal', { col: '#4dff9a', col2: '#0f7a3c', mode: 1 }],
    ['plasma-blue', 'Plasma Orb', { col: '#6bb8ff', col2: '#1f2fe0', mode: 2 }],
    ['plasma-pink', 'Pink Plasma Orb', { col: '#ff7ad9', col2: '#a1126e', mode: 2 }],
    ['rings', 'Energy Rings', { col: '#57ffd2', col2: '#12a87e', mode: 3 }],
    ['beam', 'Light Beam', { col: '#fff2b0', col2: '#ffc44d', mode: 4 }],
    ['beam-ice', 'Ice Beam', { col: '#a8e6ff', col2: '#2a6fe0', mode: 4 }],
    ['field', 'Plasma Field', { col: '#8a5cff', col2: '#12c9b0', mode: 5 }],
    ['field-fire', 'Fire Aura Field', { col: '#ff7a26', col2: '#c20f0f', mode: 5 }],
    ['sunburst', 'Sunburst', { col: '#ffb52e', col2: '#ff7a26', mode: 0, scl: 1.5, gain: 1.15 }],
    ['star', 'Star Burst', { col: '#ffffff', col2: '#ffd23c', mode: 0, spd: 0.7 }],
    ['vortex', 'Vortex Ring', { col: '#3fd8c9', col2: '#0f7a8f', mode: 1, spd: 1.6 }],
    ['shock', 'Shock Burst', { col: '#ffffff', col2: '#ffb52e', mode: 3, spd: 1.5 }],
  ]),
  // ---- Magic Particles (family: particles) ----------------------------------
  ...pack('particles', 'particles', [
    ['golddust', 'Gold Dust', { col: '#ffd76a', col2: '#e09a2a', mode: 0 }],
    ['fairy', 'Fairy Sparkles', { col: '#ffe9a8', col2: '#ffb52e', mode: 4 }],
    ['magicrise', 'Magic Rise', { col: '#c09aff', col2: '#6a1fe0', mode: 0 }],
    ['stardust', 'Stardust Fall', { col: '#dfe9ff', col2: '#8ab8ff', mode: 1 }],
    ['orbs', 'Dream Orbs', { col: '#a8d8ff', col2: '#3f7ee0', mode: 3 }],
    ['nebula', 'Nebula Dust', { col: '#9a6bff', col2: '#2a12a8', mode: 2 }],
    ['fireflies', 'Firefly Glow', { col: '#d8ff7a', col2: '#8ac22a', mode: 3, gain: 1.1 }],
    ['angel', 'Angel Sparkles', { col: '#ffffff', col2: '#ffe9f2', mode: 4 }],
    ['bubblegum', 'Bubblegum Orbs', { col: '#ff9ad5', col2: '#c22a7a', mode: 5 }],
    ['emerald', 'Emerald Dust', { col: '#5cff9a', col2: '#0f8f4d', mode: 0 }],
    ['ruby', 'Ruby Sparks', { col: '#ff5f7a', col2: '#a80f2e', mode: 1 }],
    ['snowmagic', 'Magic Snow Dust', { col: '#ffffff', col2: '#d8ecff', mode: 1, gain: 0.8 }],
    ['cyan', 'Cyan Motes', { col: '#5ff2ff', col2: '#0f8fa8', mode: 2 }],
    ['amber', 'Amber Drift', { col: '#ffb52e', col2: '#a86a08', mode: 3 }],
    ['violet', 'Violet Twinkle', { col: '#c09aff', col2: '#5b1fd6', mode: 4 }],
  ]),
  // ---- Embers & Sparks (family: embers) --------------------------------------
  ...pack('embers', 'embers', [
    ['classic', 'Rising Embers', { col: '#ff9440', col2: '#e64d12', mode: 0 }],
    ['storm', 'Ember Storm', { col: '#ffa03c', col2: '#d92626', mode: 0, den: 0.9, spd: 1.5 }],
    ['bluespark', 'Blue Sparks', { col: '#9ad5ff', col2: '#2a6fe0', mode: 1 }],
    ['welding', 'Welding Sparks', { col: '#ffffff', col2: '#ffb52e', mode: 1, spd: 1.6, den: 0.85 }],
    ['firework-gold', 'Gold Fireworks', { col: '#ffd23c', col2: '#ff8a2a', mode: 2 }],
    ['firework-red', 'Red Fireworks', { col: '#ff4f4f', col2: '#ffb52e', mode: 2 }],
    ['firework-purple', 'Purple Fireworks', { col: '#c07dff', col2: '#ff7ad9', mode: 2 }],
    ['firework-multi', 'Festival Fireworks', { col: '#ffffff', col2: '#ffd23c', mode: 2, multi: 1 }],
    ['campfire', 'Campfire Sparks', { col: '#ffb347', col2: '#b33c08', mode: 0, den: 0.4, spd: 0.7 }],
    ['volcano', 'Volcano Embers', { col: '#ff6a26', col2: '#8f0f0f', mode: 0, den: 0.9, gain: 1.25 }],
    ['ash', 'Falling Ash', { col: '#b8b2a8', col2: '#7a746a', mode: 3 }],
    ['ashsnow', 'Ash Snow', { col: '#e8e4dc', col2: '#b8b2a4', mode: 3, gain: 0.8 }],
    ['goldshower', 'Golden Shower Sparks', { col: '#ffd76a', col2: '#e09a2a', mode: 1, dir: 180 }],
    ['toxic', 'Toxic Embers', { col: '#a8ff5f', col2: '#1f8f2a', mode: 0 }],
    ['pink', 'Pink Embers', { col: '#ff9ad5', col2: '#c22a7a', mode: 0 }],
  ]),
  // ---- Rain & Snow (family: weather) ------------------------------------------
  ...pack('weather', 'weather', [
    ['downpour', 'Downpour', { col: '#bcd8f2', col2: '#7aa8d8', mode: 0, den: 0.9 }],
    ['drizzle', 'Light Drizzle', { col: '#cfe2f4', col2: '#9ab8d8', mode: 0, den: 0.35 }],
    ['slanted', 'Slanted Rain', { col: '#bcd8f2', col2: '#7aa8d8', mode: 0, dir: 25 }],
    ['thunder', 'Thunder Rain', { col: '#9ab8dd', col2: '#5f7ea8', mode: 2 }],
    ['monsoon', 'Monsoon', { col: '#a8c4e4', col2: '#6a8ab0', mode: 2, den: 0.9, spd: 1.4 }],
    ['blizzard', 'Blizzard', { col: '#f2f7fc', col2: '#c4d4e4', mode: 1, den: 0.9, dir: 30 }],
    ['snowfall', 'Gentle Snow', { col: '#ffffff', col2: '#d8ecff', mode: 1, den: 0.55 }],
    ['hail', 'Hail Storm', { col: '#dff2ff', col2: '#9ac4e8', mode: 3, spd: 1.5 }],
    ['nightrain', 'Night Rain', { col: '#5f7ea8', col2: '#33465e', mode: 0, gain: 0.6 }],
    ['goldenrain', 'Golden Rain', { col: '#ffd76a', col2: '#e09a2a', mode: 0 }],
    ['sleet', 'Sleet', { col: '#cfe0ee', col2: '#8aa4bc', mode: 3, scl: 0.6 }],
    ['heavysnow', 'Heavy Snow', { col: '#ffffff', col2: '#dcecf8', mode: 1, den: 0.9, scl: 1.4 }],
    ['curtain', 'Rain Curtain', { col: '#a8c8e8', col2: '#6a94c0', mode: 0, scl: 1.5, den: 0.75 }],
    ['midnight', 'Midnight Storm', { col: '#6a86b8', col2: '#2e405e', mode: 2, gain: 0.75 }],
    ['cloudburst', 'Cloudburst', { col: '#a8c8ee', col2: '#5f88b8', mode: 2, spd: 1.8, den: 0.85 }],
  ]),
  // ---- Celebration (family: confetti) ------------------------------------------
  ...pack('celebration', 'confetti', [
    ['classic', 'Classic Confetti', { col: '#ffd23f', col2: '#ff4f6e', mode: 0, multi: 1 }],
    ['gold', 'Gold Confetti', { col: '#ffd23c', col2: '#e09a2a', mode: 0 }],
    ['neon', 'Neon Confetti', { col: '#39ffb0', col2: '#ff3fd4', mode: 0, multi: 1, gain: 1.15 }],
    ['pastel', 'Pastel Confetti', { col: '#ffc4dd', col2: '#a8e6cf', mode: 0, multi: 1, gain: 0.85 }],
    ['wedding', 'Wedding Confetti', { col: '#ffffff', col2: '#ffb7d1', mode: 0 }],
    ['cannon', 'Confetti Cannon', { col: '#ffd23f', col2: '#ff4f6e', mode: 1, multi: 1 }],
    ['cannon-left', 'Left Confetti Cannon', { col: '#3fd8ff', col2: '#b46bff', mode: 1, cx: 0.08, multi: 1 }],
    ['cannon-right', 'Right Confetti Cannon', { col: '#3fd8ff', col2: '#b46bff', mode: 1, cx: 0.92, multi: 1 }],
    ['balloons', 'Balloon Rise', { col: '#ff5f7a', col2: '#3fa7ff', mode: 2, multi: 1 }],
    ['balloons-gold', 'Golden Balloons', { col: '#ffb52e', col2: '#ff8a2a', mode: 2 }],
    ['streamers', 'Party Streamers', { col: '#ff4f9a', col2: '#ffd23c', mode: 3, multi: 1 }],
    ['ribbon', 'Ribbon Fall', { col: '#ff4f9a', col2: '#a1126e', mode: 3 }],
    ['burst', 'Celebration Burst', { col: '#ffd23f', col2: '#3fd8ff', mode: 1, multi: 1, spd: 1.4 }],
    ['glitter', 'Glitter Fall', { col: '#ffe9a8', col2: '#ffd76a', mode: 0, scl: 0.5, den: 0.9 }],
    ['royal', 'Royal Confetti', { col: '#b46bff', col2: '#ffd23c', mode: 0 }],
  ]),
  // ---- Light & Flare (family: light) --------------------------------------------
  ...pack('light', 'light', [
    ['sunset', 'Sunset Leak', { col: '#ff9440', col2: '#ff4f6e', mode: 0 }],
    ['golden', 'Golden Leak', { col: '#ffc44d', col2: '#ff8a2a', mode: 0 }],
    ['rose', 'Rose Leak', { col: '#ff7a9a', col2: '#b46bff', mode: 0 }],
    ['teal', 'Teal Leak', { col: '#3fd8c9', col2: '#2a6fe0', mode: 0 }],
    ['flare', 'Anamorphic Flare', { col: '#a8c8ff', col2: '#3f6fe0', mode: 1 }],
    ['flare-warm', 'Warm Flare', { col: '#ffd9a0', col2: '#ff8a3c', mode: 1 }],
    ['sweep', 'Light Sweep', { col: '#ffffff', col2: '#ffe9c4', mode: 2 }],
    ['sweep-gold', 'Golden Sweep', { col: '#ffd76a', col2: '#ff9a2a', mode: 2 }],
    ['rays', 'God Rays', { col: '#fff2b0', col2: '#ffd76a', mode: 3, cx: 0.15, cy: 0.95 }],
    ['rays-blue', 'Moon Rays', { col: '#a8c8ff', col2: '#5f7ee0', mode: 3, cx: 0.85, cy: 0.95 }],
    ['pulse', 'Glow Pulse', { col: '#ffd9a0', col2: '#ff9a5c', mode: 4 }],
    ['pulse-neon', 'Neon Pulse', { col: '#ff3fd4', col2: '#2a6fe0', mode: 4 }],
    ['prism', 'Prism Leak', { col: '#ff8ab8', col2: '#5ff2ff', mode: 0, multi: 1 }],
    ['window', 'Window Light', { col: '#ffe9c4', col2: '#ffc98a', mode: 3, cx: 0.8, cy: 0.9, gain: 0.8 }],
    ['strobe', 'Soft Strobe Light', { col: '#ffffff', col2: '#d8ecff', mode: 4, spd: 1.8, gain: 0.8 }],
  ]),
  // ---- Glitch & Digital (family: glitchfx) ---------------------------------------
  ...pack('glitch', 'glitchfx', [
    ['tear', 'Signal Tear Pro', { col: '#ff3f5f', col2: '#2a6fe0', mode: 0 }],
    ['cyber', 'Cyber Glitch', { col: '#3fd8ff', col2: '#ff3fd4', mode: 0 }],
    ['pixelrain', 'Pixel Rain', { col: '#57ff8a', col2: '#0f8f4d', mode: 1 }],
    ['coderain', 'Code Rain', { col: '#2eff5a', col2: '#0a6e2a', mode: 1, den: 0.9, scl: 0.7 }],
    ['holo', 'Hologram', { col: '#6be8ff', col2: '#1f8fb0', mode: 2 }],
    ['holo-pink', 'Pink Hologram', { col: '#ff9ad5', col2: '#c22a7a', mode: 2 }],
    ['smear', 'Data Smear', { col: '#b46bff', col2: '#4a12c9', mode: 3 }],
    ['vortex', 'Vortex Glitch', { col: '#3fd8c9', col2: '#0f5c8f', mode: 4 }],
    ['rgbstorm', 'RGB Storm', { col: '#ff3f3f', col2: '#3f6fff', mode: 0, gain: 1.35, multi: 1 }],
    ['staticfield', 'Static Field', { col: '#cfd4da', col2: '#7a828c', mode: 5 }],
    ['interference', 'Interference Bands', { col: '#7ab0ff', col2: '#2a4f9e', mode: 5, gain: 0.8 }],
    ['blocks', 'Block Chaos', { col: '#ff8a3c', col2: '#3fd8ff', mode: 0, scl: 1.8 }],
    ['scanstorm', 'Scan Storm', { col: '#a8e6ff', col2: '#2a6fe0', mode: 2, spd: 1.7 }],
    ['vapor', 'Vapor Glitch', { col: '#ff7ad9', col2: '#5ff2ff', mode: 3 }],
    ['gold', 'Gold Glitch', { col: '#ffd23c', col2: '#b06a12', mode: 0 }],
  ]),
  // ---- Nature (family: nature) -----------------------------------------------------
  ...pack('nature', 'nature', [
    ['autumn', 'Autumn Leaves', { col: '#e67a26', col2: '#c23c12', mode: 0, multi: 1 }],
    ['spring', 'Spring Leaves', { col: '#6bc24d', col2: '#2a7a1f', mode: 0 }],
    ['sakura', 'Sakura Petals', { col: '#ffb7d1', col2: '#ff7aa8', mode: 1 }],
    ['rose', 'Rose Petals', { col: '#ff4f6e', col2: '#a80f2e', mode: 1 }],
    ['pollen', 'Golden Pollen', { col: '#ffd76a', col2: '#e09a2a', mode: 2 }],
    ['feathers', 'Soft Feathers', { col: '#f2f0ea', col2: '#cfc9bc', mode: 3, spd: 0.6 }],
    ['maple', 'Maple Fall', { col: '#d94f1e', col2: '#8f2408', mode: 0, scl: 1.4 }],
    ['blossom', 'Blossom Drift', { col: '#ffd7e6', col2: '#ff9ac0', mode: 1, den: 0.85, gain: 0.85 }],
    ['seeds', 'Dandelion Seeds', { col: '#ffffff', col2: '#e8e4d8', mode: 3, dir: 40, gain: 0.8 }],
    ['jungle', 'Jungle Leaves', { col: '#2a9e4d', col2: '#0f5c2a', mode: 0, scl: 1.5, spd: 0.6 }],
    ['whitepetal', 'White Petals', { col: '#ffffff', col2: '#f0d8e2', mode: 1 }],
    ['motes', 'Dust Motes', { col: '#e8dcc4', col2: '#bfae8e', mode: 2, scl: 0.6, den: 0.85 }],
    ['emberleaf', 'Ember Leaves', { col: '#ff7a26', col2: '#a80f0f', mode: 0, gain: 1.2 }],
    ['pine', 'Pine Needles', { col: '#3f7a2a', col2: '#1f4d12', mode: 0, scl: 0.6, den: 0.85 }],
    ['lavender', 'Lavender Petals', { col: '#b49ae6', col2: '#7a5cc9', mode: 1 }],
  ]),
  // ---- Bubbles & Water (family: bubbles) --------------------------------------------
  ...pack('bubbles', 'bubbles', [
    ['classic', 'Bubble Rise', { col: '#cfeeff', col2: '#7ab8e8', mode: 0 }],
    ['fizz', 'Soda Fizz', { col: '#e8f6ff', col2: '#9ac8e8', mode: 2, spd: 1.5 }],
    ['soap', 'Soap Bubbles', { col: '#ffd7f2', col2: '#a8e6ff', mode: 3 }],
    ['caustics', 'Pool Caustics', { col: '#57c8ff', col2: '#0f6fb0', mode: 1 }],
    ['deep', 'Deep Caustics', { col: '#1f6fe0', col2: '#0a2e6e', mode: 1, gain: 0.85 }],
    ['foam', 'Foam Burst', { col: '#ffffff', col2: '#d8e4ec', mode: 2, den: 0.9 }],
    ['champagne', 'Champagne Bubbles', { col: '#ffe9a8', col2: '#e0b95c', mode: 0, scl: 0.55, den: 0.85 }],
    ['ocean', 'Ocean Bubbles', { col: '#a8e6ff', col2: '#3f8fd0', mode: 0, scl: 1.35 }],
    ['rainbow', 'Rainbow Bubbles', { col: '#ffb7d1', col2: '#7ae6d8', mode: 3, multi: 1 }],
    ['bath', 'Bath Foam', { col: '#f6f2ea', col2: '#d8d0c0', mode: 2, gain: 0.85, spd: 0.7 }],
    ['micro', 'Micro Bubbles', { col: '#dff4ff', col2: '#8ab8d8', mode: 0, scl: 0.45, den: 0.95 }],
    ['giant', 'Giant Bubbles', { col: '#e8d8ff', col2: '#8ab8ff', mode: 3, scl: 1.8, spd: 0.5 }],
    ['aqua', 'Aqua Fizz', { col: '#7ae6d8', col2: '#1fa08f', mode: 2 }],
    ['pearl', 'Pearl Bubbles', { col: '#f2e9ff', col2: '#c9a8e8', mode: 0, gain: 1.1 }],
    ['lava-lamp', 'Lava Lamp Blobs', { col: '#ff7a26', col2: '#c22a7a', mode: 4, spd: 0.5 }],
  ]),
  // ---- Shockwaves (family: shock) ------------------------------------------------------
  ...pack('shockwave', 'shock', [
    ['pulse', 'Shock Pulse', { col: '#ffd76a', col2: '#e09a2a', mode: 0 }],
    ['impact', 'Impact Wave', { col: '#ffffff', col2: '#ffd9a0', mode: 1 }],
    ['sonar', 'Sonar Rings', { col: '#57ffd2', col2: '#12a87e', mode: 2 }],
    ['heartbeat', 'Heartbeat Rings', { col: '#ff5f7a', col2: '#a80f2e', mode: 3 }],
    ['blue', 'Blue Shockwave', { col: '#6bb8ff', col2: '#1f3fe0', mode: 0 }],
    ['void', 'Void Pulse', { col: '#b46bff', col2: '#4a12c9', mode: 0 }],
    ['ground', 'Ground Shock', { col: '#ffb347', col2: '#b33c08', mode: 1, cy: 0.18 }],
    ['twin', 'Twin Pulse', { col: '#3fd8ff', col2: '#1f5fe0', mode: 4 }],
    ['glass', 'Glass Impact', { col: '#cfeeff', col2: '#7ab8e8', mode: 1, gain: 1.3 }],
    ['sonar-pink', 'Pink Sonar', { col: '#ff9ad5', col2: '#c22a7a', mode: 2 }],
    ['slow', 'Slow Shockwave', { col: '#ffe9a8', col2: '#d8a83c', mode: 0, spd: 0.5, scl: 1.5 }],
    ['rapid', 'Rapid Pulses', { col: '#a8ffc9', col2: '#1fa05a', mode: 0, spd: 1.8, scl: 0.6 }],
    ['gold', 'Golden Impact', { col: '#ffd23c', col2: '#b06a12', mode: 1 }],
    ['neon', 'Neon Rings', { col: '#39ffb0', col2: '#0f8f6a', mode: 2, gain: 1.2 }],
    ['quake', 'Quake Rings', { col: '#ff9440', col2: '#8f3c08', mode: 3, gain: 1.1 }],
  ]),
  // ---- Expansion pack: professional variants Tamal asked for -------------
  ...pack('fire', 'flame', [
    ['tornado', 'Fire Tornado', { col: '#ff7a26', col2: '#c20f0f', mode: 1, spd: 1.2 }],
    ['candle', 'Candle Flame', { col: '#ffc46a', col2: '#ff7a26', mode: 3, scl: 0.5, den: 0.4, spd: 0.6 }],
    ['candle-gold', 'Golden Candle', { col: '#ffd98a', col2: '#e09a2a', mode: 3, scl: 0.4, spd: 0.5 }],
    ['jet', 'Flame Jet', { col: '#ff8a2a', col2: '#d92626', mode: 2, gain: 1.2, cx: 0.06, cy: 0.5 }],
    ['jet-blue', 'Blue Gas Jet', { col: '#57b6ff', col2: '#2745e0', mode: 2, cx: 0.06, cy: 0.5, scl: 0.8 }],
    ['jet-left', 'Flame Jet Left', { col: '#ff8a2a', col2: '#d92626', mode: 7, gain: 1.2, cx: 0.94, cy: 0.5 }],
    ['ring', 'Ring of Fire', { col: '#ff9440', col2: '#c23c08', mode: 4 }],
    ['fire-rain', 'Fire Rain', { col: '#ffa03c', col2: '#e64d12', mode: 5, den: 0.8 }],
    ['wildfire', 'Wildfire Line', { col: '#ff6a1a', col2: '#8f0f0f', scl: 3.2, spd: 0.6, gain: 1.05 }],
    ['cinematic', 'Cinematic Slow Flame', { col: '#ff8a3c', col2: '#b33c08', spd: 0.3, scl: 1.25, gain: 1.1 }],
    ['dragon', 'Dragon Breath', { col: '#ffb347', col2: '#e63312', mode: 2, scl: 1.6, gain: 1.4, cx: 0.05, cy: 0.55 }],
    ['phoenix', 'Phoenix Flames', { col: '#ff5fc8', col2: '#7a1fd6', scl: 1.3, spd: 1.2, gain: 1.15 }],
  ]),
  ...pack('explosion', 'blast', [
    ['airburst', 'Air Burst', { col: '#ffd9a0', col2: '#ff8a2a', mode: 5 }],
    ['cartoon', 'Cartoon Boom', { col: '#ffd23c', col2: '#ff4f2e', mode: 6 }],
    ['dustblast', 'Dust Blast', { col: '#c9a06a', col2: '#7a5c34', mode: 7 }],
    ['sparkburst', 'Spark Explosion', { col: '#ffe9a8', col2: '#ff8a2a', mode: 8, den: 0.9 }],
    ['shockblast', 'Shockwave Blast', { col: '#fff6e0', col2: '#ffb84d', mode: 1, scl: 1.3 }],
    ['barrage', 'Barrage Blast', { col: '#ff8a2a', col2: '#c20f0f', mode: 4, spd: 1.6, scl: 0.8 }],
    ['underwater', 'Underwater Blast', { col: '#57c8ff', col2: '#0f4fa0' }],
    ['toxicring', 'Toxic Ring Blast', { col: '#9dff57', col2: '#1f9e2a', mode: 1 }],
    ['mini', 'Mini Pop Blast', { col: '#ffb347', col2: '#e64d12', scl: 0.4, spd: 1.8 }],
    ['solar', 'Solar Blast', { col: '#fff3d6', col2: '#ff9440', gain: 1.5, scl: 1.4, spd: 0.5 }],
  ]),
  ...pack('smoke', 'smoke', [
    ['rolling', 'Rolling Smoke', { col: '#c9ced4', col2: '#878e98', mode: 4 }],
    ['dustcloud', 'Dust Cloud', { col: '#d8b98a', col2: '#a8845a', den: 0.8 }],
    ['ring', 'Smoke Ring', { col: '#dfe6ec', col2: '#aab6c2', mode: 6 }],
    ['puffs', 'Smoke Puffs', { col: '#e2e6ea', col2: '#b4bac2', mode: 2, scl: 0.9, den: 0.7 }],
    ['thick', 'Thick Smoke', { col: '#8a929c', col2: '#565e68', den: 0.95, gain: 1.2 }],
    ['wisps', 'Smoke Wisps', { col: '#eef1f4', col2: '#c9d1d9', mode: 2, scl: 0.3, den: 0.35, gain: 0.7 }],
    ['volcano', 'Volcano Smoke', { col: '#6a645c', col2: '#3a3630', mode: 2, scl: 1.4, den: 0.9 }],
    ['fogfloor', 'Floor Fog Sheet', { col: '#eef2f6', col2: '#c4cdd6', mode: 1, den: 0.95 }],
    ['smokebomb', 'Smoke Bomb', { col: '#b9c2cc', col2: '#7d8794', mode: 4, spd: 1.5 }],
    ['hazewarm', 'Warm Haze', { col: '#e8d8c0', col2: '#bfae8e', gain: 0.6 }],
  ]),
  ...pack('colorsmoke', 'smoke', [
    ['crimson', 'Crimson Smoke', { col: '#ff3f5f', col2: '#8f0f2e', mode: 10 }],
    ['emerald', 'Emerald Smoke', { col: '#3fe07a', col2: '#0f6e3c', mode: 10 }],
    ['amber', 'Amber Smoke', { col: '#ffb52e', col2: '#a86a08', mode: 10 }],
    ['ice', 'Ice Blue Smoke', { col: '#a8e6ff', col2: '#2a6fe0', mode: 10 }],
    ['rose', 'Rose Smoke', { col: '#ff7a9a', col2: '#a11244', mode: 10 }],
    ['lime', 'Lime Smoke', { col: '#c6ff3c', col2: '#4d8f0f', mode: 10 }],
    ['peach', 'Peach Smoke', { col: '#ffc49a', col2: '#e07a4d', mode: 10, gain: 0.85 }],
    ['indigo', 'Indigo Smoke', { col: '#5f6bff', col2: '#1c1f8f', mode: 10 }],
    ['duowarm', 'Warm Duo Smoke', { col: '#ffd23c', col2: '#e63c6e', mode: 15 }],
    ['swirlcyan', 'Cyan Swirl Smoke', { col: '#3fd8ff', col2: '#7a1fd6', mode: 16 }],
  ]),
  ...pack('liquid', 'liquid', [
    ['splash-up', 'Splash Up', { col: '#35c4ff', col2: '#0f3fd0', mode: 3, scl: 1.3 }],
    ['milk-splash', 'Milk Splash', { col: '#f7f2e8', col2: '#d8cdb4', mode: 3 }],
    ['wave', 'Ocean Wave', { col: '#2a9fd8', col2: '#0f4f8f', mode: 5 }],
    ['wave-lava', 'Lava Wave', { col: '#ff6a26', col2: '#8f0f0f', mode: 5, spd: 0.6 }],
    ['pour', 'Pouring Stream', { col: '#57c8ff', col2: '#0f5fb0', mode: 6 }],
    ['pour-honey', 'Honey Pour', { col: '#ffb52e', col2: '#a86a08', mode: 6, spd: 0.5 }],
    ['inkwater', 'Ink in Water', { col: '#3a4a6b', col2: '#0a0f1e', mode: 7 }],
    ['inkpink', 'Pink Ink Cloud', { col: '#ff7ad9', col2: '#7a1f8f', mode: 7 }],
    ['droplets', 'Droplet Blobs', { col: '#a8e6ff', col2: '#3f8fd0', mode: 0, scl: 0.5, den: 0.9, spd: 1.3 }],
    ['choco', 'Chocolate Drips', { col: '#6b3a1f', col2: '#2e1608', mode: 2, spd: 0.6 }],
  ]),
  ...pack('lightning', 'bolt', [
    ['storm-strikes', 'Storm Strikes', { col: '#cfe8ff', col2: '#7ab0ff', mode: 8 }],
    ['plasma-ball', 'Plasma Ball', { col: '#9ae6ff', col2: '#2a4fe6', mode: 7 }],
    ['plasma-ball-violet', 'Violet Plasma Ball', { col: '#d09aff', col2: '#6a1fe0', mode: 7 }],
    ['arc-duo', 'Twin Arc', { col: '#a8ffc9', col2: '#1fa05a', mode: 3, scl: 0.9 }],
    ['bolt-thin', 'Thin Bolt', { col: '#ffffff', col2: '#a8c8ff', scl: 0.55 }],
    ['bolt-mega', 'Mega Bolt', { col: '#eaf4ff', col2: '#5f9ae0', scl: 2.0, gain: 1.3 }],
    ['strike-left', 'Strike Left', { col: '#cfe8ff', col2: '#7ab0ff', cx: 0.18 }],
    ['strike-right', 'Strike Right', { col: '#cfe8ff', col2: '#7ab0ff', cx: 0.82 }],
    ['web-red', 'Red Storm Web', { col: '#ff9a8a', col2: '#e01f1f', mode: 2 }],
    ['ground-blue', 'Blue Ground Strike', { col: '#a8d4ff', col2: '#2a6fe0', mode: 6 }],
  ]),
  ...pack('energy', 'energy', [
    ['runes', 'Runes Circle', { col: '#ffd76a', col2: '#ff8a2a', mode: 6 }],
    ['runes-arcane', 'Arcane Runes', { col: '#b46bff', col2: '#4a12c9', mode: 6 }],
    ['wave', 'Energy Wave', { col: '#3fd8ff', col2: '#1f5fe0', mode: 7 }],
    ['wave-fire', 'Fire Energy Wave', { col: '#ff9440', col2: '#c23c08', mode: 7 }],
    ['aura', 'Golden Aura', { col: '#ffd23c', col2: '#ff8a2a', mode: 5, scl: 1.3 }],
    ['orb-mega', 'Mega Orb', { col: '#6bb8ff', col2: '#1f2fe0', mode: 2, scl: 1.6, gain: 1.3 }],
    ['portal-red', 'Crimson Portal', { col: '#ff5f5f', col2: '#8f0f2e', mode: 1 }],
    ['rings-rapid', 'Rapid Rings', { col: '#57ffd2', col2: '#12a87e', mode: 3, spd: 1.8 }],
    ['beam-red', 'Crimson Beam', { col: '#ff8a7a', col2: '#e01f1f', mode: 4 }],
    ['star-mega', 'Mega Star Burst', { col: '#ffffff', col2: '#ffd23c', mode: 0, scl: 1.8, gain: 1.25 }],
  ]),
  ...pack('particles', 'particles', [
    ['rosedust', 'Rose Dust', { col: '#ff9ad5', col2: '#c22a7a', mode: 0 }],
    ['icedust', 'Ice Dust', { col: '#dff4ff', col2: '#8ab8e8', mode: 1 }],
    ['mint', 'Mint Sparkles', { col: '#8affd1', col2: '#1fa87e', mode: 4 }],
    ['copper', 'Copper Dust', { col: '#ffab7a', col2: '#a85a2a', mode: 2 }],
    ['pearl', 'Pearl Orbs', { col: '#f2e9ff', col2: '#c9a8e8', mode: 3, gain: 1.1 }],
    ['sapphire', 'Sapphire Dust', { col: '#6bb8ff', col2: '#1f3fa0', mode: 0 }],
    ['champagne', 'Champagne Sparkles', { col: '#ffe9a8', col2: '#e0b95c', mode: 4, den: 0.85 }],
    ['lime', 'Lime Motes', { col: '#c6ff6a', col2: '#6aa80f', mode: 2 }],
    ['dreamfall', 'Dream Fall', { col: '#e8d8ff', col2: '#9a7ae0', mode: 1, gain: 0.85 }],
    ['twinkle-soft', 'Soft Twinkle', { col: '#ffffff', col2: '#ffe9f2', mode: 4, gain: 0.7, scl: 1.4 }],
  ]),
  ...pack('embers', 'embers', [
    ['sparkler', 'Sparkler Burst', { col: '#ffe9a8', col2: '#ffb52e', mode: 4 }],
    ['sparkler-pink', 'Pink Sparkler', { col: '#ffb7d1', col2: '#ff7aa8', mode: 4 }],
    ['sparkler-blue', 'Blue Sparkler', { col: '#a8d4ff', col2: '#3f8fd0', mode: 4 }],
    ['firework-blue', 'Blue Fireworks', { col: '#6bb8ff', col2: '#2a6fe0', mode: 2 }],
    ['firework-green', 'Green Fireworks', { col: '#5cff9a', col2: '#0f8f4d', mode: 2 }],
    ['firework-white', 'White Fireworks', { col: '#ffffff', col2: '#d8ecff', mode: 2 }],
    ['sparks-side', 'Side Sparks', { col: '#ffffff', col2: '#ffb52e', mode: 1, dir: 90 }],
    ['ember-fall', 'Ember Fall', { col: '#ff9440', col2: '#b33c08', mode: 3 }],
    ['grinder', 'Grinder Sparks', { col: '#ffd76a', col2: '#ff8a2a', mode: 1, den: 0.95, spd: 2.0 }],
    ['fountain', 'Spark Fountain', { col: '#ffd23c', col2: '#ff8a2a', mode: 0, den: 0.95, spd: 1.8, scl: 0.7 }],
  ]),
  ...pack('weather', 'weather', [
    ['slant-left', 'Rain Slant Left', { col: '#bcd8f2', col2: '#7aa8d8', mode: 0, dir: -25 }],
    ['slant-hard', 'Hard Slant Rain', { col: '#a8c8e8', col2: '#6a94c0', mode: 0, dir: 40, den: 0.85 }],
    ['storm-rain', 'Storm Rain', { col: '#9ab8dd', col2: '#5f7ea8', mode: 2, den: 0.7 }],
    ['rain-calm', 'Calm Rain', { col: '#cfe2f4', col2: '#9ab8d8', mode: 0, den: 0.5, spd: 0.7 }],
    ['snow-drift', 'Snow Drift', { col: '#ffffff', col2: '#d8ecff', mode: 1, dir: 45, den: 0.7 }],
    ['snow-night', 'Night Snow', { col: '#aebfd4', col2: '#6a7e9c', mode: 1, gain: 0.7 }],
    ['hail-light', 'Light Hail', { col: '#dff2ff', col2: '#9ac4e8', mode: 3, den: 0.5 }],
    ['sleet-storm', 'Sleet Storm', { col: '#cfe0ee', col2: '#8aa4bc', mode: 3, den: 0.9, spd: 1.8 }],
    ['rain-sheet', 'Rain Sheet', { col: '#a8c8e8', col2: '#6a94c0', mode: 0, scl: 2.0, den: 0.8 }],
    ['blizzard-night', 'Night Blizzard', { col: '#aebfd4', col2: '#546a86', mode: 1, gain: 0.65, den: 0.85 }],
  ]),
  ...pack('celebration', 'confetti', [
    ['confetti-rain', 'Confetti Rain', { col: '#ffd23f', col2: '#3fd8ff', mode: 0, multi: 1, den: 0.9 }],
    ['confetti-slow', 'Slow Confetti', { col: '#ffc4dd', col2: '#ffd23c', mode: 0, multi: 1, spd: 0.5 }],
    ['streamers-gold', 'Golden Streamers', { col: '#ffd23c', col2: '#e09a2a', mode: 3 }],
    ['balloons-pastel', 'Pastel Balloons', { col: '#ffc4dd', col2: '#a8e6cf', mode: 2, multi: 1 }],
    ['cannon-gold', 'Golden Cannon', { col: '#ffd23c', col2: '#ff8a2a', mode: 1 }],
    ['glitter-rain', 'Glitter Rain', { col: '#ffe9a8', col2: '#ffd76a', mode: 0, scl: 0.4, den: 0.95 }],
  ]),
  ...pack('celebration', 'embers', [
    ['fireworks-show', 'Fireworks Show', { col: '#ffffff', col2: '#ffd23c', mode: 2, multi: 1 }],
    ['fireworks-grand', 'Grand Fireworks', { col: '#ffd23c', col2: '#ff4f6e', mode: 2, scl: 1.5 }],
    ['sparkler-party', 'Party Sparkler', { col: '#ffe9a8', col2: '#ffb52e', mode: 4 }],
    ['sparkler-rainbow', 'Rainbow Sparkler', { col: '#ffffff', col2: '#ffd23c', mode: 4, multi: 1 }],
  ]),
  ...pack('light', 'light', [
    ['muzzle', 'Muzzle Flash', { col: '#ffd9a0', col2: '#ff8a2a', mode: 5 }],
    ['muzzle-blue', 'Blue Muzzle Flash', { col: '#a8d4ff', col2: '#2a6fe0', mode: 5 }],
    ['muzzle-star', 'Star Muzzle Flash', { col: '#fff3d6', col2: '#ffb84d', mode: 5, scl: 1.4 }],
    ['muzzle-mini', 'Mini Muzzle Flash', { col: '#ffd9a0', col2: '#ff9440', mode: 5, scl: 0.6 }],
    ['flare-red', 'Red Flare', { col: '#ff9a8a', col2: '#e03c1f', mode: 1 }],
    ['flare-green', 'Emerald Flare', { col: '#a8ffc9', col2: '#1fa05a', mode: 1 }],
    ['leak-film', 'Film Burn Leak', { col: '#ffb52e', col2: '#e64d12', mode: 0, gain: 1.2 }],
    ['sweep-blue', 'Blue Sweep', { col: '#a8d4ff', col2: '#3f8fd0', mode: 2 }],
    ['rays-center', 'Center God Rays', { col: '#fff2b0', col2: '#ffd76a', mode: 3, cx: 0.5, cy: 0.95 }],
    ['strobe-hard', 'Hard Strobe', { col: '#ffffff', col2: '#ffe9c4', mode: 4, spd: 2.4, gain: 1.1 }],
  ]),
  ...pack('glitch', 'glitchfx', [
    ['soft', 'Soft Glitch', { col: '#ff3f5f', col2: '#2a6fe0', mode: 0, gain: 0.7 }],
    ['hard', 'Hard Glitch', { col: '#ff3f3f', col2: '#3f6fff', mode: 0, gain: 1.5, den: 0.9 }],
    ['matrix', 'Matrix Rain', { col: '#2eff5a', col2: '#0a6e2a', mode: 1, den: 0.95, scl: 0.8 }],
    ['holo-blue', 'Blue Hologram', { col: '#6be8ff', col2: '#1f5fb0', mode: 2 }],
    ['smear-red', 'Red Data Smear', { col: '#ff5f5f', col2: '#8f0f2e', mode: 3 }],
    ['vortex-soft', 'Soft Vortex Glitch', { col: '#3fd8c9', col2: '#0f5c8f', mode: 4, gain: 0.7 }],
    ['static-color', 'Color Static', { col: '#ff8ab8', col2: '#5ff2ff', mode: 5, multi: 1 }],
    ['scan-blue', 'Blue Scanlines', { col: '#a8e6ff', col2: '#2a6fe0', mode: 2, spd: 1.2 }],
    ['blocks-mini', 'Mini Blocks', { col: '#ffd23c', col2: '#3fd8ff', mode: 0, scl: 0.8 }],
    ['tear-soft', 'Gentle Tear', { col: '#b46bff', col2: '#2a6fe0', mode: 0, den: 0.4 }],
  ]),
  ...pack('nature', 'nature', [
    ['birds', 'Bird Flock', { col: '#2e3440', col2: '#11151c', mode: 4 }],
    ['birds-dusk', 'Birds at Dusk', { col: '#3a2e3f', col2: '#1c1424', mode: 4 }],
    ['birds-white', 'White Birds', { col: '#f2f0ea', col2: '#cfc9bc', mode: 4 }],
    ['leaves-gold', 'Golden Leaves', { col: '#e0a52e', col2: '#b06a12', mode: 0 }],
    ['petals-purple', 'Purple Petals', { col: '#b49ae6', col2: '#7a5cc9', mode: 1 }],
    ['pollen-white', 'White Pollen', { col: '#ffffff', col2: '#e8e4d8', mode: 2 }],
    ['feathers-grey', 'Grey Feathers', { col: '#c9ced4', col2: '#8a929c', mode: 3, spd: 0.6 }],
    ['sakura-storm', 'Sakura Storm', { col: '#ffb7d1', col2: '#ff7aa8', mode: 1, den: 0.95, spd: 1.4 }],
    ['maple-storm', 'Maple Storm', { col: '#d94f1e', col2: '#8f2408', mode: 0, den: 0.9 }],
    ['seeds-drift', 'Seed Drift', { col: '#ffffff', col2: '#e8e4d8', mode: 3, dir: -30, gain: 0.8 }],
  ]),
  ...pack('bubbles', 'bubbles', [
    ['bubbles-gold', 'Golden Bubbles', { col: '#ffe9a8', col2: '#e0b95c', mode: 0 }],
    ['fizz-rapid', 'Rapid Fizz', { col: '#e8f6ff', col2: '#9ac8e8', mode: 2, spd: 2.0 }],
    ['soap-mini', 'Mini Soap Bubbles', { col: '#ffd7f2', col2: '#a8e6ff', mode: 3, scl: 0.6 }],
    ['caustics-warm', 'Warm Caustics', { col: '#ffc98a', col2: '#e09a2a', mode: 1 }],
    ['foam-soft', 'Soft Foam', { col: '#ffffff', col2: '#d8e4ec', mode: 2, gain: 0.7 }],
    ['champagne-rose', 'Rose Champagne', { col: '#ffd7e6', col2: '#e09ab5', mode: 0, scl: 0.55, den: 0.85 }],
    ['ocean-deep', 'Deep Ocean Bubbles', { col: '#7ab8e8', col2: '#1f4f8f', mode: 0, scl: 1.6, gain: 0.8 }],
    ['micro-fizz', 'Micro Fizz', { col: '#dff4ff', col2: '#8ab8d8', mode: 2, scl: 0.5, den: 0.95 }],
    ['pearl-soap', 'Pearl Soap Bubbles', { col: '#f2e9ff', col2: '#c9a8e8', mode: 3 }],
    ['lava-lamp-blue', 'Blue Lava Lamp', { col: '#57b6ff', col2: '#2745e0', mode: 4, spd: 0.5 }],
  ]),
  ...pack('shockwave', 'shock', [
    ['square', 'Square Pulse', { col: '#57ffd2', col2: '#12a87e', mode: 6 }],
    ['square-gold', 'Golden Square Wave', { col: '#ffd23c', col2: '#b06a12', mode: 6 }],
    ['distort', 'Distortion Wave', { col: '#cfeeff', col2: '#7ab8e8', mode: 5 }],
    ['distort-soft', 'Soft Distortion', { col: '#ffe9c4', col2: '#ffc98a', mode: 5, gain: 0.7 }],
    ['ring-thin', 'Thin Rings', { col: '#a8e6ff', col2: '#3f8fd0', mode: 2, scl: 0.7 }],
    ['impact-red', 'Red Impact', { col: '#ff8a7a', col2: '#e01f1f', mode: 1 }],
    ['pulse-mega', 'Mega Pulse', { col: '#ffd76a', col2: '#e09a2a', mode: 0, scl: 1.8, gain: 1.3 }],
    ['sonar-green', 'Green Sonar', { col: '#5cff9a', col2: '#0f8f4d', mode: 2 }],
    ['heartbeat-soft', 'Soft Heartbeat', { col: '#ff9ab0', col2: '#c22a4d', mode: 3, gain: 0.7 }],
    ['quake-mega', 'Mega Quake', { col: '#ff9440', col2: '#8f3c08', mode: 3, scl: 1.5, gain: 1.3 }],
  ]),

];

// Deterministic per-variant seeds, so no two variants share a pattern.
VFX.forEach((v, i) => { if (v.seed === undefined) v.seed = 1 + ((i * 37.31) % 97); });

const IDS = new Set(VFX.map((v) => v.id));

/** Whether an effect id belongs to the VFX pack. */
export const isVfxEffect = (id) => IDS.has(id);

/** The same items in EFFECTS shape (category namespaced under vfx-). */
export const VFX_EFFECTS = VFX.map((v) => ({ id: v.id, label: v.label, cat: `vfx-${v.cat}` }));

/** The VFX categories in EFFECT_CATEGORIES shape. */
export const VFX_EFFECT_CATEGORIES = VFX_CATEGORIES.map((c) => ({ id: `vfx-${c.id}`, label: c.label }));

const pct = (key, label, def, extra = {}) => ({ key, label, min: 0, max: 100, step: 1, unit: '%', def, ...extra });
const color = (key, label, def) => ({ key, label, type: 'color', def });

/**
 * Default Position Y for a variant: the family's baked anchor, so a fresh
 * VFX sits exactly where it always did. Most families anchor at their
 * baked cy (or the middle); flames anchor on the frame's bottom edge,
 * liquid splashes and confetti cannons just above it, and a lightning
 * ground strike's flash sits on the ground line.
 */
const posYDef = (v) => {
  if (v.fam === 'flame') return 0;
  if (v.fam === 'liquid' && (v.mode ?? 0) === 3) return 4;
  if (v.fam === 'confetti' && (v.mode ?? 0) === 1) return 3;
  if (v.fam === 'bolt' && (v.mode ?? 0) === 6) return 2;
  return Math.round((v.cy ?? 0.5) * 100);
};

/**
 * Editable parameters of every VFX item: intensity, speed, tint, size and
 * the effect's position on the frame (Position X / Y, in percent; the
 * defaults are the variant's baked center, so nothing moves until the
 * user drags a slider).
 */
export const VFX_PARAMS = Object.fromEntries(VFX.map((v) => [v.id, [
  pct('strength', 'Strength', 70, { zeroOff: true }),
  pct('speed', 'Speed', 50),
  color('color', 'Color', v.col),
  pct('size', 'Size', v.size ?? 50),
  pct('posx', 'Position X', Math.round((v.cx ?? 0.5) * 100)),
  pct('posy', 'Position Y', posYDef(v)),
]]));

const CAT_LABEL = Object.fromEntries(VFX_CATEGORIES.map((c) => [c.id, c.label.toLowerCase()]));
const CAT_KEYS = Object.fromEntries(VFX_CATEGORIES.map((c) => [c.id, c.keys]));

/**
 * Search for the VFX tab: a query matches when every word appears in the
 * item's label, its category's label or keywords, or its family name, so
 * "fire" finds every fire look and "liquid splash" narrows within liquid.
 */
export function matchesVfx(item, q) {
  if (!q) return true;
  const hay = `${item.label} ${CAT_LABEL[item.cat] || ''} ${CAT_KEYS[item.cat] || ''} ${item.fam}`.toLowerCase();
  return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
}
