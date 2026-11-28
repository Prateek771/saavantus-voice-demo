import test from "node:test";
import assert from "node:assert/strict";
import { BrowserAudioInterface } from "../node_modules/sarvam-conv-ai-sdk/dist/interfaces/browser.js";
import { prepareVoiceAudio, releaseVoiceAudio, startVoiceAudio } from "../lib/voice-audio.ts";

test("closing while microphone permission is pending releases a late stream even when SDK startup throws", async (t) => {
  const original = globalThis.AudioContext;
  t.after(() => {
    if (original) globalThis.AudioContext = original;
    else delete globalThis.AudioContext;
  });
  globalThis.AudioContext = class {
    createGain() {
      return { gain: { value: 0 }, connect() {}, disconnect() {} };
    }
    createMediaStreamSource() {
      return { disconnect() {} };
    }
    async close() {}
  };
  let release;
  let requested;
  const permission = new Promise((resolve) => {
    release = resolve;
  });
  const micRequested = new Promise((resolve) => {
    requested = resolve;
  });
  const audio = new BrowserAudioInterface();
  t.after(() => audio.stop());
  audio.armUnlockListeners = () => {};
  audio.tryResumeContext = async () => {};
  audio.setupInputWorklet = async () => {};
  audio.getMicStreamWithFallback = () => {
    requested();
    return permission;
  };
  let current = true;
  let trackStops = 0;
  const starting = startVoiceAudio(
    audio,
    () => {},
    () => current,
  ).catch((error) => error);
  await micRequested;
  current = false;
  await audio.stop();
  release({
    getTracks: () => [
      {
        stop() {
          trackStops++;
        },
      },
    ],
  });
  await starting;
  assert.equal(
    trackStops,
    1,
    "late microphone stream must be stopped without another user action",
  );
  assert.equal(audio.mediaStream, undefined);
});

test("a successful current session keeps its audio until explicitly stopped", async () => {
  let recording = false;
  const audio = {
    start: async () => {
      recording = true;
    },
    stop: async () => {
      recording = false;
    },
  };
  await startVoiceAudio(
    audio,
    () => {},
    () => true,
  );
  assert.equal(recording, true);
  await audio.stop();
  assert.equal(recording, false);
});

test("patched SDK starts on contexts and stream created during the tap and releases them on stop", async () => {
  const closed = [];
  const context = (name) => ({
    name, state: "suspended", sampleRate: 48000, destination: {},
    async resume() { this.state = "running"; },
    async close() { closed.push(name); this.state = "closed"; },
    createGain: () => ({ gain: { value: 0 }, connect() {}, disconnect() {} }),
    createMediaStreamSource: () => ({ disconnect() {} }),
  });
  let trackStops = 0;
  const prepared = {
    input: context("input"),
    output: context("output"),
    stream: { getTracks: () => [{ stop: () => trackStops++ }] },
  };
  const audio = new BrowserAudioInterface();
  audio.armUnlockListeners = () => {};
  audio.setupInputWorklet = async () => {};
  audio.getMicStreamWithFallback = () => assert.fail("must not ask for the microphone again");
  await startVoiceAudio(audio, () => {}, () => true, prepared);
  assert.equal(audio.audioContext, prepared.input);
  assert.equal(audio.playbackContext, prepared.output);
  assert.equal(audio.mediaStream, prepared.stream);
  await audio.stop();
  releaseVoiceAudio(prepared); // page cleanup after the SDK's own stop is a no-op
  assert.deepEqual(closed, ["input", "output"]);
  assert.equal(trackStops, 2, "track.stop is idempotent in browsers; both cleanups may call it");
});

test("a failing second AudioContext closes the first before rethrowing", (t) => {
  const original = globalThis.AudioContext;
  const devices = Object.getOwnPropertyDescriptor(globalThis.navigator, "mediaDevices");
  t.after(() => {
    globalThis.AudioContext = original;
    if (devices) Object.defineProperty(globalThis.navigator, "mediaDevices", devices);
    else delete globalThis.navigator.mediaDevices;
  });
  let created = 0;
  let closes = 0;
  globalThis.AudioContext = class {
    state = "suspended";
    constructor() {
      if (++created > 1) throw new DOMException("Too many contexts", "NotSupportedError");
    }
    async resume() {}
    async close() { closes++; this.state = "closed"; }
  };
  Object.defineProperty(globalThis.navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia: () => assert.fail("microphone must not be requested") },
  });
  assert.throws(() => prepareVoiceAudio(), { name: "NotSupportedError" });
  assert.equal(closes, 1, "the first context must be closed");
});
