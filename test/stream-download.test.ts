import { afterEach, beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { streamToDownload } from "../lib/e2e/stream-download";

// Firefox stops a service worker 30 seconds after its last event, even while
// it is still answering a fetch with a stream.

type Posted = { data: Record<string, unknown> };

let posted: Posted[];

function stubBrowser(): void {
  posted = [];
  const worker = {
    postMessage(data: Record<string, unknown>) {
      posted.push({ data });
    },
  };
  const registration = Promise.resolve({ active: worker });
  const define = (name: string, value: unknown) =>
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  define("navigator", {
    serviceWorker: { register: () => registration, ready: registration },
  });
  define("document", {
    createElement: () => ({ style: {} }),
    body: { appendChild() {}, removeChild() {} },
  });
  define("requestAnimationFrame", (cb: () => void) => setImmediate(cb));
}

function keepalives(): number {
  return posted.filter((p) => p.data.type === "keepalive").length;
}

function delivered(): ReadableStream<Uint8Array> {
  const msg = posted.find((p) => p.data.stream instanceof ReadableStream);
  assert.ok(msg, "the worker got no stream");
  return msg.data.stream as ReadableStream<Uint8Array>;
}

function source() {
  let controller!: ReadableStreamDefaultController<Uint8Array>;
  const stream = new ReadableStream<Uint8Array>({
    start(c) {
      controller = c;
    },
  });
  return { stream, controller };
}

const settle = () => new Promise((r) => setImmediate(r));

beforeEach(() => {
  stubBrowser();
  mock.timers.enable({ apis: ["setInterval", "setTimeout"] });
});

afterEach(() => {
  mock.timers.reset();
});

test("keeps the worker awake while a download runs", async () => {
  const { stream } = source();
  await streamToDownload(stream, "big.bin");

  mock.timers.tick(10_000);
  mock.timers.tick(10_000);
  mock.timers.tick(10_000);
  mock.timers.tick(10_000);

  assert.equal(keepalives(), 4);
});

test("stops the keep-alive when the download finishes", async () => {
  const { stream, controller } = source();
  await streamToDownload(stream, "big.bin");
  const reader = delivered().getReader();

  controller.enqueue(new Uint8Array([1, 2, 3]));
  controller.close();
  assert.deepEqual((await reader.read()).value, new Uint8Array([1, 2, 3]));
  assert.equal((await reader.read()).done, true);
  await settle();

  mock.timers.tick(30_000);
  assert.equal(keepalives(), 0);
});

test("stops the keep-alive when the download is cancelled", async () => {
  const { stream } = source();
  await streamToDownload(stream, "big.bin");

  await delivered().cancel();
  await settle();

  mock.timers.tick(30_000);
  assert.equal(keepalives(), 0);
});

test("hands the worker every byte of the file", async () => {
  const { stream, controller } = source();
  await streamToDownload(stream, "big.bin", 6);
  const reader = delivered().getReader();

  controller.enqueue(new Uint8Array([1, 2, 3]));
  controller.enqueue(new Uint8Array([4, 5, 6]));
  controller.close();

  const chunks: number[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(...value);
  }
  assert.deepEqual(chunks, [1, 2, 3, 4, 5, 6]);
});
