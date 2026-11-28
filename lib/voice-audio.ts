import type { BrowserAudioInterface } from "sarvam-conv-ai-sdk/browser";

type Callback = Parameters<BrowserAudioInterface["start"]>[0];
export type PreparedAudio = {
  input: AudioContext;
  output: AudioContext;
  stream: MediaStream;
};
// scripts/patch-sarvam-sdk.mjs adds the optional `prepared` argument.
type PatchedAudio = {
  start(callback: Callback, prepared?: PreparedAudio): Promise<void>;
  stop(): Promise<void>;
};

/** Call synchronously from the click/tap handler, before any await: Safari
 * only lets an AudioContext start during the user's gesture, and asking for the
 * microphone up front keeps the permission prompt out of the connect timeout.
 * Throws a NotSupportedError when this browser or webview has no microphone API. */
export function prepareVoiceAudio() {
  const Context: typeof AudioContext | undefined =
    globalThis.AudioContext ??
    (globalThis as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Context || !navigator.mediaDevices?.getUserMedia)
    throw new DOMException("Microphone API unavailable", "NotSupportedError");
  const contexts: AudioContext[] = [];
  try {
    const input = new Context();
    contexts.push(input);
    const output = new Context();
    contexts.push(output);
    for (const context of contexts) void context.resume().catch(() => {});
    const ready: Promise<PreparedAudio> = navigator.mediaDevices
      .getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
      .then((stream) => ({ input, output, stream }));
    return { input, output, ready };
  } catch (error) {
    // Some browsers cap live AudioContexts; never leak the one that did open.
    releaseVoiceAudio({ input: contexts[0], output: contexts[1] });
    throw error;
  }
}

/** Idempotent; safe to call after the SDK already stopped the same resources. */
export function releaseVoiceAudio(
  prepared: Partial<PreparedAudio> | undefined,
) {
  prepared?.stream?.getTracks().forEach((track) => track.stop());
  for (const context of [prepared?.input, prepared?.output])
    if (context && context.state !== "closed")
      void context.close().catch(() => {});
}

export async function startVoiceAudio(
  audio: PatchedAudio,
  callback: Callback,
  isCurrent: () => boolean,
  prepared?: PreparedAudio,
) {
  try {
    await audio.start(callback, prepared);
  } finally {
    // Permission may resolve after the SDK's first stop already closed its context.
    if (!isCurrent()) await audio.stop();
  }
}
