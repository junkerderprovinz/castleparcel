import { test, before } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import { kitComponents } from "../src/settings/components";
import { loadComponent } from "./vue-sfc";

const opened: unknown[] = [];
let Info: Component;

before(async () => {
  const listen = () => {};
  Object.assign(globalThis, {
    document: { cookie: "fd_lang=en", documentElement: { lang: "", dir: "", dataset: {} }, addEventListener: listen, removeEventListener: listen, createElement: () => ({}), querySelectorAll: () => [], body: {} },
    window: { open: (...args: unknown[]) => opened.push(args[0]), addEventListener: listen, removeEventListener: listen, matchMedia: () => ({ matches: false, addEventListener: listen, removeEventListener: listen }) },
    location: { pathname: "/settings/info", hash: "" },
    addEventListener: listen,
  });
  Info = await loadComponent("src/settings/Info.vue", { "@/src/settings/components": "src/settings/components.ts" });
});

const render = () => renderToString(createSSRApp({ render: () => h(Info) }));

test("showing the Info tab opens no other window", async () => {
  const html = await render();
  assert.match(html, /CastleParcel/);
  assert.deepEqual(opened, []);
});

test("the Help card offers GitHub and Discord and no mail", async () => {
  const html = await render();
  assert.match(html, /open an issue on GitHub, or come say hi on Discord\./);
  assert.match(html, /aria-label="GitHub"/);
  assert.match(html, /aria-label="Discord"[^>]*>[\s\S]*?glim-discord-mark/);
  assert.doesNotMatch(html, /aria-label="Email"/);
});

test("the GlimStone version opens its newest release", async () => {
  const html = await render();
  assert.match(html, /href="https:\/\/github\.com\/junkerderprovinz\/glimstone\/releases\/latest"/);
});

test("the tile holds Version, Components, Help and About, in that order", async () => {
  const html = await render();
  const cards = [...html.matchAll(/data-glim="(Info\w+Card)"/g)].map((m) => m[1]);
  assert.deepEqual(cards, ["InfoVersionCard", "InfoComponentsCard", "InfoHelpCard", "InfoAboutCard"]);
});

test("the Version card shows CastleParcel alone, its number opening the newest release", async () => {
  const html = await render();
  const version = html.slice(html.indexOf('data-glim="InfoVersionCard"'), html.indexOf('data-glim="InfoComponentsCard"'));
  assert.match(version, /CastleParcel/);
  assert.doesNotMatch(version, /GlimStone/);
  assert.match(version, /href="https:\/\/github\.com\/junkerderprovinz\/castleparcel\/releases\/latest"/);
  assert.match(version, /What&#39;s new/);
  assert.match(version, /Check for updates/);
  assert.doesNotMatch(version, /How to update/);
});

test("the Components card lists GlimStone and offers no switch or button", async () => {
  const html = await render();
  const components = html.slice(html.indexOf('data-glim="InfoComponentsCard"'), html.indexOf('data-glim="InfoHelpCard"'));
  assert.match(components, /GlimStone/);
  assert.doesNotMatch(components, /<button|role="switch"/);
});

test("the Components card lists the Yggdrasil and age the server carries, with what each does behind the (i)", async () => {
  kitComponents.value = [
    { name: "Yggdrasil", version: "v0.5.15", repoUrl: "https://github.com/yggdrasil-network/yggdrasil-go", license: "LGPL-3.0 with a linking exception", licenseUrl: "https://github.com/junkerderprovinz/parleyport/blob/main/kit/ygg/LICENSE.yggdrasil-go" },
    { name: "age", version: "v1.4.0", repoUrl: "https://github.com/FiloSottile/age", license: "BSD-3-Clause", licenseUrl: "https://github.com/FiloSottile/age/blob/main/LICENSE" },
  ];
  try {
    const html = await render();
    const components = html.slice(html.indexOf('data-glim="InfoComponentsCard"'), html.indexOf('data-glim="InfoHelpCard"'));
    assert.match(components, /href="https:\/\/github\.com\/yggdrasil-network\/yggdrasil-go\/releases\/latest"[^>]*>0\.5\.15</);
    assert.match(components, /href="https:\/\/github\.com\/FiloSottile\/age\/releases\/latest"[^>]*>1\.4\.0</);
    assert.match(components, /Used when devices connect directly through your own relay\./);
    assert.match(components, /Seals calls for the device they are meant for, with post-quantum keys\./);
  } finally {
    kitComponents.value = [];
  }
});

test("the About card is called About alone", async () => {
  const html = await render();
  const about = html.slice(html.indexOf('data-glim="InfoAboutCard"'));
  assert.doesNotMatch(about.slice(0, 600), /About CastleParcel/);
});

test("before the first check the Version card says it has not looked yet", async () => {
  const html = await render();
  const version = html.slice(html.indexOf('data-glim="InfoVersionCard"'), html.indexOf('data-glim="InfoComponentsCard"'));
  assert.match(version, /Not checked yet/);
  assert.doesNotMatch(version, /Up to date/);
});
