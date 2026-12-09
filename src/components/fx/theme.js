import { useEffect, useState } from "react";

const KEY = "da-theme";
const EVENT = "da-theme-change";

function read() {
  try {
    const q = new URLSearchParams(window.location.search).get("theme");
    if (q === "light" || q === "dark") return q;
    // manga edition is the default; cyber only when the visitor picked it
    return localStorage.getItem(KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function getTheme() {
  return document.documentElement.classList.contains("theme-light") ? "light" : "dark";
}

function apply(theme) {
  document.documentElement.classList.toggle("theme-light", theme === "light");
}

// Apply as early as possible to avoid a dark flash for light-theme visitors.
if (typeof document !== "undefined") apply(read());

export function setTheme(theme) {
  apply(theme);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function useTheme() {
  const [theme, setState] = useState(read);
  useEffect(() => {
    const sync = () => setState(getTheme());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return [theme, toggleTheme];
}

export const WIPE_EVENT = "da-theme-wipe";

/** Plays the page-wipe transition, swapping the theme while the screen is covered. */
export function toggleTheme() {
  const next = getTheme() === "light" ? "dark" : "light";
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return setTheme(next);
  window.dispatchEvent(new CustomEvent(WIPE_EVENT, { detail: next }));
  setTimeout(() => setTheme(next), 420);
}

/** Light theme = manga edition. */
export function useManga() {
  return useTheme()[0] === "light";
}
