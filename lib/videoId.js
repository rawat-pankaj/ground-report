// YouTube video ids from links. Pure (no network, no secrets), so the public
// Suggest form, the suggestion API and lib/youtube.js all use the same rules.

const ID = /^[\w-]{11}$/;

// Accepts a bare 11-character id or a YouTube video link: youtube.com/watch?v=,
// youtu.be/<id>, /shorts/<id>, /live/<id>, /embed/<id> (with or without www.
// or m.). Returns the id, or null for anything else (channel links, other
// sites, free text). Whatever it returns goes straight into YouTube requests
// and database lookups, so it must always look like a real id.
export function parseVideoId(raw) {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (ID.test(trimmed)) return trimmed;
  const valid = (id) => (ID.test(id || "") ? id : null);
  let url;
  try {
    // Accept links pasted without https:// ("youtu.be/abc…").
    url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(www\.|m\.|music\.)/, "");
  if (host === "youtu.be") return valid(url.pathname.split("/")[1]);
  if (host !== "youtube.com" && host !== "youtube-nocookie.com") return null;
  if (url.pathname === "/watch") return valid(url.searchParams.get("v"));
  const match = url.pathname.match(/^\/(shorts|live|embed)\/([\w-]{11})(\/|$)/);
  return match ? match[2] : null;
}

// The one link stored for a suggestion, whatever form the visitor pasted.
export function videoUrl(id) {
  return `https://www.youtube.com/watch?v=${id}`;
}
