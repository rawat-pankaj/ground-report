"use client";

import { useState } from "react";
import { parseVideoId } from "../../lib/videoId";

// Same limits as app/api/nominations/route.js, so nothing is cut off unseen.
const MAX_INPUT_LENGTH = 500;
const MAX_REASON_LENGTH = 1000;
const MAX_CONTACT_LENGTH = 200;

const GENERIC_ERROR = "Something went wrong — try again.";
const NOT_A_VIDEO = "Please paste a link to a YouTube video (for example youtube.com/watch?v=… or youtu.be/…).";

const backLinkStyle = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: "12px",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  color: "var(--ink-soft)",
  display: "inline-block",
  marginBottom: "14px",
};

// Visitors suggest single videos only (channel suggestions removed 2027-01-02).
export default function SuggestPage() {
  const [input, setInput] = useState("");
  const [reasonText, setReasonText] = useState("");
  const [submitterContact, setSubmitterContact] = useState("");
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");
  // Set when the video is already published: { path, title }.
  const [existing, setExisting] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage("");
    setExisting(null);
    // Same check as the server, so a channel link or other text is caught
    // before anything is sent.
    if (!parseVideoId(input)) {
      setErrorMessage(NOT_A_VIDEO);
      setStatus("error");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/nominations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, reasonText, submitterContact }),
      });
      if (res.ok) {
        setStatus("sent");
        setInput("");
        setReasonText("");
        setSubmitterContact("");
        return;
      }
      // The server explains some failures (not a video link, already on the
      // site, too many suggestions from one connection); show its words.
      const data = await res.json().catch(() => null);
      if (res.status === 409 && typeof data?.existing?.path === "string" && data.existing.path.startsWith("/video/")) {
        setExisting({ path: data.existing.path, title: typeof data.existing.title === "string" ? data.existing.title : "" });
        setStatus("idle");
        return;
      }
      setErrorMessage(typeof data?.error === "string" ? data.error : GENERIC_ERROR);
      setStatus("error");
    } catch {
      // No response at all: offline or a dropped connection.
      setErrorMessage("Couldn't reach PeopleLens. Check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="max-w-xl">
        <a href="/" style={backLinkStyle}>
          ← Back to stories
        </a>
        <div className="panel">
          <h2 style={{ fontSize: "18px", fontWeight: 700, color: "var(--ink)", fontFamily: "'Archivo Narrow', sans-serif", textTransform: "uppercase", letterSpacing: "0.02em", marginBottom: "8px" }}>
            Suggestion received.
          </h2>
          <p className="text-sm mb-4" style={{ color: "var(--ink-soft)" }}>
            A human will watch it before it's added to the feed.
          </p>
          <button type="button" className="btn text-[12px] py-1.5" onClick={() => setStatus("idle")}>
            Suggest another video
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl">
      <a href="/" style={backLinkStyle}>
        ← Back to stories
      </a>
      <h1 style={{ fontSize: "22px", fontWeight: 700, color: "var(--ink)", fontFamily: "'Archivo Narrow', sans-serif", textTransform: "uppercase", letterSpacing: "0.02em", marginBottom: "8px" }}>
        Suggest a video
      </h1>
      <p className="text-sm mb-6" style={{ color: "var(--ink-soft)" }}>
        Seen a ground report on YouTube that more people should watch? Send us the link and we'll review it by hand.
      </p>

      <form onSubmit={handleSubmit} className="panel flex flex-col gap-4" noValidate>
        <div>
          <label className="field-label" htmlFor="suggest-input">Video link</label>
          <input
            id="suggest-input"
            className="input"
            required
            type="url"
            inputMode="url"
            maxLength={MAX_INPUT_LENGTH}
            placeholder="https://youtube.com/watch?v=..."
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (status === "error") setStatus("idle");
              setExisting(null);
            }}
            aria-describedby="suggest-feedback"
          />
        </div>
        <div>
          <label className="field-label" htmlFor="suggest-reason">What does this report cover?</label>
          <textarea
            id="suggest-reason"
            className="input"
            rows={3}
            maxLength={MAX_REASON_LENGTH}
            placeholder="Where it was filmed, who it's about, why it matters"
            value={reasonText}
            onChange={(e) => setReasonText(e.target.value)}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="suggest-contact">Your contact (optional)</label>
          <input
            id="suggest-contact"
            className="input"
            // Email keyboard on phones, but no email validation: the field has
            // always accepted any contact (a phone number, a handle).
            type="text"
            inputMode="email"
            autoComplete="email"
            maxLength={MAX_CONTACT_LENGTH}
            placeholder="Email, in case we have questions"
            value={submitterContact}
            onChange={(e) => setSubmitterContact(e.target.value)}
          />
        </div>
        <button className="btn btn-primary w-fit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Submit suggestion"}
        </button>
        <div id="suggest-feedback" aria-live="polite">
          {status === "error" && (
            <p className="text-sm" role="alert" style={{ color: "var(--signal)" }}>
              {errorMessage || GENERIC_ERROR}
            </p>
          )}
          {existing && (
            <p className="text-sm" style={{ color: "var(--ink)" }}>
              Good pick — this video is already on PeopleLens:{" "}
              <a href={existing.path} style={{ color: "var(--signal)", textDecoration: "underline" }}>
                {existing.title || "see its page"}
              </a>
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
