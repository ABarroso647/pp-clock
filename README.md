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
- Settings: web UI → **Apps** → gear (**⚙**) on `pingpong` → `speed` (0.5–4, default 1), `curly`
  (Adam's curly hair, default on) and the **Screen schedule** group (below).

### Turn the screen off at night

1. Open `http://pp-clock.local` → **Apps** tab → tap the **⚙** on the `pingpong` row.
2. Open **Screen schedule** and switch on **Turn the screen off at night**.
3. Enter the times on the **24-hour clock**, then **Save**:

| You want | Off hour : minute | On hour : minute |
|---|---|---|
| Dark 11 pm → 8 am (default) | `23` : `0` | `8` : `0` |
| Dark 12:30 am → 7 am | `0` : `30` | `7` : `0` |
| Dark 9 am → 5 pm | `9` : `0` | `17` : `0` |

- The screen goes dark at the off time and comes back at the on time. The match pauses while
  it's dark and carries on where it was.
- **Wake it early:** press any button. It stays on until the next off time. (That press only
  wakes it; it doesn't open the ladder or people view.) The **Power** switch on the web UI
  Dashboard also works, both ways.
- **Stop using it:** switch **Turn the screen off at night** off and **Save**; the screen comes on.
- Same off and on time = never dark. Only the LEDs go off: Wi-Fi and `pp-clock.local` keep working.
- If it switches an hour early or late, fix the clock's **time zone** in the web UI settings.
  It needs the clock to know the time (from the internet), and the `pingpong` app switched on.

The clock already has its setup done. If a "Fresh install"/flash were run on it, that replaces
its Wi-Fi settings, settings and all scripts (including `pingpong`) with a clean system —
it isn't part of using or updating the app.

## Updating the app (from a phone)

Do this on a phone or laptop on the **same Wi-Fi as the clock**.

1. **Copy the new code:** open **<https://abarroso647.github.io/conte_clock/>** and tap
   **Copy code**. The page always holds the latest version that passed the verifier, and says
   when it was updated.
2. Open `http://pp-clock.local` → **Scripts** tab → tap `pingpong`.
3. Tap in the code box → **Select all** → delete until the box is **empty**.
4. Paste **once**. Check:
   - first line is `# @name    Ping Pong Ladder`
   - last line is `return PingPong()`, and it's there only once
   - the size bar under the box shows about **28 KB** (about 57 KB = pasted twice: go back to step 3)
5. Tap **Save**.

The game restarts with the new code within a second or two. The win/loss totals and settings stay;
the ladder order goes back to its starting order (it always does on a restart).

**If Save says *not enough memory*:** the clock's memory is too broken up after running a long
time. Restart it: hold **Left + Right** on top for ~3 s to switch it off, then again to switch it
on (unplugging alone doesn't restart it; the battery keeps it running). When the game shows, do
steps 2–5 again.

**Do not delete the script to update it.** Deleting `pingpong` also erases the win/loss totals and
settings. Only if Save still fails right after a restart, delete `pingpong`, make a new script
named exactly `pingpong`, paste, Save, and switch it on in the **Apps** tab; the totals start
again from zero.

If the screen shows red `ERR:pingpong`, the error message is next to `pingpong` in the
**Scripts** tab: send it to Adam.

## Putting the clock on a Wi-Fi (new house, new router, new password)

The clock remembers **one** Wi-Fi at a time. The game itself needs no internet; Wi-Fi is for
opening `http://pp-clock.local`, updating the app, and getting the time for the screen schedule.

**Already on the right Wi-Fi?** Nothing to do: join that Wi-Fi on your phone and open
`http://pp-clock.local`.

**You need:** the Wi-Fi name and password. It must be a **2.4 GHz** network (most routers have
one; a 5 GHz-only network won't work).

1. **Turn the clock on at the new place.** After about 15 seconds it notices it can't reach its
   old Wi-Fi and shows **`AP MODE`**.
2. **On your phone, go to Wi-Fi settings and join `pp-clock`** (no password; it may be called
   `awtrixng-` plus 6 letters/numbers instead). If the phone says "no internet", stay connected.
3. **A setup page may pop up by itself. If not, open a browser and go to `http://192.168.4.1`**
   (type the `http://`). This address only exists while you're on the clock's own `pp-clock`
   network.
4. **Tap Scan, pick the house Wi-Fi, type its password.** Leave the hostname as `pp-clock`.
   Tap **Save**, then **Reboot now**.
5. **Switch your phone back to the house Wi-Fi.**
6. **Watch the clock:** as it starts it shows its address for a few seconds (like
   `192.168.X.XX`), then the game. Open **`http://pp-clock.local`**; if that doesn't load, type
   the address it showed (`http://192.168.X.XX`).

Nothing in the repo or 1Password needs changing: the name stays `pp-clock` on any Wi-Fi.
Moving it back later is the same steps for the other network.

| If you see | Do this |
|---|---|
| `AP MODE` again after **Reboot now** | Wrong password or a 5 GHz-only network. Join `pp-clock` again and redo step 4 |
| No `pp-clock` network on the phone | Wait a minute and refresh the Wi-Fi list. If the clock shows the game and an address instead, it already found a saved Wi-Fi |
| `pp-clock.local` won't open | Some Android phones and guest networks don't support `.local` names. Use the address the clock shows when it starts (unplug and replug it to see it again), or find `Pp-clock` in the router's device list |
| The display scrolls `WiFi` then `192.168.4.1` | That's the original Ulanzi firmware, not this clock's setup. Stop and ask Adam; don't enter Wi-Fi details into it |
| The screen schedule is an hour off | Fix the time zone in the web UI settings |

## Sharing with Alex (1Password)

Nothing secret goes in GitHub. The clock's name `pp-clock` (`http://pp-clock.local`) is just a
local mDNS hostname — safe to put in the README/1Password. Your home Wi-Fi name/password and
the clock's LAN IP aren't needed by Alex or the repo: the IP changes by network/DHCP, and the
clock can be set up on any 2.4 GHz Wi-Fi by whoever has physical access to it (see below).

A 1Password item shared with Alex needs only:

- **Repo:** https://github.com/ABarroso647/conte_clock
- **Clock name/hostname:** `pp-clock` → open `http://pp-clock.local` on the same Wi-Fi as the clock
- **Update page:** https://abarroso647.github.io/conte_clock/ (Copy code button, see
  [Updating the app](#updating-the-app-from-a-phone))
- **AWTRIX login:** only if you enable authentication in AWTRIX Settings. It is off right now,
  so anyone connected to the same LAN as the clock can open its web UI.

To move the clock to another house, see
[Putting the clock on a Wi-Fi](#putting-the-clock-on-a-wi-fi-new-house-new-router-new-password).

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
| `node scripts/build_site.js` | Build the update page into `_site/` (open `_site/index.html` to preview) |

The web UI **Apps** tab does the same toggles visually (switch apps on/off, drag order).

**Publishing the update page:** every push to `main` runs `.github/workflows/pages.yml`: the
verifier, then `scripts/build_site.js`, then GitHub Pages. A failing verifier keeps the previous
page up. One-time setup (repo must be public, or on a paid plan): **Settings → Pages → Source:
GitHub Actions**.

**Updating `pingpong` from the repo:** replace in place (same as the phone steps above;
replacing keeps the saved totals and settings):

```sh
scripts/deploy.sh apps/pingpong.ax
```

On `507 not enough memory`, reboot to defragment the memory and deploy again:

```sh
curl -X POST "http://$AWTRIX_HOST/api/v1/device/reboot"   # wait ~20 s for the game to show
scripts/deploy.sh apps/pingpong.ax
```

A `507` right after a reboot means it really doesn't fit. Only then
`curl -X DELETE http://$AWTRIX_HOST/api/v1/apps/pingpong` (erases totals and settings), reboot,
deploy and `scripts/apps.sh only-pingpong`.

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
prototype/stats-samples.html  stats breakdown card samples (ladder loop cards)
prototype/stats-mock.svg      stats card mockup
verifier/                     parity verifier (Node + host Berry)
scripts/deploy.sh             install/pin/read back over the LAN API
scripts/apps.sh               only-pingpong / all / status rotation helper
scripts/build_site.js         builds the update page (site/index.html + the app) into _site/
site/index.html               update page template: Copy code button + steps
.github/workflows/pages.yml   verify, build and publish the update page on push to main
USER.md                       full setup, sharing and troubleshooting guide
.env.example                  AWTRIX_HOST / AWTRIX_AUTH template
.agents/, .claude/            AWTRIX Berry skill (project-local)
```
