import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const dir = new URL("../src/art/", import.meta.url);
const KINDS = ["add", "burned", "deleted", "expired", "full", "inbox", "link", "nokey", "preview", "sent"];
const ROLES = new Set(["accent", "accent-shade", "stone", "stone-shade", "deep", "detail", "cut", "ok", "ok-shade"]);
const PAYOFFS = new Set(["glim-art-pop", "glim-art-turn", "glim-art-draw", "glim-art-burst"]);

const files = readdirSync(dir).filter((f) => f.endsWith(".svg"));
const source = (f: string) => readFileSync(new URL(f, dir), "utf8");

interface Tag {
  name: string;
  attrs: string;
  parent: Tag | undefined;
}

// The opening tags of a picture, each with the element it sits in.
function tags(svg: string): Tag[] {
  const out: Tag[] = [];
  const open: Tag[] = [];
  for (const [, close, name, attrs, self] of svg.matchAll(/<(\/?)([\w:-]+)([^>]*?)(\/?)>/g)) {
    if (close) {
      open.pop();
      continue;
    }
    const tag = { name, attrs, parent: open.at(-1) };
    out.push(tag);
    if (!self) open.push(tag);
  }
  return out;
}

const classes = (t: Tag) => t.attrs.match(/\sclass="([^"]*)"/)?.[1].split(/\s+/) ?? [];
const isPart = (t: Tag | undefined) => !!t && /\sdata-part="/.test(t.attrs);

test("every empty state kind has its picture", () => {
  assert.deepEqual(files.map((f) => f.replace(/^empty-|\.svg$/g, "")).sort(), KINDS);
});

test("a picture is a GlimStone scene in the empty picture's 4:3 box", () => {
  for (const f of files) {
    const [root] = tags(source(f));
    assert.equal(root.name, "svg", f);
    const [, , w, h] = root.attrs.match(/\sviewBox="([^"]+)"/)![1].split(" ").map(Number);
    assert.ok(Math.abs(w / h - 4 / 3) < 0.01, `${f} is ${w} by ${h}`);
    assert.match(root.attrs, /\sclass="glim-art glim-art-scene"/, f);
    assert.match(root.attrs, /\saria-hidden="true"/, f);
  }
});

test("parts stand side by side and carry only their layer", () => {
  for (const f of files) {
    const all = tags(source(f));
    assert.ok(all.some(isPart), `${f} has no parts`);
    for (const t of all.filter(isPart)) {
      for (let up = t.parent; up; up = up.parent) assert.ok(!isPart(up), `${f}: a part inside a part`);
      for (const c of classes(t)) assert.match(c, /^glim-art-l[1-7]$/, f);
    }
  }
});

test("a payoff wraps the inside of a part, and no picture nests another", () => {
  for (const f of files) {
    const all = tags(source(f));
    assert.equal(all.filter((t) => t.name === "svg").length, 1, f);
    for (const t of all.filter((t) => classes(t).some((c) => PAYOFFS.has(c)))) {
      assert.equal(t.name, "g", f);
      assert.ok(isPart(t.parent), `${f}: a payoff outside a part`);
    }
  }
});

test("pictures paint in the palette's roles only", () => {
  for (const f of files) {
    const svg = source(f);
    assert.doesNotMatch(svg, /\s(fill|stroke)="#/, f);
    for (const t of tags(svg)) {
      for (const c of classes(t)) {
        const role = c.match(/^glim-art-(?:fill|stroke)-(.+)$/)?.[1];
        if (role) assert.ok(ROLES.has(role), `${f}: ${c}`);
      }
    }
  }
});

test("ids differ between pictures, so any two can share a page", () => {
  const seen = new Map<string, string>();
  for (const f of files) {
    for (const [, id] of source(f).matchAll(/\sid="([^"]+)"/g)) {
      assert.ok(!seen.has(id), `${id} in ${f} and ${seen.get(id)}`);
      seen.set(id, f);
    }
  }
});

test("an empty state or end page shows its picture and title with no line under them", () => {
  const src = new URL("../src/", import.meta.url);
  const vue = readdirSync(src, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".vue"));
  for (const f of vue) {
    for (const [tag] of readFileSync(new URL(f, src), "utf8").matchAll(/<EmptyState\b[^>]*>/g)) {
      assert.doesNotMatch(tag, /\shint=|:hint=/, `${f}: ${tag.replace(/\s+/g, " ")}`);
    }
  }
});

const engine = readFileSync(new URL("../src/glimstone-art.css", import.meta.url), "utf8");
const LEVELS = [":root", ":root[data-motion='wild']", ":root[data-motion='off']", ":root[data-motion='storm']"];

// The art dials each innermost rule with exactly this selector declares.
function dials(selector: string): string[] {
  const found = new Set<string>();
  for (const [, sel, body] of engine.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (sel.trim() !== selector) continue;
    for (const [, dial] of body.matchAll(/(--motion-art-[a-z-]+)\s*:/g)) found.add(dial);
  }
  return [...found].sort();
}

test("the picture engine loads right after GlimStone's tokens", () => {
  const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
  assert.match(main, /^import "@glimstone\/core\/tokens\.css";\s+import "\.\/glimstone-art\.css";/);
});

test("the picture engine paints every colour role the pictures use", () => {
  const roles = new Set(files.flatMap((f) => [...source(f).matchAll(/glim-art-(?:fill|stroke)-[a-z-]+/g)].map((m) => m[0])));
  assert.ok(roles.size > 0);
  for (const role of roles) assert.match(engine, new RegExp(`\\.${role} \\{`), role);
});

test("the picture engine answers every art dial at every motion level", () => {
  const lively = dials(":root[data-motion='wild']");
  assert.ok(lively.length >= 6);
  for (const level of LEVELS) assert.deepEqual(dials(level), lively, level);
});

test("a picture moves only where the system allows motion", () => {
  const gate = engine.search(/@media \(prefers-reduced-motion: no-preference\) \{\s*\/\*/);
  assert.ok(gate > 0);
  assert.doesNotMatch(engine.slice(0, gate), /animation:/);
});
