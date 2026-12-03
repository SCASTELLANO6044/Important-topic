# Proposal

A minimal single-page proposal built with Next.js App Router and React.

## Run

Requires Node.js 20.9 or newer.

```sh
npm install
npm run dev
```

Open http://127.0.0.1:3000.

## Customize

The question and success message are in `app/proposal.tsx`. The supplied React Bits Iridescence component is in `app/Iridescence.jsx`, with its styles in `app/Iridescence.css`. The rose palette is paired with subtle outlined hearts; the speed is reduced to 0.35. Typography uses local system fonts.

Each No click multiplies Yes by 1.55 without a viewport cap. No remains reachable and moves into the corner after four clicks. Yes reveals confetti with a replay option. Reduced motion freezes the background and uses static confetti. A solid rose background remains available when WebGL is unavailable.

Answers stay in the browser and reset on refresh. They are not sent anywhere.

## ASCII Christmas tree

Open `/christmas-tree/` for the Christmas animation inspired by the supplied Instagram reel. The tree grows in stages, followed by gold garlands, baubles, lights, a star, presents, and a Christmas greeting. The scene keeps rotating after it finishes assembling.

Use the controls to pause, restart the sequence, toggle falling snow, or change the animation speed. Reduced-motion preferences show the completed scene paused; Play starts it explicitly. A static ASCII tree remains visible without JavaScript or Canvas support.

Two rings of text orbit the tree: “I love you Dominika” and “I want to spend this and the rest of my Christmas together”. They follow the same playback controls and pass behind the branches as they rotate. Edit `ORBIT_MESSAGES` in `scene.ts` to change them.

The animation lives in `app/christmas-tree/`. Geometry, colors, and reveal timing are in `scene.ts`; the page uses Canvas 2D and requires no additional runtime dependencies or remote media.

## Build

```sh
npm run typecheck
npm run build
```

The static export is written to `out/`. Sites hosting is configured in `.openai/hosting.json`. The hosted preview is private to its owner; sharing access must change before another person can visit it.


