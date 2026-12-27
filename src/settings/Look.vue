<script setup lang="ts">
import { COLOR_NAMES_DE, componentText, DEFAULT_ACCENT, oledRefusal, RAINBOW, settingsNavReordered, type GlyphStyle, type Layout, type Light } from '@glimstone/core';
import '@glimstone/core/flags.css';
import { AccentChoice, Button, Card, ColorPicker, FieldRow, LanguagePicker, RegionPicker, Selector, Toggle, ToneChoice } from '@glimstone/vue';
import { computed, ref } from 'vue';
import { G, glyph } from '@/src/glyphs';
import { language, languages, ownLocale, setLanguage, t } from '@/src/i18n';
import { prefs } from '@/src/prefs';
import { GROUP_IDS } from './groups';

const words = computed(() => componentText(language()));
const lang = computed({ get: language, set: setLanguage });
const spoken = computed(() => languages().map((l) => ({ value: l.code, label: l.name, flag: l.flag })));

type Choice<V> = [V, string, string];
const seg = <V extends string>(list: Choice<V>[]) => list.map(([id, label, g]) => ({ id, label, glyph: glyph(g) }));
const look = <V extends string>(list: Choice<V>[]) => seg(list.map(([id, key, g]) => [id, t('look.' + key), g] as Choice<V>));
const themes = computed(() => look<typeof prefs.theme>([['dark', 'dark', 'IconMoon'], ['light', 'light', 'IconSun'], ['system', 'system', 'IconThemeSystem']]));
const strengths = computed(() => seg([['neutral', words.value.tone.neutral, 'IconToneNeutral'], ['soft', words.value.tone.soft, 'IconToneSoft'], ['strong', words.value.tone.strong, 'IconToneStrong']]));
const shapes = computed(() => look([['round', 'round', 'IconCornerRound'], ['soft', 'soft', 'IconCornerSoft'], ['square', 'square', 'IconCornerSquare']]));
const motions = computed(() => look([['off', 'off', 'IconMotionOff'], ['subtle', 'subtle', 'IconMotionSubtle'], ['wild', 'wild', 'IconMotionWild']]));
const lights = computed(() => look<Light>([['off', 'lightOff', 'IconLightOff'], ['edge', 'lightEdge', 'IconLightEdge'], ['glow', 'lightGlow', 'IconLightGlow']]));
const glyphStyles = computed(() => look<GlyphStyle>([['filled', 'glyphsFilled', 'IconGlyphsFilled'], ['line', 'glyphsLine', 'IconGlyphsLine']]));
const layouts = computed(() => seg<Layout>([['cards', words.value.layout.cards, 'IconLayoutCards'], ['flat', words.value.layout.flat, 'IconLayoutFlat']]));
const labelModes = computed(() => look<typeof prefs.labelsButtons>([['text', 'text', 'IconLabelText'], ['textGlyph', 'textGlyph', 'IconLabelTextGlyph'], ['glyph', 'glyph', 'IconLabelGlyph'], ['reactive', 'reactive', 'IconLabelReactive']]));
const reordered = computed(() => settingsNavReordered(GROUP_IDS, prefs.settingsOrder));

const refused = computed(() => oledRefusal(prefs.theme, { sentence: t('oled.refusal'), dark: t('look.dark'), system: t('look.system'), light: t('look.light') }));

// Turning rotation on draws a fresh offset at once, so the switch does something visible.
const rotate = computed({ get: () => prefs.rotate, set: (on: boolean) => { prefs.rotateSeed = on ? 1 + Math.floor(Math.random() * 7) : 0; prefs.rotate = on; } });
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x.toLowerCase() === b[i]!.toLowerCase());
const seed = () => (prefs.rotate ? prefs.rotateSeed : 0);

// The picker floats beside the palette swatch it belongs to and paints the page live while it is dragged. What it
// shows when it closes is saved, however it was closed.
const pop = ref<{ anchor: HTMLElement; slot: number; hex: string } | null>(null);
let shown = '';
function live(hex: string) {
  if (!pop.value) return;
  shown = hex.toUpperCase();
  pop.value.anchor.style.setProperty('--c', shown);
  document.documentElement.style.setProperty(`--rb-${(pop.value.slot - seed() + 8) % 8}`, shown);
}
function closed() {
  if (pop.value && shown) prefs.palette = prefs.palette.map((hex, i) => (i === pop.value!.slot ? shown : hex));
  shown = '';
  pop.value = null;
}
const open = (e: MouseEvent, slot: number) => (pop.value = { anchor: e.currentTarget as HTMLElement, slot, hex: prefs.palette[slot]! });
const pickerText = computed(() => words.value.colorPicker);
</script>

<template>
  <Card :title="t('look.display')">
    <FieldRow :label="t('look.language')"><LanguagePicker v-model="lang" :languages="spoken" width="hug" list-id="cp-languages" /></FieldRow>
    <FieldRow :label="words.region.label" :hint="words.region.hint"><RegionPicker v-model="prefs.region" :lang="ownLocale()" :text="words.region" width="hug" list-id="cp-regions" /></FieldRow>
    <FieldRow :label="t('look.theme')" :hint="t('look.themeHint')"><Selector v-model="prefs.theme" :items="themes" size="sm" activation="manual" inline button-height /></FieldRow>
    <FieldRow :label="t('look.oled')" :hint="t('look.oledHint')"><Toggle v-model="prefs.oled" :refused="refused" /></FieldRow>
    <FieldRow :label="words.tone.label" :hint="words.tone.hint"><Selector v-model="prefs.toneStrength" :label="words.tone.strength" :items="strengths" size="sm" activation="manual" inline button-height /></FieldRow>
    <FieldRow :label="t('look.corners')" :hint="t('look.cornersHint')"><Selector v-model="prefs.shape" :items="shapes" size="sm" activation="manual" inline button-height /></FieldRow>
    <FieldRow :label="t('look.motion')" :hint="t('look.motionHint')"><Selector v-model="prefs.motion" :items="motions" size="sm" activation="manual" inline button-height /></FieldRow>
    <FieldRow :label="t('look.lighting')" :hint="t('look.lightingHint')"><Selector v-model="prefs.light" :items="lights" size="sm" activation="manual" inline button-height /></FieldRow>
    <FieldRow :label="t('look.glyphStyle')" :hint="t('look.glyphStyleHint')"><Selector v-model="prefs.glyphs" :items="glyphStyles" size="sm" activation="manual" inline button-height /></FieldRow>
    <FieldRow :label="words.layout.label" :hint="words.layout.hint"><Selector v-model="prefs.layout" :items="layouts" size="sm" activation="manual" inline button-height /></FieldRow>
    <FieldRow :label="t('settings.tileOrder')" :hint="t('settings.tileOrderHint')">
      <Button :label="words.settingsNav.resetOrder" label-key="IconUndo" :disabled="!reordered" @click="prefs.settingsOrder = []" />
    </FieldRow>
    <FieldRow :label="t('look.buttons')" :hint="t('look.buttonsHint')"><Selector v-model="prefs.labelsButtons" :items="labelModes" size="sm" activation="manual" inline button-height /></FieldRow>
  </Card>
  <Card :title="t('look.colours')">
    <!-- While the rainbow owns the colours the accent row stays visible but dimmed, since its value still colours what takes no hue. -->
    <FieldRow class="cp-accent" :class="{ dim: prefs.rainbow }" :label="t('look.accent')" :hint="t('look.accentHint')">
      <template #label><span class="cp-dimmable">{{ t('look.accent') }}</span></template>
      <div class="cp-dimmable" :inert="prefs.rainbow"><AccentChoice :label="t('look.accent')" :text="words.accentChoice" :model-value="prefs.accent" @update:model-value="(v) => (prefs.accent = v ?? DEFAULT_ACCENT)" /></div>
    </FieldRow>
    <FieldRow :label="words.tone.label">
      <ToneChoice :label="words.tone.label" :text="words.toneChoice" :model-value="prefs.tone || undefined" @update:model-value="(v) => (prefs.tone = v ?? '')" />
    </FieldRow>
    <FieldRow :label="t('look.rainbow')" :hint="t('look.rainbowHint')"><Toggle v-model="prefs.rainbow" /></FieldRow>
    <!-- The rows under the rainbow only show while it runs: a palette editor under a rainbow that is off offers edits with no effect. -->
    <template v-if="prefs.rainbow">
      <FieldRow :label="t('look.reactiveMode')" :hint="t('look.reactiveHint')"><Toggle v-model="prefs.reactive" /></FieldRow>
      <FieldRow :label="t('look.rotate')" :hint="t('look.rotateHint')"><Toggle v-model="rotate" /></FieldRow>
      <FieldRow :label="t('look.palette')">
        <div class="cp-swatches">
          <button v-for="(hex, i) in prefs.palette" :key="i" type="button" class="cp-swatch" :style="{ '--c': hex }" :data-tip="t('look.paletteN', { n: i + 1 })"
            :aria-label="t('look.paletteN', { n: i + 1 })" @click="open($event, i)"></button>
          <button type="button" class="cp-swatch-reset" :data-tip="t('look.paletteReset')" :aria-label="t('look.paletteReset')" :disabled="same(prefs.palette, RAINBOW)"
            @click="prefs.palette = [...RAINBOW]"><G n="IconResetArrow" /></button>
        </div>
      </FieldRow>
    </template>
  </Card>
  <ColorPicker v-if="pop" :key="pop.slot" :model-value="pop.hex" :anchor="pop.anchor" :names="language() === 'de' ? COLOR_NAMES_DE : false" :text="pickerText" @input="live" @close="closed" />
</template>
