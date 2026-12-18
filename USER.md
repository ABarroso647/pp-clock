# Gamer House Ping Pong Ladder — setup & sharing guide

A self-contained Berry app for the **Ulanzi TC001** (32×8 LED matrix, ESP32) running
**AWTRIX NG**. It plays an endless ping pong challenge ladder between the six of you and
draws everything on the clock itself. Once installed, **it needs no Wi-Fi, internet, PC or
server** — Wi-Fi is only used to set the clock up and to install/update scripts.

Repo: https://github.com/ABarroso647/conte_clock

---

## 1. Fresh TC001: put AWTRIX NG on it (one-time, USB)

You need a USB-C **data** cable (the charge-only cable in the box may not show up as a
port) and a desktop browser **Chrome, Edge or Opera**.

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

## 2. Connect the clock to Wi-Fi

1. After flashing, the display shows `AP MODE`. The clock opens a hotspot
   `awtrixng-xxxxxx` (no password). If you set a hostname later, the hotspot uses that name.
2. Join that hotspot on your phone/laptop, then open **http://192.168.4.1**
   (this is the clock's temporary AP address, not its network IP).
3. On the AWTRIX NG setup page: choose your **2.4 GHz** Wi-Fi (use **Scan**), enter the
   password, optional hostname (e.g. `pp-clock`), **Save** → **Reboot now**.
4. The clock joins your network and briefly shows its real IP (like `192.168.X.XX`) on the
   display. You can also find it in the router's device list or at `http://<hostname>.local`.
   - `AP MODE` again = wrong password or 5 GHz-only network; rejoin the hotspot and fix.
   - Buttons/turning it off and on again can recover the setup hotspot if the display
     looks stuck (`WiFi` scrolling + `192.168.4.1` is the *factory Ulanzi* screen — flash
     AWTRIX NG first if you see that).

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

- **Left** (top left): shows the **LADDER** standings banner (scrolls once), then resumes the match.
- **Right** (top right): shows **all six** faces panning side to side for 5 s, then resumes.
- **OK** (middle): dismisses the overlay and returns to the match immediately. When nothing is
  showing, OK is left to AWTRIX (so it does not get captured).

The match is paused while an overlay shows and continues from the same point afterwards.

### Settings

Web UI → **Apps** → gear on the `pingpong` row:

| Setting | Default | Meaning |
|---|---|---|
| `speed` | `1` | Simulation speed, 0.5–4 |
| `curly` | on | Adam's curly hair ("back then"); off = buzzcut |

### Updating the app

AWTRIX NG keeps the old compiled script while uploading a replacement; for this ~32 KB
script an in-place replace can return **HTTP 507 `not enough memory`**. To update:

1. Delete the old script first: web UI **Scripts** → `pingpong` → delete, or
   `curl -X DELETE http://<clock-ip>/api/v1/apps/pingpong`.
2. Install the new `apps/pingpong.ax` (paste/Save or `deploy.sh`).
3. Re-apply the rotation if needed (the "only display" call above; otherwise enable it in
   **Apps**).

A reboot (unplug/replug or `POST /api/v1/device/reboot`) frees heap if an upload still
reports 507. Settings (`speed`/`curly`) are stored in the app's store; deleting the script
resets them to defaults.

---

## 4. Sharing with Alex / 1Password

Nothing secret belongs in the repo. Put a shared 1Password item (vault shared with Alex)
with:

- **Repo:** https://github.com/ABarroso647/conte_clock
- **Clock hostname:** `pp-clock.local` (on the same LAN; mDNS support needed — use the IP if
  `.local` doesn't resolve)
- **Clock IP:** e.g. `192.168.X.XX` (DHCP may change it; optionally reserve it in your
  router, or just use `pp-clock.local`)
- **Wi-Fi:** your network **name** and **password**, only if Alex will use *your* clock
- **AWTRIX login:** username/password if you enable Settings → authentication. It is off
  by default, so anyone on your LAN can open the clock web UI until you turn it on.

`.env` stays on the machine and is gitignored; the script contains no keys or credentials.

### If Alex wants his own TC001

1. Flash AWTRIX NG over USB (section 1) — needs a USB **data** cable and Chrome/Edge.
2. Join the `awtrixng-xxxxxx` hotspot and set up **his** 2.4 GHz Wi-Fi (section 2). Wi-Fi is
   only needed for this setup and for future web-UI management.
3. Install `apps/pingpong.ax` via his clock's web UI (section 3).
4. After that the app runs entirely on his clock — **no internet or Wi-Fi connection to
   the server is required at runtime**. If his Wi-Fi goes down, the installed script still
   has everything it needs locally; Wi-Fi is only for reaching the admin web UI/updating.
5. To use *your* clock from his house would require a VPN into your LAN or router port
   forwarding — AWTRIX is LAN-only out of the box and no port forwarding is configured.

---

## 5. Verifier (optional, for development)

```sh
node verifier/verify.js
```

Builds a host Berry interpreter with the TC001's single-float numeric config (first run
clones `berry-lang/berry`, pinned) and compares the Berry app against
`prototype/pingpong-sim.html`: 568 full 32×8 framebuffers for every move/player/score/callout/
ice-bath scene, plus seeded frame-by-frame simulation runs and ladder state. Exits `PASS`
or shows the first differing pixel/frame.

## 6. Troubleshooting quick table

| Symptom | Fix |
|---|---|
| Display shows `WiFi` then `192.168.4.1`, page says "WiFi data saved…" | Factory Ulanzi firmware — flash AWTRIX NG over USB first (section 1). |
| Continuous high-pitched beep after flashing, buttons dead | Still in bootloader: paperclip into back reset hole ~1 s; close flasher tab; unplug/replug USB. |
| Flasher can't find port | Use a USB **data** cable; install CH340 driver; check Device Manager → Ports. |
| `AP MODE` after Wi-Fi save | Wrong password or 5 GHz-only network; use a 2.4 GHz SSID and rejoin `awtrixng-xxxxxx`. |
| Red `ERR:` frame | Read the message next to the script in **Scripts** tab and send it back. |
| HTTP 507 on script upload | Delete the old script, reinstall, or reboot the clock to free heap (section 3 "Updating"). |
| Web UI unreachable at IP | DHCP changed it: check router list, use `http://pp-clock.local`, or power-cycle the clock to see the IP on the display. |
| Only want ping pong | Apps tab → switch off the built-ins (or use the API call in section 3). |
