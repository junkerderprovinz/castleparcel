import { test, before } from "node:test";
import assert from "node:assert/strict";

let words: typeof import("../src/signin/words");
let setLanguage: (code: string) => void;

before(async () => {
  const listen = () => {};
  Object.assign(globalThis, {
    document: { cookie: "fd_lang=en", documentElement: { lang: "", dir: "", dataset: {} }, addEventListener: listen, removeEventListener: listen, createElement: () => ({}), querySelectorAll: () => [], body: {} },
    window: { isSecureContext: true, addEventListener: listen, removeEventListener: listen },
  });
  ({ setLanguage } = await import("../src/i18n"));
  words = await import("../src/signin/words");
});

test("a passkey the device already holds gets a sentence of its own", () => {
  setLanguage("en");
  assert.equal(words.errorWords().passkeyExists, "This device already has a passkey for this app.");
});

test("the password question asks for a short wait after too many tries", () => {
  setLanguage("de");
  assert.equal(words.reauthText().throttled, "Zu viele Versuche. Warte eine Minute und versuch es dann noch mal.");
});

test("turning two-factor off takes a code from the app or a recovery code", () => {
  setLanguage("en");
  assert.equal(words.tileText().twoFactor.offCode, "Code from the app or a recovery code");
});
