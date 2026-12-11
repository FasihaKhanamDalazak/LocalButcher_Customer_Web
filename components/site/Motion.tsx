"use client";

import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);

const FINE = "(hover: hover) and (pointer: fine)";
const q = <T extends Element = HTMLElement>(sel: string, scope?: Element) => gsap.utils.toArray<T>(sel, scope);

// Wraps every word in a clipping mask so it can slide up. Keeps nested tags (<em>) intact.
function splitWords(node: Node) {
  [...node.childNodes].forEach((n) => {
    if (n.nodeType === 1) return splitWords(n);
    if (n.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    (n.textContent ?? "").split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) return void frag.append(" ");
      const mask = document.createElement("span");
      mask.className = "split-mask";
      mask.setAttribute("aria-hidden", "true");
      const word = document.createElement("span");
      word.className = "sw";
      word.textContent = part;
      mask.append(word);
      frag.append(mask);
    });
    n.replaceWith(frag);
  });
}

// Plain word spans (no mask) for text that lights up word by word as you scroll.
function wrapWords(node: Node) {
  [...node.childNodes].forEach((n) => {
    if (n.nodeType === 1) return wrapWords(n);
    if (n.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    (n.textContent ?? "").split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) return void frag.append(" ");
      const w = document.createElement("span");
      w.className = "sv";
      w.textContent = part;
      frag.append(w);
    });
    n.replaceWith(frag);
  });
}

/**
 * One controller for the whole home page. Markup stays in server components and opts in with data attributes:
 * data-split, data-reveal, data-count, data-tilt, data-magnetic, data-parallax, data-float, data-steps, data-hero.
 */
export default function Motion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // CSS already shows everything
    const off: (() => void)[] = [];
    const fine = matchMedia(FINE).matches;

    const ctx = gsap.context(() => {
      /* Headings: words slide up out of a mask */
      q("[data-split]").forEach((el) => {
        if (!el.dataset.done) {
          el.setAttribute("aria-label", el.textContent ?? "");
          splitWords(el);
          el.dataset.done = "1";
        }
        el.style.visibility = "visible";
      });
      gsap.set(".sw", { yPercent: 115 });
      // onEnter callbacks, not tweens owned by a ScrollTrigger: a refresh (font load, window resize)
      // rewinds owned tweens, which would hide an already revealed heading again.
      q("[data-split]:not([data-split='hero'])").forEach((el) => {
        ScrollTrigger.create({
          trigger: el, start: "top 88%", once: true,
          onEnter: () => gsap.to(el.querySelectorAll(".sw"), { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.06 }),
        });
      });

      /* Hero entrance */
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .to("[data-split='hero'] .sw", { yPercent: 0, duration: 1.2, ease: "power4.out", stagger: 0.09 }, 0.2)
        .fromTo("[data-hero]", { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 1, stagger: 0.14 }, 0.8);

      /* Header: drops in, hides while scrolling down, returns on scroll up */
      const header = document.querySelector("[data-header]");
      if (header) {
        gsap.from(header, { yPercent: -100, duration: 0.9, ease: "power3.out", delay: 0.1 });
        let hidden = false;
        ScrollTrigger.create({
          start: 0, end: "max",
          onUpdate: (self) => {
            const hide = self.direction === 1 && self.scroll() > 260;
            if (hide === hidden) return;
            hidden = hide;
            gsap.to(header, { yPercent: hide ? -100 : 0, duration: 0.4, ease: "power2.out", overwrite: "auto" });
          },
        });
      }
      gsap.to("[data-progress]", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });

      /* Hero scroll: content drifts up and fades */
      gsap.to("[data-hero-content]", { y: -90, opacity: 0.15, ease: "none", scrollTrigger: { trigger: "[data-hero-section]", start: "top top", end: "bottom top", scrub: true } });

      /* Hero spotlight follows the pointer */
      const hero = document.querySelector<HTMLElement>("[data-hero-section]");
      if (hero && fine) {
        const pos = { x: innerWidth * 0.3, y: 320 };
        const paint = () => { hero.style.setProperty("--sx", `${pos.x}px`); hero.style.setProperty("--sy", `${pos.y}px`); };
        paint();
        const move = (e: PointerEvent) => {
          const r = hero.getBoundingClientRect();
          gsap.to(pos, { x: e.clientX - r.left, y: e.clientY - r.top, duration: 0.9, ease: "power3.out", onUpdate: paint, overwrite: true });
        };
        hero.addEventListener("pointermove", move);
        off.push(() => hero.removeEventListener("pointermove", move));
      }

      /* Labels decode from random letters into the real text */
      q("[data-scramble]").forEach((el) => {
        const text = el.dataset.text ?? el.textContent ?? "";
        el.dataset.text = text;
        el.setAttribute("aria-label", text);
        el.textContent = text.replace(/\S/g, " "); // keeps the line height while hidden
        ScrollTrigger.create({
          trigger: el, start: "top 95%", once: true,
          onEnter: () => gsap.to(el, {
            duration: 1.3, delay: el.hasAttribute("data-hero") ? 0.9 : 0, ease: "none",
            scrambleText: { text, chars: "upperCase", speed: 0.5, revealDelay: 0.15 },
          }),
        });
      });

      /* Statement: words light up one by one as you scroll through it */
      q("[data-scrub]").forEach((el) => {
        if (!el.dataset.done) {
          el.setAttribute("aria-label", el.textContent ?? "");
          wrapWords(el);
          el.dataset.done = "1";
        }
        gsap.fromTo(el.querySelectorAll(".sv"), { opacity: 0.16 }, {
          opacity: 1, ease: "none", stagger: 0.12,
          scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 50%", scrub: true },
        });
      });

      /* Scroll reveals, staggered per batch */
      q("[data-reveal]").forEach((el) => {
        const v = el.dataset.reveal;
        gsap.set(el, { opacity: 0, y: v === "left" || v === "right" ? 0 : 56, x: v === "left" ? -56 : v === "right" ? 56 : 0, scale: v === "scale" ? 0.9 : 1 });
      });
      ScrollTrigger.batch("[data-reveal]", {
        start: "top 90%", once: true,
        onEnter: (b) => gsap.to(b, { opacity: 1, x: 0, y: 0, scale: 1, duration: 1.1, ease: "power3.out", stagger: 0.12, overwrite: true }),
      });

      /* Numbers count up */
      q("[data-count]").forEach((el) => {
        const end = Number(el.dataset.count), pre = el.dataset.prefix ?? "", suf = el.dataset.suffix ?? "";
        const o = { v: 0 };
        el.textContent = `${pre}0${suf}`;
        ScrollTrigger.create({
          trigger: el, start: "top 92%", once: true,
          onEnter: () => gsap.to(o, { v: end, duration: 1.8, ease: "power2.out", onUpdate: () => (el.textContent = `${pre}${Math.round(o.v)}${suf}`) }),
        });
      });

      /* Parallax and idle float */
      q("[data-parallax]").forEach((el) => {
        const s = Number(el.dataset.parallax);
        gsap.fromTo(el, { y: -80 * s }, { y: 80 * s, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      });
      q("[data-float]").forEach((el, i) => {
        gsap.to(el, { y: "+=26", x: "+=14", rotation: "+=10", duration: 3.5 + i * 0.8, repeat: -1, yoyo: true, ease: "sine.inOut" });
      });

      /* Steps: a line draws down and each step lights up as you reach it */
      q("[data-steps]").forEach((list) => {
        const steps = q(":scope > [data-step]", list);
        gsap.set(steps, { opacity: 0.35 });
        gsap.fromTo(list.querySelector("[data-steps-line]"), { scaleY: 0 }, {
          scaleY: 1, ease: "none", transformOrigin: "top",
          scrollTrigger: { trigger: list, start: "top 60%", end: "bottom 60%", scrub: true },
        });
        steps.forEach((step) => {
          const light = (on: boolean) => {
            step.classList.toggle("is-active", on);
            gsap.to(step, { opacity: on ? 1 : 0.35, x: on ? 8 : 0, duration: 0.5, ease: "power2.out" });
          };
          ScrollTrigger.create({ trigger: step, start: "top 65%", onEnter: () => light(true), onLeaveBack: () => light(false) });
        });
      });

      /* Footer wordmark rises into place */
      gsap.fromTo("[data-wordmark]", { yPercent: 40 }, {
        yPercent: 0, ease: "none",
        scrollTrigger: { trigger: "[data-wordmark]", start: "top bottom", end: "bottom bottom", scrub: true },
      });

      /* Pointer effects: tilt with glow, magnetic buttons */
      if (fine) {
        q("[data-tilt]").forEach((el) => {
          const move = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
            el.style.setProperty("--mx", `${px * r.width}px`);
            el.style.setProperty("--my", `${py * r.height}px`);
            gsap.to(el, { rotateY: (px - 0.5) * 10, rotateX: (0.5 - py) * 10, transformPerspective: 900, duration: 0.5, ease: "power2.out" });
          };
          const leave = () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.8, ease: "elastic.out(1,0.6)" });
          el.addEventListener("pointermove", move);
          el.addEventListener("pointerleave", leave);
          off.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
        });
        q("[data-magnetic]").forEach((el) => {
          const move = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            gsap.to(el, { x: (e.clientX - (r.left + r.width / 2)) * 0.3, y: (e.clientY - (r.top + r.height / 2)) * 0.4, duration: 0.4, ease: "power3.out" });
          };
          const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1,0.4)" });
          el.addEventListener("pointermove", move);
          el.addEventListener("pointerleave", leave);
          off.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
        });
      }
    });

    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => { off.forEach((f) => f()); ctx.revert(); };
  }, []);

  return <div data-progress aria-hidden className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left scale-x-0 bg-brand" />;
}
