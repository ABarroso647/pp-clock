# conte_clock

Gamer House ping pong ladder sim for the **Ulanzi TC001** (32×8, ESP32) running
**[AWTRIX NG](https://blueforcer.github.io/awtrix-ng/)**.

One Berry script (`apps/pingpong.ax`) runs entirely on the clock: challenge ladder, rallies,
call-outs, scores, results and Alex's ice bath. Once installed it needs **no internet, PC or
server** — Wi-Fi is only for the clock's web UI and for installing/updating scripts.

**Full step-by-step guide + troubleshooting: [USER.md](USER.md).**

## Using the clock (for Alex / anyone on the same Wi-Fi)

**Do not flash, factory-reset or run a "Fresh install" on this clock.** It already has
AWTRIX NG and the ping pong app; flashing it erases the Wi-Fi settings, all scripts including
`pingpong`, and our settings. No USB cable or install step is needed to use it.

1. Connect your phone/laptop to the **same Wi-Fi network** as the clock (it must have a
   2.4 GHz radio; the clock doesn't need internet, just the local network).
2. Open **`http://pp-clock.local`** in a browser. If `.local`/mDNS doesn't resolve, use the
   clock's LAN IP instead — check your router's device list for hostname `Pp-clock`, or
   reboot the clock and read the IP it flashes on the display for a few seconds.
   (The saved IP is in 1Password; DHCP can change it.)
3. The app plays on its own. You don't need to open the web UI unless you want settings or
   to switch other clock apps back on.

**Buttons on top of the clock:**

| Button | What it does |
|---|---|
| **Left** | Shows the **LADDER** standings banner (scrolls once), then back to the match |
| **Right** | Shows **all six faces** panning side-to-side for 5 s, then back to the match |
| **OK** | Dismisses the overlay and returns to the match; otherwise left to AWTRIX |

- The match pauses while an overlay is up and resumes at the same point.
- Between matches the clock goes **straight into the next match** — the ladder standings
  aren't scrolled automatically; press **Left** when you want to see them.
- Settings: web UI → **Apps** → gear on `pingpong` → `speed` (0.5–4, default 1) and `curly`
  (Adam's curly hair, default on).

## Wi-Fi guide

The app itself works on the clock with no Wi-Fi/internet; Wi-Fi is only for the AWTRIX NG
web UI (`http://pp-clock.local`) and installing/updating scripts.

**Normal use (home Wi-Fi already saved):**
- Join your usual home Wi-Fi, then open `http://pp-clock.local` or the clock's current IP.
- If the IP stopped working: DHCP gave the clock a new address. Find hostname `Pp-clock` in
  your router's device list, try `http://pp-clock.local`, or power-cycle the clock and note
  the IP it shows briefly on the display. Optionally reserve that IP in your router.

**Clock shows `AP MODE` (new Wi-Fi/network, router reset, or wrong password):**
1. On a phone/laptop, join the clock's open hotspot: `awtrixng-xxxxxx`, or the name you gave
   it (`pp-clock`). It has no password.
2. Open **`http://192.168.4.1`** — that is the clock's temporary setup address, not its usual IP.
3. In the AWTRIX NG setup page choose your **2.4 GHz** Wi-Fi (press **Scan**), enter the
   password, hostname `pp-clock`, **Save**, then **Reboot now**.
4. Rejoin your home Wi-Fi. The clock connects and shows its real IP (like `192.168.X.XX`) on
   the display for a few seconds. Open `http://pp-clock.local` or that IP.
   - Still `AP MODE` = wrong password, 5 GHz-only network, or router off. Rejoin the hotspot
     and fix the Wi-Fi entry (AWTRIX retries every 30 s while no one is on the hotspot).
   - A new router/network is fine: the app needs no internet; only this setup needs the new
     2.4 GHz network.

**If the display scrolls `WiFi` then `192.168.4.1`:** that's the Ulanzi *factory* setup screen,
not AWTRIX NG. Stop — don't configure it there; ask Adam (do not flash the clock).

## Sharing with Alex (1Password)

Nothing secret belongs in the repo. Put a 1Password item in a vault shared with Alex with:

- **Repo:** https://github.com/ABarroso647/conte_clock
- **Clock hostname:** `pp-clock.local` (same LAN; if `.local` doesn't resolve use the IP)
- **Clock IP:** current LAN IP, e.g. `192.168.X.XX` (DHCP may change it — see Wi-Fi guide)
- **Wi-Fi:** your network name and password if he'll connect to your Wi-Fi/clock
- **AWTRIX login:** username/password only if you enable authentication in Settings.
  It is off by default, so anyone on your LAN can open the clock web UI until you turn it on.

`.env` is local and gitignored; the Berry script contains no credentials. Alex uses the
clock through the same Wi-Fi/browser/buttons above — **no flashing and no separate install**.
Using it from his own house would need a VPN into your LAN (AWTRIX is LAN-only by default).

## How it plays

- **Not a fixed match order.** Before every match the app picks a legal challenge: someone
  challenges the player exactly one place above them, weighted by how often each person
  challenges (Allen plays most, then Adam, Max, Alex, Adrian, Cameron). Allen goes straight
  back up after a win 90% of the time; Adam and Allen practice against each other 20% of the
  time (practice doesn't move the ladder). A loser can't challenge the same winner in the very
  next match.
- Each match is simulated point by point from the players' movesets/serves/shot rolls
  (games to 11, win by 2, serve changes every 2 points, walls allowed). Winning a challenge
  swaps the two players on the ladder; a winner's name/score banner and call-outs play, and
  an Alex loss triggers the ice bath.
- **No persistent game totals are stored right now.** The ladder order, last result and the
  next-match block live in RAM only; rebooting or re-uploading the script resets everyone to
  the initial ladder (Alex, Max, Adam, Allen, Adrian, Cameron). Per-match win/loss totals and
  all-time scores aren't kept or displayed — say if you want those saved.

## Easy commands (owner machine / repo)

Needs `curl` and `jq`, plus `.env` with `AWTRIX_HOST=` (and `AWTRIX_AUTH=user:pass` if enabled):

| Command | What it does |
|---|---|
| `scripts/apps.sh only-pingpong` | Show only the ping pong ladder (hides Time, Date, Temperature, Humidity, Battery) |
| `scripts/apps.sh all` | Turn the other apps back on: clock → date → temperature → humidity → battery → pingpong rotation |
| `scripts/apps.sh status` | Print which apps are enabled plus `currentApp`, fps and battery |
| `scripts/deploy.sh apps/pingpong.ax` | Upload the script, check for compile errors, pin it and print the panel |
| `node verifier/verify.js` | Parity verifier (Berry app vs JS prototype) |

The web UI **Apps** tab does the same toggles visually (switch apps on/off, drag order).

**Updating `pingpong`:** replacing the script in place can return **HTTP 507 not enough
memory** because the old compiled copy is still loaded. Delete the old script first
(`curl -X DELETE http://$AWTRIX_HOST/api/v1/apps/pingpong`), deploy the new file, then run
`scripts/apps.sh only-pingpong`. If an upload still says 507, reboot the clock first. Reinstalling
the script resets the in-memory ladder and the `speed`/`curly` settings to defaults.

> **Flashing note:** only a brand-new/factory TC001 that is *not* already running AWTRIX NG
> would ever need USB flashing (then follow the official AWTRIX NG guide on that separate
> device). Never run Fresh install on the shared clock — it wipes Wi-Fi, settings and our app.
> For the old bootloader/reset/COM-port notes see [USER.md](USER.md).

## Verifier — `node verifier/verify.js`

Compares `apps/pingpong.ax` against [`prototype/pingpong-sim.html`](prototype/pingpong-sim.html):

- runs the app in a host Berry interpreter built with the TC001's single-precision float
  config (first run clones/builds pinned `berry-lang/berry`) and AWTRIX drawing stubs that
  reject non-integer pixel coords;
- runs the JS prototype in a Node `vm` with a minimal DOM stub and the same xorshift32 PRNG;
- compares **568 full 32×8 framebuffers** (every move × both sides, clip/edge/roll/net/long-miss
  variants, heads/paddles, scores/deuce/adv, banners/marquee, all call-outs, ice-bath phases,
  lineup panning);
- compares seeded frame-by-frame pixel hashes, scene kinds and final ladder state over
  multi-minute simulation runs, plus a forced Alex loss through `result → ice bath → next match`;
- checks clock button overlays (left banner / right lineup / OK dismiss / match paused);
- checks the prototype's **109/109** self-tests.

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
