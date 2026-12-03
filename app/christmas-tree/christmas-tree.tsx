"use client";

import { useEffect, useRef, useState } from "react";
import { createScene, ORBIT_MESSAGES, type SceneControls, type SceneStats } from "./scene";
import styles from "./christmas-tree.module.css";

const STILL_TREE = `             *
            /|\\
           /*+*\\
          /v&xv*\\
         /xv@==xv\\
        /*&xv%+xv*\\
       /v==@xvx%&xv\\
      /*xv&xv==@xv+*\\
     /xv@&xv*+xv&xv%v\\
    /+xv==xv&xv@xv&xv*\\
   /xv&@xv*+xv&xv==xv&v\\
             |||
       [#]   |||   [#]
      MERRY CHRISTMAS`;

function Icon({ type }: { type: "pause" | "play" | "restart" | "snow" }) {
  return <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
    {type === "pause" && <><path d="M7 5v10M13 5v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></>}
    {type === "play" && <path d="m7 4 9 6-9 6V4Z" fill="currentColor" />}
    {type === "restart" && <><path d="M4 8a6 6 0 1 1 .6 5M4 3v5h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></>}
    {type === "snow" && <><path d="M10 2v16M3.1 6l13.8 8M3.1 14l13.8-8M7.5 3.5 10 6l2.5-2.5M7.5 16.5 10 14l2.5 2.5M3.2 9l3.4-.9-.9-3.4M16.8 11l-3.4.9.9 3.4M5.7 15.3l.9-3.4-3.4-.9M14.3 4.7l-.9 3.4 3.4.9" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" /></>}
  </svg>;
}

export default function ChristmasTree() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rotationRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const sceneRef = useRef<ReturnType<typeof createScene>>(null);
  const [playing, setPlaying] = useState(true);
  const [snow, setSnow] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [ready, setReady] = useState(false);
  const controls = useRef<SceneControls>({ playing: true, snow: true, speed: 1 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    controls.current.playing = !preference.matches;
    setPlaying(!preference.matches);
    const updateStats = ({ rotation, characters }: SceneStats) => {
      if (rotationRef.current) rotationRef.current.textContent = `${rotation.toFixed(1).padStart(5, "0")}°`;
      if (countRef.current) countRef.current.textContent = characters.toLocaleString("en-US");
    };
    const scene = createScene(canvas, () => controls.current, updateStats, preference.matches);
    sceneRef.current = scene;
    setReady(Boolean(scene));
    const onPreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        controls.current.playing = false;
        setPlaying(false);
        scene?.finish();
      }
    };
    preference.addEventListener("change", onPreferenceChange);
    return () => {
      preference.removeEventListener("change", onPreferenceChange);
      scene?.destroy();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    controls.current = { playing, snow, speed };
    sceneRef.current?.refresh();
  }, [playing, snow, speed, ready]);

  function restart() {
    sceneRef.current?.restart();
    setPlaying(true);
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}><span aria-hidden="true" className={styles.asterisk}>✳</span> ASCII Christmas Tree</h1>
        <a className={styles.source} href="https://www.instagram.com/reel/DfoWsojSWA2/" target="_blank" rel="noreferrer">Original reel</a>
      </header>

      <div className={styles.scene}>
        <canvas ref={canvasRef} className={styles.canvas} role="img" aria-describedby="christmas-messages" aria-label="A rotating Christmas tree made entirely of ASCII characters. Golden garlands wind around green branches, red baubles and warm lights. A gold star sits at the top, presents rest below, and snow falls across a dark winter sky. Two messages orbit around the tree." />
        <p id="christmas-messages" className="sr-only">{ORBIT_MESSAGES.join(". ")}</p>
        {!ready && <pre className={styles.fallback} aria-hidden="true">{STILL_TREE}</pre>}
      </div>

      <footer className={styles.footer}>
        <div className={styles.controls} role="group" aria-label="Animation controls">
          <button type="button" className={styles.play} disabled={!ready} onClick={() => setPlaying(value => !value)} aria-label={playing ? "Pause animation" : "Play animation"}>
            <Icon type={playing ? "pause" : "play"} /><span>{playing ? "Pause" : "Play"}</span>
          </button>
          <button type="button" className={styles.iconButton} disabled={!ready} onClick={restart} aria-label="Restart animation" title="Restart animation"><Icon type="restart" /></button>
          <span className={styles.divider} aria-hidden="true" />
          <button type="button" className={styles.snowButton} disabled={!ready} onClick={() => setSnow(value => !value)} aria-pressed={snow} aria-label="Falling snow" title={snow ? "Turn snow off" : "Turn snow on"}><Icon type="snow" /><span>Snow</span></button>
          <label className={styles.speed}><span className="sr-only">Animation speed</span><select value={speed} disabled={!ready} onChange={event => setSpeed(Number(event.target.value))}><option value={0.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option></select></label>
        </div>
        <div className={styles.details} aria-hidden="true">
          <span>rotation <span ref={rotationRef}>000.0°</span></span>
          <span><span ref={countRef}>0</span> characters</span>
        </div>
        <noscript><p className={styles.noScript}>Enable JavaScript to watch the tree come to life.</p></noscript>
      </footer>
    </main>
  );
}
