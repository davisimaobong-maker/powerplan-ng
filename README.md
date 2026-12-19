# PowerPlan NG

A local-first inverter and battery planning calculator for Nigerian homes and small shops. The fictional Abuja example is illustrative. The app collects no data, requires no account, and keeps the current planner inputs in browser local storage. The report reads the same saved plan.

## Run and test

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run typecheck
npm run preview
```

Development opens at http://localhost:3000/website-practices/. Production preview opens at http://127.0.0.1:4173/website-practices/. The landing and example pages use original Blender concept stills of fictional Abuja-inspired settings. The repository contains optimized web images only. The images do not depict actual properties or installations. The landing uses a native-scroll sequence with original Blender plates and cutaway frames. The Scroll motion control switches to a static layout and remembers the setting in the browser. Reduced-motion preferences use the static layout by default.

## Reference calculation

The fictional eight-hour example uses 80% battery usability, 90% inverter efficiency, 20% continuous headroom and a shared 2 kWh nominal comparison battery. Fridge, fan, four lights and router use 360 + 330 + 180 + 96 = 966 Wh. The laptop adds 260 Wh, yielding 1,226 Wh. Required nominal capacity is about 1.342 kWh and 1.703 kWh respectively.

For all loads, 120 + 55 + 36 + 12 + 65 = 288 W simultaneous running demand, or 345.6 W with headroom. One fridge starting adds 480 − 120 = 360 W, so the illustrative startup scenario is 648 W. The shared nominal battery yields 1.44 kWh delivered AC. The essentials and all-load plans project about 11.9 and 9.4 hours at the corresponding average loads. These are extrapolations of the same usage mix.

Validate actual appliance ratings, surges and final equipment choice with a qualified installer. The calculator provides a rough planning estimate and no wiring or installation instructions.

## Release

`npm run build` exports `out/` with paths rooted at `/website-practices/`. Run the production preview and check the planner, image, toggles and report before release. The Pages workflow builds, tests, and verifies the static export before uploading the contents of `out/` as a Pages artifact. Changes to `main` trigger deployment, and the workflow also supports manual runs from `main`. Verify the published HTTPS route and its assets before linking from the portfolio. Rebuild and redeploy the previous verified commit to roll back, if necessary. No backend, database, Python runtime, C++ build, or Blender viewer is required by the site.

## Site routes

The cover is at `/website-practices/`. Open the calculator at `/website-practices/planner/`, the case study at `/website-practices/examples/abuja/`, the report at `/website-practices/report/`, and the methodology at `/website-practices/method/`. The case-study action replaces this browser’s saved plan with the sample.
