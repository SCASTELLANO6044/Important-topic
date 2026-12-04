"use client";

import { useEffect, useRef, useState } from "react";
import { getCountdown, REUNION_DATE } from "./countdown";
import { createBouquet } from "./scene";
import styles from "./flowers.module.css";

export default function Flowers() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createBouquet> | null>(null);
  const [remaining, setRemaining] = useState<ReturnType<typeof getCountdown> | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const update = () => setRemaining(getCountdown(Date.now()));
    update();
    const timer = window.setInterval(update, 250);
    window.addEventListener("focus", update);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!canvas.current) return;
    const bouquet = createBouquet(canvas.current);
    scene.current = bouquet;
    return () => { bouquet.destroy(); scene.current = null; };
  }, []);

  useEffect(() => {
    scene.current?.setPaused(reducedMotion);
  }, [reducedMotion]);

  return (
    <main className={styles.page} data-paused={reducedMotion}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>{remaining?.complete ? "The wait is over" : "Until we’re together"}</p>
        <h1 className="sr-only">Separados no more</h1>
        <dl className={styles.countdown} aria-label="Time until 6 December 2026 at 22:00 in Budapest" aria-busy={!remaining}>
          {(["days", "hours", "minutes", "seconds"] as const).map((unit) => (
            <div className={styles.unit} key={unit}>
              <dd>{remaining ? String(remaining[unit]).padStart(2, "0") : "—"}</dd>
              <dt>{unit}</dt>
            </div>
          ))}
        </dl>
        <p role="status" className="sr-only">{remaining?.complete ? "We’re together. Separados no more." : ""}</p>
      </header>

      <div className={styles.garden}>
        <canvas ref={canvas} className={styles.canvas} role="img" aria-label="Three shimmering pink stargazer lilies with green stems, gently turning in the dark" />
        <svg className={styles.orbit} viewBox="0 0 600 600" aria-hidden="true">
          <defs>
            <path id="flowers-message-orbit" d="M 300,300 m -263,0 a 263,263 0 1,1 526,0 a 263,263 0 1,1 -526,0" />
          </defs>
          <g className={styles.rotatingText}>
            <text><textPath href="#flowers-message-orbit" startOffset="7%">Separados no more</textPath></text>
            <text><textPath href="#flowers-message-orbit" startOffset="57%">Separados no more</textPath></text>
            <circle cx="300" cy="37" r="2" />
            <circle cx="300" cy="563" r="2" />
          </g>
        </svg>
      </div>

      <footer className={styles.footer}>
        <time dateTime={REUNION_DATE}>6 December 2026 <span aria-hidden="true">·</span> 22:00</time>
      </footer>
    </main>
  );
}
