import { useEffect, useState } from "react";

/**
 * Product data in this project is bundled locally (no network fetch), so
 * there is nothing to actually wait on. This gives the premium skeleton
 * placeholders a short, deliberate moment on screen — on first mount, and
 * again whenever the passed-in values change (e.g. a collection filter) —
 * instead of either skipping the loading state entirely or faking a
 * network error. Product images still load independently of this (see
 * ProductCard's own per-image skeleton).
 */
export function useBriefLoading(values = [], duration = 350) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), duration);
    return () => clearTimeout(timer);
    // `values` is intentionally spread so the effect re-runs when any of
    // the caller's dependency values change, same as a normal deps array.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, values);

  return loading;
}
