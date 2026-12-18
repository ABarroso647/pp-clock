# conte_clock

Live YouTube stats for **a friend's channel** on a Ulanzi TC001 (32×8, ESP32) running [AWTRIX NG](https://blueforcer.github.io/awtrix-ng/esp32/guides/scripting/).

The clock runs one Berry script (`.ax`) that polls the YouTube Data API v3 and draws everything itself. Settings (refresh interval, colours, popups, API key) are `# @config` fields: AWTRIX web UI → **Apps** → gear on the app's row.

## Layout

```text
apps/        Berry apps that get installed on the clock (*.ax)
prototype/   throwaway browser simulator for picking a design
scripts/     deploy.sh: install, check compile errors, pin, dump the screen
.agents/skills/awtrix-berry-app/   official AWTRIX NG agent skill (Berry API reference), project-local
.claude/skills/awtrix-berry-app    symlink to the above, for Claude Code
```

## Prototype

Open `prototype/channel-ideas.html` in a browser: six channel-specific ideas with his pixel face (`?variant=1..6`), using the channel's real subs and videos. `prototype/display-prototype.html` is round 1 (generic dashboards, `?variant=A..E`). Flip with ← →. "Live" mode calls the real API with a key you paste (kept in the tab only).

## Deploy

```sh
cp .env.example .env              # set AWTRIX_HOST
scripts/deploy.sh apps/<name>.ax  # needs curl + jq
```

The install name is the file name without `.ax` (`[A-Za-z0-9_-]{1,32}`). A compile error fails the script with the device's message and line.

## YouTube API key

Google Cloud console → new project → enable **YouTube Data API v3** → Credentials → API key. Restrict it to that API. Any Google account works. The free quota is 10,000 units/day; one stats read costs 1 unit.

On the TC001 the key sits in the app's settings in plain text and HTTPS isn't certificate-checked, so set a device login (AWTRIX → Settings) and use a key that can only read public YouTube data.

`subscriberCount` from the API is rounded down to 3 significant figures; views and video counts are exact.
