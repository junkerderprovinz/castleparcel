// The settings pages in their groups, in the order the column shows them until the visitor drags a tile elsewhere.
// General comes first, then Appearance, as in every app of the house, the Fortress just above Info, and Info last.
export const GROUPS = [
  { id: 'app', pages: ['general', 'look', 'app'] },
  { id: 'services', pages: ['notify', 'signin'] },
  { id: 'connection', pages: ['fortress'] },
  { id: 'system', pages: ['info'] },
] as const;

export type Page = (typeof GROUPS)[number]['pages'][number];

/** The groups as GlimStone's settings helpers read them, with only the ids. */
export const GROUP_IDS = GROUPS.map((g) => ({ items: g.pages.map((id) => ({ id })) }));
