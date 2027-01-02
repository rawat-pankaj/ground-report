"use client";

import { useEffect, useState } from "react";

// Admin → Suggested: visitors' video suggestions with a preview and checks
// (Option C, 2027-01-02). Old channel suggestions only appear under Reviewed.

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

function Badge({ kind = "muted", children }) {
  // Long labels may wrap on narrow screens instead of running off the card.
  return <span className={`row-badge badge-${kind}`} style={{ whiteSpace: "normal" }}>{children}</span>;
}

function SuggestionCard({ n, onStatus }) {
  const c = n.check || {};
  const p = c.preview;
  const published = c.onSite === "published";

  return (
    <div className="panel">
      {/* Thumbnail above the text on phones, beside it from 640px. */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start">
        {p?.thumbnailUrl ? (
          // Plain <img>, not next/image: admin thumbnails don't use the image optimiser.
          <img
            src={p.thumbnailUrl}
            alt=""
            width={160}
            height={90}
            style={{ width: 160, height: 90, objectFit: "cover", flexShrink: 0, background: "var(--rule)" }}
          />
        ) : (
          <div
            aria-hidden="true"
            style={{ width: 160, height: 90, flexShrink: 0, background: "var(--rule)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink-soft)", fontSize: 12 }}
          >
            No preview
          </div>
        )}

        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="flex gap-1.5 flex-wrap mb-1.5">
            {!c.videoId && <Badge kind="warn">Not a video link</Badge>}
            {c.unavailable && <Badge kind="warn">Video unavailable (deleted or private)</Badge>}
            {published && <Badge kind="warn">Already published on PeopleLens</Badge>}
            {c.onSite === "hidden" && <Badge kind="warn">On PeopleLens but hidden</Badge>}
            {c.videoId && !c.onSite && !c.unavailable && p && <Badge kind="ok">Not added yet</Badge>}
            {p && (c.channelOnSite ? (
              <Badge kind="ok">
                Channel already on PeopleLens · {c.channelOnSite.videos} video{c.channelOnSite.videos === 1 ? "" : "s"}
              </Badge>
            ) : (
              <Badge kind="accent">New channel</Badge>
            ))}
          </div>

          <p className="story-headline text-[14px]" style={{ color: "var(--ink)", lineHeight: 1.4 }}>
            {p?.title || <span className="break-all">{n.input}</span>}
          </p>
          {p && (
            <p className="story-meta mt-0.5">
              {p.channelTitle}
              {p.publishedAt ? ` · on YouTube ${formatDate(p.publishedAt)}` : ""}
              {p.duration ? ` · ${p.duration}` : ""}
            </p>
          )}
          {n.reasonText && (
            <p className="text-[13px] mt-2" style={{ color: "var(--ink-soft)", borderLeft: "2px solid var(--rule)", paddingLeft: 8, whiteSpace: "pre-wrap" }}>
              {n.reasonText}
            </p>
          )}
          <p className="story-meta mt-2">
            Suggested {formatDate(n.submittedAt)}
            {n.submitterContact ? (
              <span style={{ textTransform: "none" }}> · {n.submitterContact}</span>
            ) : null}
          </p>

          <div className="flex gap-2 mt-3 flex-wrap">
            {published ? (
              <>
                <a className="btn text-[12px] py-1.5" href={`/video/${c.videoId}`} target="_blank" rel="noopener">
                  Open its page
                </a>
                <button className="btn text-[12px] py-1.5" onClick={() => onStatus(n, "approved")}>
                  Mark approved
                </button>
              </>
            ) : (
              // Nothing to add when YouTube no longer has the video.
              c.videoId && !c.unavailable && (
                <a
                  className="btn text-[12px] py-1.5"
                  href={`/admin/add-video?video=${encodeURIComponent(c.videoId)}&nomination=${encodeURIComponent(n.id)}`}
                >
                  Review &amp; pick
                </a>
              )
            )}
            {c.videoId && (
              <a className="link-btn text-[12px] self-center" href={`https://www.youtube.com/watch?v=${c.videoId}`} target="_blank" rel="noopener noreferrer">
                Watch on YouTube ↗
              </a>
            )}
            <button className="btn btn-danger-outline text-[12px] py-1.5" onClick={() => onStatus(n, "rejected")}>
              Reject
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NominationsPage() {
  const [nominations, setNominations] = useState(null);
  const [previewError, setPreviewError] = useState("");
  const [loadError, setLoadError] = useState("");

  async function load() {
    try {
      const res = await fetch("/api/admin/nominations");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load suggestions");
      setNominations(data.nominations);
      setPreviewError(data.previewError || "");
    } catch (err) {
      setLoadError(err.message || "Could not load suggestions");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function setStatus(nomination, status) {
    const res = await fetch(`/api/admin/nominations/${nomination.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      alert("Could not update — try again.");
      return;
    }
    const data = await res.json();
    setNominations((prev) => prev.map((n) => (n.id === nomination.id ? data.nomination : n)));
  }

  if (loadError) return <p className="text-sm" style={{ color: "var(--signal)" }}>{loadError}</p>;
  if (!nominations) return <p className="story-meta">Loading…</p>;

  const pending = nominations.filter((n) => n.status === "pending");
  const reviewed = nominations.filter((n) => n.status !== "pending");

  return (
    <div>
      <p className="eyebrow mb-1">Review queue</p>
      <h1 style={{ fontSize: "18px", fontWeight: 700, color: "var(--ink)", fontFamily: "'Archivo Narrow', sans-serif", textTransform: "uppercase", letterSpacing: "0.02em", marginBottom: "16px" }}>
        Suggested Videos ({pending.length} pending)
      </h1>

      {previewError && (
        <p className="text-[13px] mb-3" style={{ color: "var(--ink-soft)" }}>
          Previews unavailable: {previewError} The suggestions below still work.
        </p>
      )}

      <div className="flex flex-col gap-3 mb-8">
        {pending.map((n) => (
          <SuggestionCard key={n.id} n={n} onStatus={setStatus} />
        ))}
        {pending.length === 0 && <p className="story-meta">No pending suggestions.</p>}
      </div>

      {reviewed.length > 0 && (
        <>
          <p className="eyebrow mb-2">Reviewed</p>
          <div className="flex flex-col gap-2">
            {reviewed.map((n) => (
              <div key={n.id} className="text-[12px] flex justify-between gap-3" style={{ color: "var(--ink-soft)" }}>
                <span className="break-all">
                  <span className="story-meta mr-2">{n.type}</span>
                  {n.input}
                </span>
                <span style={{ whiteSpace: "nowrap" }}>
                  {n.status}
                  {n.reviewedAt ? ` · ${formatDate(n.reviewedAt)}` : ""}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
