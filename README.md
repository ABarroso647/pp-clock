# conte_clock

Gamer House ping pong ladder sim for the **Ulanzi TC001** (32×8, ESP32) running
**[AWTRIX NG](https://blueforcer.github.io/awtrix-ng/)**.

One Berry script (`apps/pingpong.ax`) runs entirely on the clock: challenge ladder, rallies,
call-outs, scores, results and Alex's ice bath. Once installed it needs **no Wi-Fi, internet,
PC or server** — Wi-Fi is only for setting the clock up and installing/updating scripts.

**Full step-by-step guide (fresh clock, USB flash, Wi-Fi, sharing, troubleshooting): [USER.md](USER.md).**

## Quick start on a new TC001

1. **Flash AWTRIX NG once over USB** — use a USB-C **data** cable and Chrome/Edge on a
   desktop: <https://blueforcer.github.io/awtrix-ng/esp32/getting-started/flashing/> →
   **Fresh install** → pick the port → wait for **Done**. If it keeps beeping after Done,
   poke the back reset hole ~1 s. Details: [USER.md §1](USER.md#1-fresh-tc001-put-awtrix-ng-on-it-one-time-usb).
2. **Wi-Fi**: join the clock's hotspot `awtrixng-xxxxxx` (or its hostname), open
   `http://192.168.4.1`, enter a **2.4 GHz** Wi-Fi + password, Save → Reboot. It shows its
   real IP on the display. Details: [USER.md §2](USER.md#2-connect-the-clock-to-wi-fi).
3. **Install the app**: open `http://<clock-ip>` → **Scripts** tab → **+** → name `pingpong` →
   paste all of [`apps/pingpong.ax`](apps/pingpong.ax) → **Save**. Or from this repo:
   ```sh
   cp .env.example .env    # set AWTRIX_HOST=<clock-ip or hostname.local>
   scripts/deploy.sh apps/pingpong.ax
   ```
4. **Make it the only display** (optional):
   ```sh
   scripts/apps.sh only-pingpong
   ```

Settings appear in the web UI under **Apps → gear** on `pingpong`: `speed` (0.5–4, default 1)
and `curly` (Adam's curly hair, default on).

### Clock buttons

| Button | What it shows |
|---|---|
| **Left** | The **LADDER** standings banner (one scroll), then back to the match |
| **Right** | **All six** faces panning side to side for 5 s, then back to the match |
| **OK** | Dismisses the overlay and returns to the match; otherwise passes through to AWTRIX |

The match pauses while an overlay is up (so no point is lost) and resumes exactly where it
was. Press Left/Right again to switch overlay; OK or the timeout ends it.

## Easy commands

Needs `curl` and `jq`, and a `.env` file with `AWTRIX_HOST=` (and `AWTRIX_AUTH=user:pass` if
AWTRIX authentication is enabled):

| Command | What it does |
|---|---|
| `scripts/apps.sh only-pingpong` | Show only the ping pong ladder (hides Time, Date, Temperature, Humidity, Battery) |
| `scripts/apps.sh all` | Turn the other apps back on: clock → date → temperature → humidity → battery → pingpong rotation |
| `scripts/apps.sh status` | Print which apps are enabled plus `currentApp`, fps and battery |
| `scripts/deploy.sh apps/pingpong.ax` | Install a new copy of the script, check for compile errors, pin it and print the panel |
| `node verifier/verify.js` | Run the parity verifier (Berry app vs JS prototype) |

Updating `pingpong` in place can return **HTTP 507 not enough memory** because AWTRIX keeps the
old compiled script while uploading the new one. Delete the old script first
(`curl -X DELETE http://$AWTRIX_HOST/api/v1/apps/pingpong`), deploy again, then re-run
`scripts/apps.sh only-pingpong`. See [USER.md §3](USER.md#updating-the-app).

## Sharing with Alex

Put the repo link, clock hostname (`pp-clock.local`), current IP, Wi-Fi name/password (if he
uses your clock) and any AWTRIX login in a shared 1Password item — nothing secret goes in the
repo; `.env` is gitignored. If Alex has his own TC001, he flashes AWTRIX NG once, joins his
2.4 GHz Wi-Fi for setup, installs `apps/pingpong.ax`, and then the app runs offline on his
clock. See [USER.md §4](USER.md#4-sharing-with-alex--1password).

## Verifier — `node verifier/verify.js`

Compares `apps/pingpong.ax` against [`prototype/pingpong-sim.html`](prototype/pingpong-sim.html)
exactly:

- host Berry built with the TC001's single-precision float config (first run clones/builds
  pinned `berry-lang/berry`) + AWTRIX drawing stubs that reject non-integer pixel coords;
- JS prototype in a Node `vm` with a minimal DOM stub and the same xorshift32 PRNG;
- **568 full 32×8 framebuffers** (every move × both players, clip/edge/roll/net/long-miss
  variants, all heads/paddles, scores/deuce/adv, banners/marquee, every call-out string, all
  ice-bath phases);
- seeded frame-by-frame pixel hashes, scene kinds and final ladder state over multi-minute
  simulation runs, plus a forced Alex loss through `result → ice bath → ladder`;
- the prototype's own **109/109** self-tests.

Exits `0` with `PASS`, otherwise names the first differing pixel/frame. Berry build cache is
`verifier/.build/` (gitignored).

## Layout

```text
apps/pingpong.ax              Berry app installed on the TC001
prototype/pingpong-sim.html   browser prototype (source of truth for the port)
prototype/*                   earlier design prototypes
verifier/                     parity verifier (Node + host Berry)
scripts/deploy.sh             install/pin/read back over the LAN API
scripts/apps.sh               only-pingpong / all / status rotation helper
USER.md                       full setup, sharing and troubleshooting guide
.env.example                  AWTRIX_HOST / AWTRIX_AUTH template
.agents/, .claude/            AWTRIX Berry skill (project-local)
```
