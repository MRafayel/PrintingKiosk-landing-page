/**
 * A short tap from the phone's vibration motor: the feel of a control that
 * has changed something. It is an extra on top of what the page shows, and
 * does nothing where the device or the browser has no way to do it.
 *
 * Only phones and tablets are asked (a coarse pointer). There are two ways:
 *
 * - Android browsers have `navigator.vibrate`. They ignore it until the
 *   visitor has tapped the page at least once.
 * - Safari on iPhone has no such call. It taps when a switch (a checkbox
 *   with the `switch` attribute) is turned through its label, so a hidden
 *   one is kept for that. Newer versions of iOS ignore a switch that was
 *   not turned by the visitor's own finger; there this does nothing.
 */

/** How long the motor runs, in ms: enough to be felt, too short to buzz. */
const TAP_MS = 15;

let hiddenSwitch: HTMLLabelElement | null = null;

/** Turns the hidden switch, making it first if need be. */
function turnHiddenSwitch(): void {
  if (!hiddenSwitch) {
    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("switch", "");
    hiddenSwitch = document.createElement("label");
    hiddenSwitch.hidden = true;
    hiddenSwitch.append(input);
    document.body.append(hiddenSwitch);
  }
  hiddenSwitch.click();
}

/** Gives one short tap, where the device can. Safe to call anywhere in the browser. */
export function hapticTap(): void {
  if (!window.matchMedia("(pointer: coarse)").matches) return;
  if ("vibrate" in navigator) {
    // Asking before the first tap only earns a warning in the console.
    if (navigator.userActivation?.hasBeenActive ?? true) navigator.vibrate(TAP_MS);
    return;
  }
  turnHiddenSwitch();
}
