# Hammy Roll

A 3D browser game. Your hamster is hungry: roll its ball through the meadow, collect seeds,
plant and water them, then feed it what you grow. Watch out for the hedgehogs!

## Play

| Keys | What they do |
| --- | --- |
| WASD or arrow keys | Roll |
| Space | Jump, also onto hedgehogs |
| E | Fight: charge at the nearest hedgehog |
| F | Feed the hamster |
| P or Escape | Pause |
| M | Sound on or off |

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev
```

`npm run build` checks the types and builds the game into `dist`.

## Change it

- `src/config.ts`: speed, jumping, hunger, crops, fighting, camera
- `src/game/levels.ts`: goals, hedgehogs and time of day for each level
- `src/theme.ts`: colours and lighting

Built with Vite, React, TypeScript, React Three Fiber, drei and Rapier.
