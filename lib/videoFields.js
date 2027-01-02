// Clean-up for the admin's free-text video fields, shared by adding videos
// (app/api/admin/videos) and editing one (app/api/admin/videos/[id]).

// "hindi", "हिंदी" -> "hi"; "english" -> "en"; anything else is kept as typed.
export function normalizeLanguage(input) {
  if (!input) return null;
  const v = input.trim().toLowerCase();
  if (v === "hi" || v === "hindi" || v === "हिंदी") return "hi";
  if (v === "en" || v === "english") return "en";
  return input.trim();
}

// "Students Protest, jantar mantar, students protest" -> "students protest, jantar mantar".
export function normalizeBeatTags(input) {
  if (!input) return null;
  const cleaned = input
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  return cleaned.length ? [...new Set(cleaned)].join(", ") : null;
}
