"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";

const HERO_VIDEO_SRC = "/images/hero-butcher.mp4";
const HERO_POSTER_SRC = "/images/hero-butcher.jpg";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getMotionPreference() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getServerMotionPreference() {
  return true;
}

export default function HeroStage() {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    getMotionPreference,
    getServerMotionPreference,
  );

  return (
    <>
      <style>{`
        .hero-visual {
          background: radial-gradient(ellipse at 30% 44%, rgba(128, 72, 39, 0.34), #1e120b 76%);
        }
        .hero-media { object-position: left center; }
        .hero-overlay {
          background: linear-gradient(90deg, rgba(28, 18, 12, 0) 0%, rgba(28, 18, 12, 0.12) 26%, rgba(28, 18, 12, 0.68) 48%, rgba(28, 18, 12, 0.94) 70%, rgba(28, 18, 12, 0.98) 100%);
        }
        .hero-bottom-blend {
          background: linear-gradient(0deg, rgba(28, 18, 12, 0.4) 0%, rgba(28, 18, 12, 0) 38%);
        }
        .hero-ambient {
          background: radial-gradient(ellipse at 76% 42%, rgba(202, 164, 58, 0.1), transparent 44%);
        }
        @media (max-width: 639px) {
          .hero-media { object-position: left center; }
          .hero-overlay {
            background: linear-gradient(90deg, rgba(28, 18, 12, 0.32) 0%, rgba(28, 18, 12, 0.58) 30%, rgba(28, 18, 12, 0.9) 64%, rgba(28, 18, 12, 0.98) 100%);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-video { display: none; }
        }
      `}</style>
      <div
        aria-hidden="true"
        className="hero-visual pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <Image
          src={HERO_POSTER_SRC}
          alt=""
          fill
          loading="eager"
          sizes="100vw"
          className="hero-media object-cover object-left"
        />
        {!prefersReducedMotion && (
          <video
            className="hero-media hero-video absolute inset-0 size-full object-cover object-left"
            src={HERO_VIDEO_SRC}
            poster={HERO_POSTER_SRC}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            tabIndex={-1}
          />
        )}
        <div className="hero-overlay absolute inset-0" />
        <div className="hero-bottom-blend absolute inset-0" />
        <div className="hero-ambient absolute inset-0" />
      </div>
    </>
  );
}
