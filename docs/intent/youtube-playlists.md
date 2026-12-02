# Intent — YouTube Playlist MVP

Captured via the `interview-me` skill. This is the confirmed statement of intent that
downstream specs and plans should consume. It is intentionally not a spec: no data model,
no task list, no API details.

## Outcome

A place to paste YouTube links into named playlists and watch them back later, so videos
the user meant to watch stop getting lost.

## User

The user alone. A private, single-user tool — nothing is shared.

## Why now

Videos they intend to watch keep getting lost. A lean build settles the question before
investing more effort.

## Success

Capture is frictionless — paste a link and it is saved with its title and thumbnail — and a
playlist can be worked through from start to finish without friction.

## Constraints (binding)

- One self-contained `index.html`. Inline CSS and JS, no build step, opened by double-click.
- Dark-mode UI. No editorial or serif fonts.
- localStorage only. No authentication, no backend, no login.
- Every destructive action asks for confirmation first, via a **custom in-page confirm
  dialog** — explicitly **not** the native `<dialog>` element.

## Core behavior

- **Adding videos:** paste-a-URL is the primary method; title and thumbnail are pulled
  automatically. In-app YouTube search is an optional extra, gated behind a key the user
  pastes into a settings field; it degrades gracefully (hidden, everything else still
  works) when no key is set.
- **Opening a playlist:** its videos appear in a left sidebar; the player sits on the right.
- **Playback:** behaves as a watch-through queue — auto-advances to the next video when one
  ends.
- **Un-playable videos:** auto-skip them and continue, and mark the row so the user can
  find it and open it on YouTube directly.
- **Managing videos:** remove a video, and reorder by dragging.

## Out of scope

- Accounts, login, authentication.
- Multi-device sync.
- Resume-position memory (remembering where you were in a video).
- Sharing playlists.
- Any backend or server.
- Native `<dialog>` modals for confirmations.

## Known tension, recorded

In-app search requires the YouTube Data API v3 and an API key. A client-side key is visible
to anyone with devtools; acceptable here because the tool is for the user alone. The free
quota (10,000 units/day; ~100 units per search ≈ 100 searches/day) will hard-fail under
heavy use. This is why search is optional and paste-a-URL is primary.
