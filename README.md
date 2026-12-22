# conte_clock

Gamer House ping pong ladder sim for the **Ulanzi TC001** (32×8, ESP32) running
**[AWTRIX NG](https://blueforcer.github.io/awtrix-ng/)**.

One Berry script (`apps/pingpong.ax`) runs entirely on the clock: challenge ladder, rallies,
call-outs, scores, results and Alex's ice bath. Once installed it needs **no internet, PC or
server** — Wi-Fi is only for the clock's web UI and for installing/updating scripts.

**Full step-by-step guide + troubleshooting: [USER.md](USER.md).**

## Using the clock (for Alex / anyone on the same Wi-Fi)

The clock is already set up with AWTRIX NG and the ping pong app — using it needs no USB
cable, no flashing and no install step.

1. Connect your phone/laptop to the **same Wi-Fi network** as the clock (any 2.4 GHz or
   dual-band network works; the app only needs the local network).
2. Open **`http://pp-clock.local`** in a browser. If `.local` doesn't resolve, use the
   clock's current LAN IP — check your router's device list for hostname `Pp-clock`, or
   power-cycle the clock and read the IP it flashes on the display for a few seconds.
   (The saved IP is in 1Password; DHCP can change it.)
3. The app plays on its own. The web UI is only needed for settings or switching other
   clock apps back on.

**Buttons on top of the clock:**

| Button | What it does |
|---|---|
| **Left** | Switches to the **ladder loop**: the **LADDER** standings in rank order, then each player's **score breakdown** in rank order (win% card, then record card), repeating |
| **Right** | Switches to the **people loop**: all six faces bouncing/panning **in current ladder order** |
| **OK (short press)** | If an overlay is showing, closes it and resumes the game; otherwise opens the **battery + temperature** view (1.5 s each, looping) |

- While the leaderboard or people view is showing, the match **sits paused** at the current
  point until you press **OK** — there's nothing to wait for.
- Right **people loop**: all six faces pan left/right in current ladder order until OK.
- Middle short press **sensors view**: battery (1.5 s), then temperature (1.5 s), looping every
  3 s until OK. Battery icon is green ≥50%, yellow 20–49%, red <20%; text shows e.g. `71%`.
  Temperature shows one decimal, e.g. `27.8°C` (read from the TC001's built-in sensor inside the
  case, not a room thermometer — LEDs/ESP32/battery warm it, so it often reads ~30 °C+ even in a
  cooler room). Both values refresh about once a second.
- Left **ladder loop**: the scrolling LADDER banner in rank order, then 12 breakdown cards in
  rank order (win% then record per player, 1.5 s each, 18 s), repeating.
- Holding the middle button belongs to AWTRIX firmware: after 0.5 s it opens the device menu
  (or ends an `@ondemand` script). With no `@ondemand` scripts installed the menu shows
  `empty`; the app cannot override the held gesture. The app's battery/temperature view is on a
  short press.
- Between matches the clock goes straight into the next match banner; the ladder/breakdown
  aren't shown automatically — press **Left** whenever you want them.
- Settings: web UI → **Apps** → gear on `pingpong` → `speed` (0.5–4, default 1), `curly`
  (Adam's curly hair, default on) and the **Screen schedule** group (below).

**Screen schedule (off at night):** web UI → **Apps** → gear on `pingpong` → switch on **Turn the
screen off at night** and set the off/on hour and minute (default off 23:00, on 08:00; times may
cross midnight; equal times = never off). The screen goes dark at the off time and lights up at
the on time; the match pauses while it's dark. Pressing any button (or the **Power** switch on
the web UI Dashboard) wakes it early, and it stays on until the next off time.
Uses the clock's own time: check **Settings → Time zone** in the web UI if it switches an hour off.
Only runs while the `pingpong` app is enabled.

The clock already has its setup done. If a "Fresh install"/flash were run on it, that replaces
its Wi-Fi settings, settings and all scripts (including `pingpong`) with a clean system —
it isn't part of using or updating the app.

## Wi-Fi guide

The app works on the clock with no Wi-Fi/internet; Wi-Fi is only for the AWTRIX NG web UI
(`http://pp-clock.local`) and installing/updating scripts.

**Home Wi-Fi already saved:**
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
     and correct the Wi-Fi entry (AWTRIX retries every 30 s while nobody is on the hotspot).
   - A new router/network is fine: the app needs no internet; only this setup needs the new
     2.4 GHz network.

**If the display scrolls `WiFi` then `192.168.4.1`:** that's the Ulanzi *factory* firmware setup
screen, not AWTRIX NG. Stop there and ask Adam — don't enter Wi-Fi details into it.

## Sharing with Alex (1Password)

Nothing secret goes in GitHub. The clock's name `pp-clock` (`http://pp-clock.local`) is just a
local mDNS hostname — safe to put in the README/1Password. Your home Wi-Fi name/password and
the clock's LAN IP aren't needed by Alex or the repo: the IP changes by network/DHCP, and the
clock can be set up on any 2.4 GHz Wi-Fi by whoever has physical access to it (see below).

A 1Password item shared with Alex needs only:

- **Repo:** https://github.com/ABarroso647/conte_clock
- **Clock name/hostname:** `pp-clock` → open `http://pp-clock.local` on the same Wi-Fi as the clock
- **AWTRIX login:** only if you enable authentication in AWTRIX Settings. It is off right now,
  so anyone connected to the same LAN as the clock can open its web UI.

### Connecting the clock to a new Wi-Fi network (e.g. Alex's place)

The app itself needs no internet; Wi-Fi is only for the web UI. The clock stores one Wi-Fi
network at a time, so moving it to another house means entering that house's network once:

1. Power the clock on. If it can't reach the saved Wi-Fi it shows `AP MODE` after ~15 s and opens
   its setup hotspot: **`pp-clock`** (or `awtrixng-xxxxxx` if the name was never set), no password.
2. Join that hotspot and open **`http://192.168.4.1`**.
3. Choose/enter that house's **2.4 GHz** Wi-Fi and password, keep hostname `pp-clock`,
   **Save** → **Reboot now**.
4. Rejoin the house Wi-Fi. The clock shows its new IP briefly on the display; open
   `http://pp-clock.local` (or that IP) to reach its web UI. No repo/IP update is needed — the
   name stays `pp-clock` on whatever Wi-Fi it joins.
5. Moving it back later is the same steps for the other network.

If `.local` doesn't resolve on a particular network, check the router's device list for
`Pp-clock` or power-cycle the clock to read the IP it flashes at boot.

## How it plays

- **Not a fixed match order.** Before every match the app picks a legal challenge: someone
  challenges the player exactly one place above them, weighted by how often each person
  challenges (Allen plays most, then Adam, Max, Alex, Adrian, Cameron). Allen goes straight
  back up after a win 90% of the time; Adam and Allen practice against each other 20% of the
  time (practice doesn't move the ladder). A loser can't challenge the same winner in the very
  next match.
- Each match is simulated point by point from the players' movesets/serves/shot rolls
  (games to 11, win by 2, serve changes every 2 points, walls allowed). **Sides are drawn at
  random each match; the challenger serves first.** Winning a challenge swaps the two players
  on the ladder; a winner's name/score banner and call-outs play, and an Alex loss triggers the
  ice bath.
- **Persistent win/loss totals.** Every completed match (practice included) increments each
  player's wins/losses and saves them to the AWTRIX app store, so totals survive reboots. The
  **Left** ladder loop cycles breakdown cards after its LADDER banner, in current **ladder
  rank order**: a win% card with a 3-letter scoreboard label (`ALX`, `MAX`, `ADM`, `ALN`,
  `ADR`, `CAM`; name in player colour, floored integer % in yellow), then a record card
  (wins green, losses red). Below 1,000 the
  record shows exact `62W 18L`; at 1,000+ it switches to compact `K` (`1.0K`, `12K`, `150K`)
  and `M` at 1,000,000+ (W/L letters dropped when abbreviated), sized to fit 32px statically —
  nothing scrolls. Counts are 64-bit integers with no cap or overflow. The ladder order, last
  result and next-match block still live in RAM only, so rebooting/re-uploading resets the
  ladder (Alex, Max, Adam, Allen, Adrian, Cameron) to the initial order; deleting/reinstalling
  the app or a clock reset may also clear the stored totals.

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
(`curl -X DELETE http://$AWTRIX_HOST/api/v1/apps/pingpong`), reboot the clock to defragment
(`POST /api/v1/device/reboot`), upload the new file, then run `scripts/apps.sh only-pingpong`.
Reinstalling resets the in-memory ladder and the `speed`/`curly` settings to defaults.

## Verifier — `node verifier/verify.js`

Compares `apps/pingpong.ax` against [`prototype/pingpong-sim.html`](prototype/pingpong-sim.html):

- runs the app in a host Berry interpreter built with the TC001's single-precision float
  config (first run clones/builds pinned `berry-lang/berry`) and AWTRIX drawing/sensor stubs
  that reject non-integer pixel coords;
- runs the JS prototype in a Node `vm` with a minimal DOM stub and the same xorshift32 PRNG;
- compares **666 full 32×8 framebuffers** (every move × both sides, clip/edge/roll/net/long-miss
  variants, heads/paddles, scores/deuce/adv, banners/marquee, all call-outs, ice-bath phases,
  lineup panning, people/battery/temperature/static stats pages including K/M boundary cards,
  zero stats, and one-year uptime cases at 31,536,000,000 ms);
- compares seeded frame-by-frame pixel hashes, scene kinds, final ladder state and win/loss
  totals over multi-minute simulation runs (including a run starting at 1-year uptime),
  reloads the Berry app from the store to verify persisted totals and formatted stat strings,
  checks compact-count formatting boundaries, plus a forced Alex loss through
  `result → ice bath → next match`;
- checks clock buttons (left loops ladder → breakdown, right loops people faces in ladder
  order, middle press opens battery/temperature sensors or closes the overlay, all cycle
  wraps, match paused);
- checks the screen schedule (off/on across midnight and within a day, manual wake sticks until
  the next switch time, no change before the clock knows the time, match clock paused while dark,
  any button wakes a dark screen without opening an overlay);
- checks the prototype's **112/112** self-tests (including random sides, challenger-first-serve,
  and stats formatting/fit invariants).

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
