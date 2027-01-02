"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

const VISIBLE_COUNT = 8;

// Where a chip links. On a channel page (basePath "/channel/<slug>") chips filter
// within the channel with ?category=. Elsewhere a category has its own page,
// /category/<slug>, and "All" is the homepage.
function hrefFor(basePath, category) {
  if (basePath) return category ? `${basePath}?category=${category}` : basePath;
  return category ? `/category/${category}` : "/";
}

export default function CategoryPills({ categories, category, basePath = "" }) {
  const topSlugs = categories.slice(0, VISIBLE_COUNT).map((c) => c.slug);
  const activeIsHidden = category && !topSlugs.includes(category);

  const [expanded, setExpanded] = useState(activeIsHidden);

  // categories already arrives sorted by video count (highest first), so the
  // top VISIBLE_COUNT are the categories with the most content -- the ones
  // worth showing by default rather than treating all 20 as equally
  // prominent.
  const visible = expanded ? categories : categories.slice(0, VISIBLE_COUNT);
  const hiddenCount = categories.length - VISIBLE_COUNT;

  // On phones the row scrolls sideways; a fade at the right edge says so. It
  // goes away once the row is scrolled to the end (or doesn't overflow at all).
  const stripRef = useRef(null);
  const [atEnd, setAtEnd] = useState(false);
  const updateEnd = useCallback(() => {
    const el = stripRef.current;
    if (el) setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }, []);
  useEffect(() => {
    updateEnd();
    window.addEventListener("resize", updateEnd);
    return () => window.removeEventListener("resize", updateEnd);
  }, [updateEnd, expanded]);

  return (
    <div className={"filter-strip-wrap" + (atEnd ? " at-end" : "")}>
      <div className="filter-strip" ref={stripRef} onScroll={updateEnd}>
        <Link
          href={hrefFor(basePath, "")}
          className={"tag " + (category === "" ? "tag-active" : "")}
        >
          All
        </Link>
        {visible.map((c) => (
          <Link
            key={c.id}
            href={hrefFor(basePath, c.slug)}
            className={"tag " + (category === c.slug ? "tag-active" : "")}
          >
            {c.name}
          </Link>
        ))}
        {hiddenCount > 0 && (
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="tag"
            style={{ cursor: "pointer", borderStyle: "dashed" }}
          >
            {expanded ? "Less ⌃" : `More (${hiddenCount}) ⌄`}
          </button>
        )}
      </div>
    </div>
  );
}
