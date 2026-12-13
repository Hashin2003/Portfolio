/* Home-page intro: hold the button (about 1.2 s) to enter.
   Shown once per browser session while the header's intro switch is on
   (localStorage "hm-intro" !== "off"); the <head> script decides by adding .intro-on. */
(function () {
  "use strict";
  const root = document.documentElement;
  const intro = document.getElementById("intro");
  const hold = document.getElementById("introHold");
  if (!intro || !hold) { root.classList.remove("intro-on"); return; }
  if (!root.classList.contains("intro-on")) { intro.remove(); return; }

  const fill = hold.querySelector(".ring-fill");
  const pct = hold.querySelector(".intro-pct");
  const CIRC = 2 * Math.PI * 84;
  const HOLD_MS = 1200;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let progress = 0, holding = false, last = 0, raf = 0, done = false, startedAt = 0;

  function draw() {
    fill.style.strokeDashoffset = String(CIRC * (1 - progress));
    pct.textContent = String(Math.round(progress * 100)).padStart(3, "0") + "%";
  }

  function tick(now) {
    const dt = now - last; last = now;
    // Fills while held; drains twice as fast when released
    progress += (holding ? dt / HOLD_MS : -dt / (HOLD_MS / 2));
    progress = Math.min(Math.max(progress, 0), 1);
    draw();
    if (progress >= 1) return enter();
    if (holding || progress > 0) raf = requestAnimationFrame(tick);
    else raf = 0;
  }

  function start(e) {
    if (done) return;
    if (e) e.preventDefault();
    holding = true; startedAt = performance.now();
    hold.classList.add("is-holding");
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function stop() {
    if (!holding) return;
    holding = false;
    hold.classList.remove("is-holding");
    // A quick tap: shake and show that it needs a hold
    if (!done && performance.now() - startedAt < 250) {
      hold.classList.remove("nudge"); void hold.offsetWidth; hold.classList.add("nudge");
    }
  }

  function enter() {
    if (done) return;
    done = true; holding = false;
    try { sessionStorage.setItem("hm-intro-seen", "1"); } catch (e) { /* storage blocked */ }
    cancelAnimationFrame(raf);
    progress = 1; draw();
    hold.classList.remove("is-holding");
    hold.classList.add("is-done");
    window.scrollTo(0, 0);
    const finish = () => {
      intro.hidden = true;
      const first = document.querySelector(".hero-actions .btn");
      if (first) first.focus({ preventScroll: true });
    };
    setTimeout(() => {
      root.classList.remove("intro-on"); // lets the hero reveal play
      if (reduceMotion) return finish();
      intro.classList.add("is-leaving");
      intro.addEventListener("transitionend", finish, { once: true });
      setTimeout(finish, 1200); // in case transitionend never fires
    }, reduceMotion ? 0 : 280);
  }

  hold.addEventListener("pointerdown", start);
  ["pointerup", "pointerleave", "pointercancel"].forEach(t => hold.addEventListener(t, stop));
  hold.addEventListener("contextmenu", e => e.preventDefault());
  hold.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) start(e); });
  hold.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") stop(); });
  document.querySelectorAll("[data-intro-enter]").forEach(b => b.addEventListener("click", enter));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !done) enter(); });

  draw();
  hold.focus({ preventScroll: true });
})();
