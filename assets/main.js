/**
 * Printing Kiosk — landing page behaviour.
 *
 * Two small things, both optional: a scroll reveal and a header that separates
 * itself from the page once there is content behind it. Everything degrades to
 * a perfectly readable page when this file does not run, which is why the
 * reveal styles are scoped to `.js` and that class is added here rather than
 * sitting in the markup.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var supportsObserver = "IntersectionObserver" in window;

  // Reveal on scroll ---------------------------------------------------------
  // Only opt in when the browser can observe and the reader has not asked for
  // less motion. Otherwise the elements are never hidden in the first place.
  if (supportsObserver && !prefersReducedMotion) {
    root.classList.add("js");

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          // One reveal per element: nothing re-animates on the way back up.
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );

    document.querySelectorAll(".reveal").forEach(function (element) {
      observer.observe(element);
    });
  }

  // Header separator ---------------------------------------------------------
  var header = document.querySelector(".site-header");
  if (!header) return;

  var stuck = false;

  function syncHeader() {
    var next = window.scrollY > 8;
    if (next === stuck) return;
    stuck = next;
    header.setAttribute("data-stuck", String(next));
  }

  // Passive, and it only touches the DOM when the state actually flips.
  window.addEventListener("scroll", syncHeader, { passive: true });
  syncHeader();
})();
