import { useEffect, useState } from "react";

const KEY = "da-theme";
const EVENT = "da-theme-change";

function read() {
  try {
    const q = new URLSearchParams(window.location.search).get("theme");
    if (q === "light" || q === "dark") return q;
    return localStorage.getItem(KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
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
  return [theme, () => setTheme(theme === "light" ? "dark" : "light")];
}
