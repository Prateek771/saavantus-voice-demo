"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  ConversationAgent,
  InteractionConfig,
} from "sarvam-conv-ai-sdk/browser";
import type { Industry } from "@/lib/demo";
import { VoiceOrb } from "@/components/voice-orb";
import { MotionToggle } from "@/components/motion-provider";
import {
  prepareVoiceAudio,
  releaseVoiceAudio,
  startVoiceAudio,
  type PreparedAudio,
} from "@/lib/voice-audio";
import "@/app/demo.css";

type Setup = {
  ready: boolean;
  message?: string;
  maxSeconds?: number;
  config?: Pick<
    InteractionConfig,
    "org_id" | "workspace_id" | "app_id" | "version"
  >;
};
type Line = { role: string; content: string };
function voiceError(reason: unknown) {
  switch (reason instanceof Error ? reason.name : "") {
    case "NotAllowedError":
    case "SecurityError":
      return "Microphone permission was denied. Allow it in your browser settings and try again.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "No microphone was found. Connect one and try again.";
    case "NotReadableError":
    case "AbortError":
      return "Your microphone is in use by another app. Close it and try again.";
    case "NotSupportedError":
      return "This browser cannot use the microphone here. Open the page in Chrome, Safari, Edge or Firefox.";
    case "RateLimitError":
      return "The voice demo is busy right now. Please try again in a few minutes.";
    default:
      return "";
  }
}
export function VoiceDemo({ industry }: { industry: Industry }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [setup, setSetup] = useState<Setup>();
  const [consent, setConsent] = useState(false);
  const [language, setLanguage] = useState<"English" | "Hindi">("English");
  const [status, setStatus] = useState("Checking voice setup…");
  const [active, setActive] = useState(false);
  const [muted, setMuted] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [error, setError] = useState("");
  const agent = useRef<ConversationAgent | null>(null);
  const busy = useRef(false);
  const failure = useRef("");
  const audioReady = useRef(false);
  const prepared = useRef<Partial<PreparedAudio> | undefined>(undefined);
  const generation = useRef(0);
  const mounted = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const end = useCallback(async (message = "Conversation ended.") => {
    generation.current++;
    busy.current = false;
    const current = agent.current;
    agent.current = null;
    const media = prepared.current;
    prepared.current = undefined;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    audioReady.current = false;
    if (mounted.current) {
      setActive(false);
      setMuted(false);
      setStatus(failure.current ? "Voice session interrupted." : message);
      if (failure.current) setError(failure.current);
    }
    try {
      await current?.stop();
    } catch {
      /* UI already ended; SDK cleanup is idempotent. */
    }
    releaseVoiceAudio(media);
  }, []);
  useEffect(() => {
    mounted.current = true;
    const controller = new AbortController();
    fetch(`/api/sarvam/status?industry=${industry}`, {
      headers: { "X-Saavantus-Demo": "1" },
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        return response.json() as Promise<Setup>;
      })
      .then((data) => {
        if (!mounted.current) return;
        setSetup(data);
        setStatus(data.ready ? "Ready to talk." : "Voice setup pending.");
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setSetup({
            ready: false,
            message: "Could not check voice setup. Reload to try again.",
          });
          setStatus("Voice unavailable.");
        }
      });
    return () => {
      mounted.current = false;
      controller.abort();
      void end();
    };
  }, [industry, end]);
  useEffect(() => {
    transcript.current?.scrollTo({ top: transcript.current.scrollHeight });
  }, [lines, open]);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const node = dialog.current;
    // iOS Safari <= 15.3 has no HTMLDialogElement API; show it as a fixed panel.
    if (typeof node?.showModal === "function") node.showModal();
    else node?.setAttribute("data-fallback", "");
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);
  function closed() {
    dialog.current?.removeAttribute("data-fallback");
    setOpen(false);
    if (busy.current || agent.current) void end();
  }
  function closeDialog() {
    const node = dialog.current;
    // Without the dialog API no close event fires, so run the handler directly.
    if (typeof node?.close === "function") node.close();
    else closed();
  }
  async function start() {
    if (busy.current || !consent || !setup?.ready || !setup.config) return;
    busy.current = true;
    failure.current = "";
    audioReady.current = false;
    const attempt = ++generation.current;
    setActive(true);
    setError("");
    setLines([]);
    setStatus("Connecting…");
    try {
      // Everything before the first await runs inside the user's tap.
      const pending = prepareVoiceAudio();
      prepared.current = pending;
      const sdkLoad = import("sarvam-conv-ai-sdk/browser");
      sdkLoad.catch(() => {});
      setStatus("Waiting for microphone permission…");
      const media = await pending.ready;
      if (attempt !== generation.current) return releaseVoiceAudio(media);
      prepared.current = media;
      setStatus("Connecting…");
      const sdk = await sdkLoad;
      if (attempt !== generation.current) return;
      const audio = new sdk.BrowserAudioInterface();
      const current = new sdk.ConversationAgent({
        apiKey: "",
        baseUrl: "/api/sarvam/",
        customHeaders: { "X-Saavantus-Demo": "1" },
        config: {
          ...setup.config,
          interaction_type: sdk.InteractionType.CALL,
          user_identifier: `demo-${crypto.randomUUID()}`,
          user_identifier_type: "custom",
          input_sample_rate: 16000,
          output_sample_rate: 16000,
          initial_language_name:
            language as InteractionConfig["initial_language_name"],
        },
        audioInterface: {
          start: async (callback) => {
            try {
              await startVoiceAudio(
                audio,
                callback,
                () => attempt === generation.current && mounted.current,
                media,
              );
            } catch (reason) {
              if (attempt === generation.current) {
                failure.current =
                  voiceError(reason) ||
                  "Microphone audio could not start. Check your browser permissions and audio device.";
                setError(failure.current);
              }
              throw reason;
            }
          },
          stop: () => audio.stop(),
          output: (data, rate) => audio.output(data, rate),
          interrupt: () => audio.interrupt(),
        },
        transcriptCallback: async (message) => {
          if (attempt === generation.current && mounted.current)
            setLines((previous) => [
              ...previous.slice(-99),
              {
                role: message.role === "user" ? "You" : "Agent",
                content: message.content,
              },
            ]);
        },
        stateCallback: (next) => {
          if (attempt === generation.current && mounted.current) {
            if (next === "error") {
              failure.current ||=
                "The voice connection was interrupted. End this session and try again.";
              setError(failure.current);
            }
            setStatus(
              failure.current
                ? "Voice session interrupted."
                : !audioReady.current
                  ? "Connecting audio…"
                  : next === "listening"
                    ? "Listening…"
                    : next === "speaking"
                      ? "Agent speaking…"
                      : next === "connected"
                        ? "Connected."
                        : "Conversation ended.",
            );
          }
        },
        endCallback: async () => {
          if (attempt === generation.current) await end();
        },
      });
      agent.current = current;
      timer.current = setTimeout(
        () => void end("Three-minute demo ended."),
        180000,
      );
      await current.start();
      if (attempt !== generation.current) {
        await current.stop();
        return;
      }
      if (!(await current.waitForConnect(15))) throw new Error("connect");
      if (attempt !== generation.current) {
        await current.stop();
        return;
      }
      audioReady.current = true;
      setStatus("Connected. You can speak now.");
      void current.waitForDisconnect().then(() => {
        if (attempt === generation.current)
          void end("Connection closed. Start a new conversation to try again.");
      });
    } catch (reason) {
      if (attempt !== generation.current) return;
      await end("Could not start voice.");
      setError(
        voiceError(reason) ||
          "The voice session could not connect. Check your internet connection and try again.",
      );
    }
  }
  return (
    <section
      id="voice-demo"
      className="demo-section voice-demo-section container"
      aria-labelledby={`${industry}-voice-heading`}
    >
      <div className="demo-intro">
        <span className="demo-surface-label">Live voice demo</span>
        <span className="local-chip">
          {setup?.ready ? "Sarvam voice · Demo only" : "Awaiting Sarvam setup"}
        </span>
      </div>
      <div className="conversation-panel voice-panel">
        <h2 id={`${industry}-voice-heading`}>
          {industry === "real-estate"
            ? "Tell us what you’re looking for."
            : "Meet your clinic receptionist."}
        </h2>
        <p>
          Speak in English or Hindi. Use fictional details for this
          demonstration. CRM updates and real appointments are not connected.
        </p>
        <button
          type="button"
          className="button primary"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          Open AI voice demo
        </button>
        <dialog
          ref={dialog}
          className="voice-dialog"
          aria-labelledby={`${industry}-voice-dialog-title`}
          data-lenis-prevent
          onClose={closed}
        >
          {open && (
            <>
              <div className="voice-dialog-heading">
                <h2 id={`${industry}-voice-dialog-title`}>
                  {industry === "real-estate"
                    ? "Your property assistant"
                    : "Your clinic receptionist"}
                </h2>
                <button
                  type="button"
                  className="voice-dialog-close"
                  onClick={closeDialog}
                  aria-label="Close voice demo"
                >
                  ×
                </button>
              </div>
              <div className="voice-workspace">
                <div className="voice-setup">
                  <button
                    type="button"
                    className="voice-orb-start"
                    disabled={!setup?.ready || !consent || active}
                    onClick={() => void start()}
                    aria-describedby={`${industry}-orb-help`}
                  >
                    <VoiceOrb
                      activity={
                        muted || !active
                          ? 0
                          : status.startsWith("Agent speaking")
                            ? 1
                            : status.startsWith("Listening")
                              ? 0.45
                              : 0.15
                      }
                    />
                    <span className="voice-orb-microphone" aria-hidden="true">
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <rect x="9" y="3" width="6" height="12" rx="3" />
                        <path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8" />
                      </svg>
                    </span>
                    <span>
                      {active
                        ? muted
                          ? "Microphone muted"
                          : status
                        : "Click to talk"}
                    </span>
                  </button>
                  <p className="voice-orb-help" id={`${industry}-orb-help`}>
                    {active
                      ? "Follow the conversation in the live transcript."
                      : "Choose your language and agree below, then click the orb to start."}
                  </p>
                  <div className="voice-controls">
                    <button
                      className="button secondary"
                      disabled={!active}
                      onClick={() => void end()}
                    >
                      End conversation
                    </button>
                    <button
                      className="button secondary"
                      disabled={!active || !agent.current}
                      aria-pressed={muted}
                      onClick={() => {
                        const current = agent.current;
                        if (!current) return;
                        if (current.isMuted()) current.unmute();
                        else current.mute();
                        setMuted(current.isMuted());
                      }}
                    >
                      {muted ? "Unmute" : "Mute"}
                    </button>
                  </div>
                </div>
                <div className="voice-session">
                  <div className="voice-session-heading">
                    <span>Live transcript</span>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <rect x="9" y="3" width="6" height="12" rx="3" />
                      <path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8" />
                    </svg>
                  </div>
                  <p className="voice-session-status" role="status">
                    {muted ? "Microphone muted." : status}
                  </p>
                  {error && <p role="alert">{error}</p>}
                  <div
                    className="voice-transcript"
                    ref={transcript}
                    role="log"
                    aria-live="polite"
                    aria-label="Live voice transcript"
                  >
                    {lines.length ? (
                      lines.map((line, index) => (
                        <p key={index}>
                          <strong>{line.role}:</strong> {line.content}
                        </p>
                      ))
                    ) : (
                      <p>Your conversation transcript will appear here.</p>
                    )}
                  </div>
                </div>
              </div>
              <div className="voice-dialog-settings">
                <label className="voice-language">
                  Starting language{" "}
                  <select
                    value={language}
                    disabled={active}
                    onChange={(event) =>
                      setLanguage(event.target.value as "English" | "Hindi")
                    }
                  >
                    <option>English</option>
                    <option>Hindi</option>
                  </select>
                </label>
                <p className="voice-disclosure">
                  When you start, your microphone audio is sent to Sarvam for AI
                  processing. Sarvam may retain recordings and transcripts under
                  your workspace settings. This page keeps the displayed
                  transcript in memory only.
                </p>
                <label className="voice-consent">
                  <input
                    type="checkbox"
                    checked={consent}
                    disabled={active}
                    onChange={(event) => setConsent(event.target.checked)}
                  />{" "}
                  I understand and want to start a voice demo using fictional
                  information.
                </label>
                {!setup?.ready && setup?.message && (
                  <p role="status">{setup.message}</p>
                )}
              </div>
              <div className="voice-dialog-footer">
                <p className="voice-disclosure">
                  Up to three minutes. Use fictional details. No booking or CRM
                  save occurs.
                </p>
                <MotionToggle />
              </div>
            </>
          )}
        </dialog>
        <p className="voice-disclosure voice-session-limit">
          Up to three minutes per demo. No booking, CRM save or human transfer
          occurs. Healthcare demo: appointment administration only.
        </p>
      </div>
    </section>
  );
}
