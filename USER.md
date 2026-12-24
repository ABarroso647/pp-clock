# Gamer House Ping Pong Ladder — setup & sharing guide

A self-contained Berry app for the **Ulanzi TC001** (32×8 LED matrix, ESP32) running
**AWTRIX NG**. It plays an endless ping pong challenge ladder between the six of you and
draws everything on the clock itself. Once installed, **it needs no Wi-Fi, internet, PC or
server** — Wi-Fi is only used to reach the clock's web UI and to install/update scripts.
Repo: https://github.com/ABarroso647/conte_clock

To use the clock we already set up, no USB, flashing or install step is needed: connect to
the same Wi-Fi and follow **Section 2 (Wi-Fi)**; what Alex does is in **Section 4**. (Section 1
is for a separate brand-new/factory TC001 that isn't already running AWTRIX NG.) Running a
"Fresh install" on a clock replaces its Wi-Fi settings, settings and all scripts including
`pingpong` with a clean system.

---

## 1. For a separate brand-new/factory TC001

This is for a different clock that doesn't already run AWTRIX NG. You need a USB-C **data**
cable (the charge-only cable in the box may not show up as a port) and a desktop browser
**Chrome, Edge or Opera**.

1. Plug the clock into the computer with the USB-C data cable.
2. Open <https://blueforcer.github.io/awtrix-ng/esp32/getting-started/flashing/>.
3. Click **Fresh install** → pick the clock's serial port (`COMx` on Windows, e.g.
   `USB-SERIAL CH340 (COM3)`) → wait for **Done**.
   - No port listed? Try another data cable. On Windows check **Device Manager → Ports
     (COM & LPT)** for `USB-SERIAL CH340`; install the CH340/CH341SER driver if missing.
   - The buzzer beeps while writing — normal.
   - Fallback command line (Windows): download `usb-awtrix-ng-4mb.bin`, then
     `python -m esptool --chip esp32 --port COM5 --baud 460800 write_flash 0x0 usb-awtrix-ng-4mb.bin`.
     Do **not** write at 921600 on a TC001. Must finish with `Hash of data verified.`
4. After **Done. AWTRIX NG is booting**, if the clock just keeps beeping continuously
   (buzzer pin floating in bootloader mode): press a paperclip into the **reset hole on
   the back** for ~1 s and release. The beep stops and it boots into AWTRIX NG.
   Unplugging/replugging USB alone may not clear it because the battery keeps the board
   powered. The buttons don't work while it is stuck in bootloader mode — that is normal.
   - On/off manually: hold **Left + Right** buttons (top, the two outer ones) for ~3 s.
   - Reset: paperclip in the back reset hole.
   - Battery: 4400 mAh (~5 h); leave it on a 5 V USB-C charger for permanent use.

## 2. Wi-Fi guide (using the clock / changing networks)

**Normal use — the clock is already on your home Wi-Fi:**
1. Join your phone/laptop to the **same Wi-Fi** as the clock (2.4 GHz or dual-band; the app
   itself needs no internet, only the local network for the web UI).
2. Open **`http://pp-clock.local`** or the clock's current LAN IP (e.g. `192.168.X.XX`).
   - If `.local` doesn't resolve, check the router's device list for hostname `Pp-clock` or
     power-cycle the clock — it shows its IP on the display for a few seconds at boot.
   - You can optionally reserve that IP in your router so it doesn't change.

**Clock shows `AP MODE` (new network/router, reset, or wrong Wi-Fi password):**
1. The clock opened its setup hotspot — join it from a phone/laptop: `awtrixng-xxxxxx`
   (or the hostname you gave it, e.g. `pp-clock`). It has no password.
2. Open **`http://192.168.4.1`** — this is the clock's temporary setup address, *not* its
   normal network IP.
3. On the AWTRIX NG setup page: pick your **2.4 GHz** Wi-Fi with **Scan**, enter the
   password, optional hostname `pp-clock`, **Save** → **Reboot now**.
4. Rejoin your home Wi-Fi. The clock connects and briefly displays its real IP (like
   `192.168.X.XX`). Open `http://pp-clock.local` or that IP.
   - Still `AP MODE` = wrong password, 5 GHz-only network, or router off. Rejoin the hotspot
     (the clock retries every 30 s while nobody is on the hotspot) and correct it.
   - Moving to another house/network: same steps; the app needs no internet, only setup/web
     UI need a 2.4 GHz network.

**Factory-firmware look-alike:** if the display scrolls `WiFi` then `192.168.4.1`, that is the
original Ulanzi firmware setup screen, not AWTRIX NG — ask Adam for help; that screen isn't
part of the AWTRIX NG clock.

**Buttons:** On/off manually = hold **Left + Right** (top outer buttons) ~3 s. Reset =
paperclip in the back reset hole ~1 s. Battery = 4400 mAh (~5 h); leave it on a 5 V USB-C
charger for permanent use.

## 3. Install the ping pong app

**From the web UI (easiest):**

1. Open `http://<clock-ip>` or `http://<hostname>.local` in a browser.
2. **Scripts** tab → **+** → name it `pingpong` → paste the whole contents of
   [`apps/pingpong.ax`](apps/pingpong.ax) → **Save**.
3. It joins the rotation. If the panel shows red `ERR:`, the compiler/runtime message is
   shown next to the script in the Scripts tab.

**Or from this repo over the LAN (needs `curl` and `jq`):**

```sh
cp .env.example .env        # set AWTRIX_HOST=<clock-ip or hostname.local>
scripts/deploy.sh apps/pingpong.ax
```

`deploy.sh` uploads the script, fails if the compile response has an error, pins it on the
panel and prints the live pixels. `.env` is gitignored — never commit credentials.

### Make the ping pong sim the only display

In the web UI **Apps** tab, switch off `Time`, `Date`, `Temperature`, `Humidity`,
`Battery` and leave only `pingpong` on. From this repo (with `.env` set) it is one command:

```sh
scripts/apps.sh only-pingpong
```

### Turn the clock / other apps back on

Web UI **Apps** tab: flip the switches back on (drag to reorder). Or from this repo:

```sh
scripts/apps.sh all       # restores Time, Date, Temperature, Humidity, Battery + pingpong rotation
scripts/apps.sh status    # prints enabled apps + currentApp, fps, battery
```

(Under the hood these call `PUT /api/v1/apps/order`; see `scripts/apps.sh`.)

### Clock buttons

- **Left** (top left): switches the clock to the **ladder loop** — the LADDER standings banner
  in rank order, then 12 breakdown cards in rank order (win% then record per player, 1.5 s
  each), repeating.
- **Right** (top right): switches the clock to the **people loop** — all six faces panning in
  current ladder order until OK.
- **OK** (middle, short press): if an overlay is showing, closes it and resumes the game from the
  exact paused point; otherwise opens the **battery + temperature** view — battery icon + % page
  (1.5 s), then thermometer icon + temperature page (1.5 s, one decimal °C from the TC001's
  built-in sensor, e.g. `27.8°C`), looping every 3 s. Battery colours: green ≥50%, yellow 20–49%,
  red <20%.
- **Holding OK** belongs to AWTRIX firmware: after 0.5 s it opens the clock's device menu (or
  ends an `@ondemand` script). With no `@ondemand` scripts installed it shows `empty`; scripts
  cannot override the held middle gesture. (Optional: `Block buttons` in AWTRIX settings keeps
  the menu closed.)

While the leaderboard or people loop is on, the match **sits paused** at the current point
until OK — there's nothing to wait for. Between matches the next match banner starts
immediately; the ladder is only shown via Left. No fixed match order.

**Win/loss stats persist:** every completed match (practice included) updates each player's
wins/losses in the AWTRIX app store, so totals survive reboots. The Left ladder loop shows
breakdown cards in rank order using 3-letter scoreboard labels (`ALX`, `MAX`, `ADM`, `ALN`,
`ADR`, `CAM`): `NAME win%` (floored whole percent in yellow, no bar, centered), then wins green
/ losses red: exact `62W 18L` below 1,000, compact `K` from 1,000 (`1.0K`, `12K`, `150K`) and
`M` from 1,000,000. Records fit 32px statically and never scroll. The ladder order, last result and next-match block are RAM-only and reset on
reboot/re-upload; deleting/reinstalling the app or a clock reset may clear stored totals.

### Settings

Web UI → **Apps** → gear on the `pingpong` row:

| Setting | Default | Meaning |
|---|---|---|
| `speed` | `1` | Simulation speed, 0.5–4 |
| `curly` | on | Adam's curly hair ("back then"); off = buzzcut |
| `sched` | off | **Turn the screen off at night** (group *Screen schedule*) |
| `off_h` / `off_m` | `23` / `0` | Screen off time (hour 0–23, minute 0–59) |
| `on_h` / `on_m` | `8` / `0` | Screen on time; may be earlier than the off time (crosses midnight). Same as off = never off |

With the schedule on, the screen darkens at the off time and lights at the on time, using the
clock's own time and time zone. The match pauses while it's dark. Press any button (or the web UI
Dashboard **Power** switch) to wake it early; it stays on until the next off time.

### Updating the app

Replace the script in place; **don't delete it**. Deleting `pingpong` erases its saved win/loss
totals and settings, while replacing it keeps them.

1. Open <https://abarroso647.github.io/conte_clock/> and tap **Copy code** (latest verified
   version; published from `main` by GitHub Actions).
2. Web UI **Scripts** → `pingpong` → select all, delete until the box is empty, paste **once**
   (size bar about 28 KB, ends with a single `return PingPong()`) → **Save**. Or from the repo:
   `scripts/deploy.sh apps/pingpong.ax`.

`507 not enough memory`: saving needs free memory in one piece (about 4 KB plus the ~28 KB
script), which a clock that has run for a while may not have. Restart it (hold **Left + Right**
~3 s off, then again on; unplugging alone doesn't restart it because of the battery; or
`curl -X POST http://<clock-ip>/api/v1/device/reboot`), wait until the game shows and save
again. Last resort only: delete `pingpong`, reboot, install it as a new script and switch it on
in **Apps** (totals and settings start over). "Source over 54,328 bytes" means the code was
pasted twice.

---

## 4. Sharing with Alex / 1Password

Nothing secret belongs in the repo. The clock's name `pp-clock` (`http://pp-clock.local`) is a
local mDNS hostname — safe to put in GitHub/1Password. Your home Wi-Fi name/password and the
clock's LAN IP aren't needed by Alex or the repo (the IP depends on DHCP/network, and the clock
is set up on whatever 2.4 GHz Wi-Fi it's near — see below).

Put one 1Password item in a vault shared with Alex:

- **Repo:** https://github.com/ABarroso647/conte_clock
- **Clock name:** `pp-clock` → open `http://pp-clock.local` when your device is on the same Wi-Fi as the clock
- **Update page:** https://abarroso647.github.io/conte_clock/ → **Copy code** (see section 3)
- **AWTRIX login:** username/password only if you enable authentication in AWTRIX Settings. It is
  off right now, so anyone on the clock's LAN can open its web UI.

`.env` stays on the machine and is gitignored; the Berry script contains no credentials. No
GitHub repository/action secrets are needed — deployment runs on the local LAN, not in the cloud.

### What Alex does with the clock (no flashing, no install)

The clock is already set up; using it takes no USB, flashing or install step.

1. Join the same Wi-Fi as the clock (the network the clock is currently configured for).
2. Open `http://pp-clock.local` on a browser, or use the current IP shown on the clock's display
   at boot / listed as `Pp-clock` in the router if `.local` doesn't resolve.
3. The game runs on its own. Top buttons: Left = ladder loop → each person's score breakdown,
   Right = people faces panning in current ladder order, Middle short press = battery +
   temperature (or close the overlay and resume the game).
4. Settings are in the web UI under Apps → gear on `pingpong` (or ask Adam).

### Connecting the clock to a new Wi-Fi (e.g. Alex's house)

The app itself needs no internet; the clock saves one Wi-Fi network at a time:

1. Power the clock on. If it can't reach the saved network it shows `AP MODE` after ~15 s and opens
   its setup hotspot: **`pp-clock`** (or `awtrixng-xxxxxx` if unnamed), no password.
2. Join that hotspot and open **`http://192.168.4.1`**.
3. Pick that house's **2.4 GHz** Wi-Fi, enter the password, keep hostname `pp-clock`,
   **Save** → **Reboot now**.
4. Rejoin the house Wi-Fi. The clock flashes its new IP briefly on the display; open
   `http://pp-clock.local` (or that IP) to reach the web UI. The name stays `pp-clock` on any
   Wi-Fi, so nothing in the repo/1Password needs changing.
5. Moving it to another house later uses the same setup step for that network.

Using the clock from a different house than the clock is on would need a VPN into that LAN —
AWTRIX is LAN-only by default.

## 5. Verifier (optional, for development)

```sh
node verifier/verify.js
```

Builds a host Berry interpreter with the TC001's single-float numeric config (first run
clones `berry-lang/berry`, pinned) and compares the Berry app against
`prototype/pingpong-sim.html`: 666 full 32×8 framebuffers for every move/player/score/callout/ice-bath/people/battery/
temperature scene, plus seeded frame-by-frame simulation runs, button-loop checks and ladder state. Exits `PASS`
or shows the first differing pixel/frame.

## 6. Troubleshooting quick table

| Symptom | Fix |
|---|---|
| Display shows `WiFi` then `192.168.4.1`, page says "WiFi data saved…" | Factory Ulanzi firmware (not AWTRIX NG) — ask Adam for help; that page isn't part of the AWTRIX NG clock. |
| Continuous high-pitched beep after flashing, buttons dead | Still in bootloader: paperclip into back reset hole ~1 s; close flasher tab; unplug/replug USB. |
| Flasher can't find port | Use a USB **data** cable; install CH340 driver; check Device Manager → Ports. |
| `AP MODE` after Wi-Fi save | Wrong password or 5 GHz-only network; use a 2.4 GHz SSID and rejoin `awtrixng-xxxxxx`. |
| Red `ERR:` frame | Read the message next to the script in **Scripts** tab and send it back. |
| HTTP 507 / "not enough memory" on script save | Reboot the clock, then save over the existing script right away; don't delete it (that erases the totals). See section 3 "Updating the app". |
| Web UI unreachable at IP | DHCP changed it: check router list, use `http://pp-clock.local`, or power-cycle the clock to see the IP on the display. |
| Only want ping pong | Apps tab → switch off the built-ins (or use the API call in section 3). |
