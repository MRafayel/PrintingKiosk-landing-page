# Landing page

A single-page site that introduces a self-service document printing kiosk: what it is, how to use it and where to find it.

It is a static site. The build produces plain files that any static host can serve.

## Stack

- [Next.js](https://nextjs.org) (static export) and React
- [Tailwind CSS](https://tailwindcss.com)
- [Motion](https://motion.dev) for interface animation
- [three.js](https://threejs.org) for the pages drifting in the hero
- [MapLibre GL](https://maplibre.org) with [OpenFreeMap](https://openfreemap.org) tiles for the location map

## Run it

Requires Node 22 or newer and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev        # http://localhost:3000
```

## Build

```sh
pnpm build      # static site in out/
pnpm preview    # build, then serve out/ locally
```

Deploy the `out/` folder. The site expects to be served from the root of its domain.

On Cloudflare (Workers with a connected repository) the build command is `pnpm run build` and the deploy command is `npx wrangler deploy`; `wrangler.jsonc` tells it to publish `out/` as static files.

`public/_headers` sets the security headers (content security policy, no framing, HTTPS only) and long caching for built files. Cloudflare Pages reads it as is; on another host, set the same headers in that host's own way.

## Checks

```sh
pnpm lint
pnpm typecheck
pnpm format:check
```

## Layout

```
src/app/          routes, global styles, icons
src/components/   one folder per page section, plus shared ui/ and mock/ parts
src/content/      all text, one file per language in locales/
src/lib/          small hooks and helpers
public/           images
```

The page is published in Armenian (default, at `/`) and English (at `/en/`). To change wording, edit the files in `src/content/locales/`. To add a language, add a file there and list it in `src/content/locales.ts` and `src/content/index.ts`.
