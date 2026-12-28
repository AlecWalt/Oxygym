// Light haptic feedback on phones.
// - Android (Chrome, Firefox, Samsung Internet): Vibration API.
// - iPhone (Safari on iOS 18+): no Vibration API, but toggling a hidden native "switch"
//   checkbox produces the system haptic tick. Older iOS versions simply get nothing.
// Haptics only fire from a direct tap, so call haptic() inside click/tap handlers.
window.haptic = (function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const canVibrate = typeof navigator.vibrate === "function";
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const PATTERNS = {
    tap: 6,              // buttons, links
    select: 10,          // picking an option
    success: [12, 70, 18],
    warning: [24, 40, 24],
    heavy: 22,           // deleting, dismissing
  };
  let iosSwitch = null, last = 0;

  function iosTick() {
    if (!iosSwitch) {
      const label = document.createElement("label");
      label.setAttribute("aria-hidden", "true");
      label.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.setAttribute("switch", "");
      input.tabIndex = -1;
      label.appendChild(input);
      document.body.appendChild(label);
      iosSwitch = label;
    }
    iosSwitch.click();
  }

  return function haptic(kind = "tap") {
    if (reduce.matches) return;
    const now = performance.now();
    if (now - last < 35) return; // avoid buzzing on rapid double events
    last = now;
    try {
      if (canVibrate) navigator.vibrate(PATTERNS[kind] || PATTERNS.tap);
      else if (isIOS) iosTick();
    } catch (_) { /* haptics are a nice-to-have */ }
  };
})();
