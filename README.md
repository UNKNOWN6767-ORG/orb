# ORB by Kaynos

A nine-section interactive product website for the security-focused ORB editor.

## Run locally

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run typecheck` for TypeScript validation and `npm run build` to create the production static site in `out/`. Serve that directory at the root of a static host. For a local production preview, run `python -m http.server 4174 --bind 127.0.0.1 --directory out` and open [localhost:4174](http://localhost:4174).

## Explore the demo

- In the editor, open a source file, change security rails, or select a VAPT finding. Review the proposed replacement and choose **Confirm patch** to update the example. Cancel preserves the original source.
- **Ctrl/Cmd + K** opens the command palette. Search for **Reset demo** to restore the initial workspace. Ask Orb displays the selected finding’s local explanation.
- In the security map, drag to rotate, use the rotate and reset controls, or choose the list view. The cluster and control selectors support keyboard use.
- In Public Workspace, enter a public hostname or HTTPS URL and confirm authorization. The resulting map uses predefined example controls. The browser never contacts the entered host.
- Download and contact links point to the original Kaynos destinations.

## Simulation boundaries

The editor displays bundled example files. Findings, patch previews and assessment states live in browser memory. Refreshing the page resets them. No local code is read or uploaded. The demo has no assessment API and does not perform HTTP or DNS probes, scans, or exploitation. The domain field checks hostname syntax locally and excludes IP literals and local suffixes. It does not resolve DNS or certify that a host is public.

## Implementation

Next.js App Router, React, TypeScript and Tailwind CSS. Three.js and React Three Fiber render a glossy dark orb with a charcoal rim, two luminous eyes, and pointer-responsive reflections. The matching WebP provides the first frame and WebGL fallback. GSAP ScrollTrigger controls scroll-linked movement and Motion handles the hero entrance. The map projects three-dimensional node positions into accessible SVG with an alternative list. The site honors reduced motion, includes native modal dialogs, and stops continuous scene rendering offscreen.

The supplied Kaynos mark URL returned HTTP 404 during implementation. The original orbital symbol in `public/orb-mark.svg` serves as the site’s product mark.

