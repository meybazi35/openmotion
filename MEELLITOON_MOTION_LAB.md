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

OpenMotion is an agent-assisted video and motion-design studio. Its documented workflow can recreate reference videos, build editable HTML-based video compositions, edit timing in Studio, and render MP4 output. It supports a bring-your-own-agent / bring-your-own-keys model. The repository also documents a hosted Cloud MCP workflow; local source execution is an optional, separate path.

## Runtime facts from this checkout

- CI pins Node.js `26.11.1`.
- Root `package.json` declares Node.js `>=22.18.0`.
- The documented local source sequence is `npm ci`, `npm run build:studio`, then `npm start`.
- The repository's default agent connection guide is Cloud MCP. Do not configure or replace an existing MCP connection without explicit user consent.
- A GitHub branch is source isolation only; it does not itself install or run the application.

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

- Fork and `meelli-motion-lab` branch created.
- The branch initially matches the fork's `main` commit.
- No application source files have been changed and no render has been produced yet.
