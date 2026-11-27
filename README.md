# Bounce

A responsive web recreation of the classic Nokia **Bounce** platformer, engineered to play smoothly across desktop, tablet, and mobile screens.

## Features

- **Authentic Rubber-Ball Physics**: Momentum, 45° brick ramps, rubber bounce pads, coyote time, jump buffering, and squash-and-stretch animations.
- **Classic Gameplay Elements**:
  - **Golden Rings**: Collect every ring in a stage to unlock the exit portal.
  - **Inflators & Deflators**: Grow into a buoyant Big Ball to float across water pools, or shrink back down to squeeze through tight tunnels.
  - **Checkpoints & Extra Lives**: Crystal checkpoints save your respawn point and current ball size.
  - **Hazards**: Directional spikes and patrolling mechanical spiders.
- **Expressive Animated Ball**: The red ball reacts in real time with dynamic facial expressions—tracking movement, blinking, squinting on hard landings, puffing its cheeks when inflated or underwater, and pulling playful grimaces.
- **Playable on Any Screen**:
  - **Desktop**: Arrow keys, `WASD`, or `ZQSD` (AZERTY support) + `Space` to jump, `Esc`/`P` to pause, `R` to restart.
  - **Mobile & Tablet**: Adaptive viewport scaling and multi-touch virtual controls that appear automatically on touch devices (and can be toggled anytime from the HUD).
- **Procedural Web Audio Synth**: Synthesized bounce, splash, ring chime, pneumatic size-change, and victory sound effects with a mute toggle.
- **Automatic Language Detection**: Detects the browser's language (`EN` / `FR` / `DE` / `ES`) by default with a subtle switcher in the menu.

## Running Locally

```bash
npm install
npm run dev
```

## Building for Production

```bash
npm run build
```
