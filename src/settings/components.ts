// The programs ParleyPort brings along, as the server's build carries them.
// The body of server-go/internal/api/components.go.
import { ref } from "vue";
import type { ComponentRow } from "@glimstone/core";

export interface KitComponent {
  name: string;
  version: string;
  repoUrl: string;
  license: string;
  licenseUrl: string;
}

export const kitComponents = ref<KitComponent[]>([]);

const HINTS: Record<string, string> = { Yggdrasil: "info.yggdrasilHint", age: "info.ageHint" };

/** Loads /api/components. A server that does not answer leaves the card without them. */
export async function loadKitComponents() {
  try {
    const res = await fetch("/api/components");
    if (res.ok) kitComponents.value = (await res.json()) ?? [];
  } catch {
    // The card still shows CastleParcel and GlimStone.
  }
}

export function kitRows(list: KitComponent[], t: (key: string) => string): ComponentRow[] {
  return list.map((c) => {
    const hint = HINTS[c.name];
    return { name: c.name, kind: "tool", version: c.version, repoUrl: c.repoUrl, hint: hint && t(hint) };
  });
}
