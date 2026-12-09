/* Lets page sections nudge the 3D companion without importing three.js. */
export const MASCOT_EVENT = "da-mascot";

/** type "focus" = deliberate pick (point / scan), "peek" = light glance on hover. */
export function mascotFocus(el, type = "focus") {
  if (el) window.dispatchEvent(new CustomEvent(MASCOT_EVENT, { detail: { type, el } }));
}
