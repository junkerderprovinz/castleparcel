// Marks CastleParcel needs that GlimStone's assortment lacks, drawn filled on its 14 unit grid, with Lucide's
// qr-code and folder-down as the line drawings.
export const GAP_GLYPHS: Record<string, { viewBox: string; svg: string; line: string }> = {
  IconQrCode: {
    viewBox: '0 0 14 14',
    svg: '<path fill-rule="evenodd" clip-rule="evenodd" d="M1.5 0h3A1.5 1.5 0 0 1 6 1.5v3A1.5 1.5 0 0 1 4.5 6h-3A1.5 1.5 0 0 1 0 4.5v-3A1.5 1.5 0 0 1 1.5 0Zm.25 1.75v2.5h2.5v-2.5Zm7.75-1.75h3A1.5 1.5 0 0 1 14 1.5v3A1.5 1.5 0 0 1 12.5 6h-3A1.5 1.5 0 0 1 8 4.5v-3A1.5 1.5 0 0 1 9.5 0Zm.25 1.75v2.5h2.5v-2.5ZM1.5 8h3A1.5 1.5 0 0 1 6 9.5v3A1.5 1.5 0 0 1 4.5 14h-3A1.5 1.5 0 0 1 0 12.5v-3A1.5 1.5 0 0 1 1.5 8Zm.25 1.75v2.5h2.5v-2.5Z"/><rect x="8" y="8" width="2.5" height="2.5" rx=".6"/><rect x="11.5" y="8" width="2.5" height="2.5" rx=".6"/><rect x="8" y="11.5" width="2.5" height="2.5" rx=".6"/><rect x="11.5" y="11.5" width="2.5" height="2.5" rx=".6"/>',
    line: '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>',
  },
  IconFolderSave: {
    viewBox: '0 0 14 14',
    svg: '<path d="M1.5 1h3.6a1.5 1.5 0 0 1 1.2.6l.9 1.2h5.3A1.5 1.5 0 0 1 14 4.3v7.2a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 0 11.5v-9A1.5 1.5 0 0 1 1.5 1Zm4.7 4.2v2.6H4.6a.4.4 0 0 0-.28.68l2.4 2.4a.4.4 0 0 0 .56 0l2.4-2.4a.4.4 0 0 0-.28-.68H7.8V5.2a.8.8 0 0 0-1.6 0Z"/>',
    line: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/><path d="M12 10v6"/><path d="m15 13-3 3-3-3"/>',
  },
};
