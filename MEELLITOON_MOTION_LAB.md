# MeelliToon Motion Lab

This document tracks the isolated MeelliToon evaluation of OpenMotion.

## Repository boundaries

- Upstream source: `nexu-io/openmotion`
- Personal fork: `meybazi35/openmotion`
- Working branch: `meelli-motion-lab`
- Keep all evaluation changes on this branch.
- Do not modify the upstream repository or the separate `nooktebin-voice` repository.
- Do not merge this branch into `main` without explicit approval.

## What OpenMotion is

OpenMotion is an agent-assisted video and motion-design studio. It can recreate reference videos, build editable HTML-based video compositions, edit timing in Studio, and render MP4 output. The project is open source and uses a bring-your-own-agent / bring-your-own-keys model.

## Two different execution paths

### Hosted Cloud MCP (the repository's default agent path)

The checked-in `docs/install.md` says this route uses the hosted Streamable HTTP MCP service with OAuth 2.1. It explicitly says not to clone the repository, install npm packages, start local Studio, or launch Docker/Chromium/FFmpeg for this route.

Important boundary: the hosted service is not the same thing as running this personal fork's `meelli-motion-lab` source branch. Connecting to the hosted service does not deploy or execute our branch.

### Local source from this fork (needed to test branch-specific source changes)

The README's local-source instructions use Git, npm and Node.js 26.11.1:
`npm ci`, `npm run build:studio`, then `npm start`.
The root `package.json` declares Node.js `>=22.18.0`. The source guide also notes that local preview/export needs Chrome/Chromium and FFmpeg/ffprobe. This route needs a suitable computer/server environment; a GitHub branch alone does not run the app.

Do not run local installation commands on the user's phone. Do not configure or replace an existing MCP connection without explicit user consent.

## First evaluation brief

Create a 15-second, vertical (9:16), child-friendly educational motion-graphics sample for MeelliToon.

Suggested sequence:
1. 0–3s: bright, simple brand/title reveal (use approved MeelliToon brand assets only when supplied).
2. 3–7s: large colorful numbers enter with clear, readable movement.
3. 7–12s: simple geometric shapes animate around the numbers to reinforce counting.
4. 12–15s: clean branded end card.

## Acceptance checks

- Editable source project is retained.
- Exported MP4 is 1080x1920 (or the closest supported vertical format).
- Text and numbers remain legible on a phone screen.
- Motion is smooth and timing is consistent.
- No unrequested background music, voice, subtitles, or new story details are added.
- Verify the exported MP4 in a player; a successful render alone is not visual/content approval.

## Current status

- Personal fork and `meelli-motion-lab` branch created.
- The branch initially matched the fork's `main` commit.
- This document and a manual build-check workflow are the only lab-specific additions so far.
- No application source files have been changed and no render has been produced.
