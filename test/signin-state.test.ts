import { test } from "node:test";
import assert from "node:assert/strict";
import { account, settingsLocked, uploadsClosed } from "../src/signin/state";

function as(open: boolean, signedIn: boolean, check: () => void) {
  Object.assign(account, { open, signedIn });
  try {
    check();
  } finally {
    Object.assign(account, { open: true, signedIn: false });
  }
}

test("an open castle sends as before, with the upload password where one is set", () => {
  as(true, false, () => {
    assert.equal(uploadsClosed(false, ""), false);
    assert.equal(uploadsClosed(true, ""), true);
    assert.equal(uploadsClosed(true, "guest secret"), false);
  });
});

test("once the owner has a password, only guests with the upload password send", () => {
  as(false, false, () => {
    assert.equal(uploadsClosed(false, ""), true);
    assert.equal(uploadsClosed(true, ""), true);
    assert.equal(uploadsClosed(true, "guest secret"), false);
  });
});

test("the signed-in owner always sends", () => {
  as(false, true, () => {
    assert.equal(uploadsClosed(false, ""), false);
    assert.equal(uploadsClosed(true, ""), false);
  });
});

test("with the public switch on, strangers send without an account or the upload password", () => {
  as(false, false, () => {
    assert.equal(uploadsClosed(false, "", true), false);
    assert.equal(uploadsClosed(true, "", true), false);
  });
});

test("strangers who may send see no settings, the owner and an open castle do", () => {
  as(false, false, () => {
    assert.equal(settingsLocked(true), true);
    assert.equal(settingsLocked(false), false);
  });
  as(false, true, () => assert.equal(settingsLocked(true), false));
  as(true, false, () => assert.equal(settingsLocked(true), false));
});
