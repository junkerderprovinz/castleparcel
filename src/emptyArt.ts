// The empty states' pictures in GlimStone's house style, which stand in the glyph's place in its picture slot.
import { type FunctionalComponent, h } from 'vue';
import add from '@/src/art/empty-add.svg?raw';
import burned from '@/src/art/empty-burned.svg?raw';
import deleted from '@/src/art/empty-deleted.svg?raw';
import expired from '@/src/art/empty-expired.svg?raw';
import full from '@/src/art/empty-full.svg?raw';
import inbox from '@/src/art/empty-inbox.svg?raw';
import link from '@/src/art/empty-link.svg?raw';
import nokey from '@/src/art/empty-nokey.svg?raw';
import preview from '@/src/art/empty-preview.svg?raw';
import sent from '@/src/art/empty-sent.svg?raw';

const ART = { add, burned, deleted, expired, full, inbox, link, nokey, preview, sent };

export type EmptyKind = keyof typeof ART;

const components = new Map<EmptyKind, FunctionalComponent>();
export function emptyArt(kind: EmptyKind): FunctionalComponent {
  if (!components.has(kind)) components.set(kind, () => h('span', { class: 'glim-empty-art cp-empty-art', innerHTML: ART[kind] }));
  return components.get(kind)!;
}
