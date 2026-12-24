# 🏓 PP Clock

<p align="center">
  <img src="docs/images/gameplay.gif" alt="A match playing on the clock" width="544">
</p>

Our endless ping pong challenge ladder between the six of us, playing on a little pixel clock
(Ulanzi TC001 running AWTRIX NG). Every rally, score, call-out and win/loss record happens on the
clock itself. It doesn't need the internet or a computer to keep playing.

| | |
|---|---|
| 🌐 **Clock settings page** | <http://pp-clock.local> (be on the same Wi-Fi as the clock) |
| 📋 **Latest code** | <https://abarroso647.github.io/pp-clock/> (one tap to copy) |
| 🎾 **Watch the ladder** | <https://abarroso647.github.io/pp-clock/simulator.html> (live matches, everyone's moves and skills, head-to-head) |

**Jump to:** [Using the clock](#-using-the-clock) ·
[Screen off at night](#-turning-the-screen-off-at-night) ·
[Updating the code](#-updating-the-code) ·
[Connecting to Wi-Fi](#-connecting-to-wi-fi) ·
[Setting up a new clock](#-setting-up-a-new-clock)

---

## 🎮 Using the clock

The game plays on its own. There are three buttons on top of the clock.

### 👈 Left button: the ladder

Shows who's where on the ladder, then each player's win % and win/loss record, in ladder order.

<img src="docs/images/left-ladder.gif" alt="Ladder standings and each player's record" width="544">

### 👉 Right button: the players

Shows all six players, in ladder order.

<img src="docs/images/right-people.gif" alt="All six players in ladder order" width="544">

### 🔘 Middle button: battery and temperature

Shows the battery level, then the temperature. The temperature comes from inside the clock, so it
reads a bit warmer than the room.

<img src="docs/images/middle-battery-temp.gif" alt="Battery level and temperature" width="544">

**Getting back to the game:** press the **middle** button. The match waits where it was while any
of these screens is open.

### Other buttons

| Do this | What happens |
|---|---|
| Hold **middle** | Opens the clock's own menu (not part of the game) |
| Hold **left + right** for 3 seconds | Turns the clock off or on |

### 🧊 When Alex loses

He takes an ice bath.

<img src="docs/images/ice-bath.gif" alt="Alex's ice bath after a loss" width="544">

### How the ladder works

- Before each match, someone challenges the person **one place above** them. Win, and you swap places.
- Games go to **11**, win by 2. The serve changes every 2 points and the wall is in play.
- Adam and Allen sometimes play **practice** matches, which don't change the ladder.
- **Win/loss records are saved** and survive the clock being turned off. The ladder order starts
  over each time the clock restarts.

### 🔧 Settings

Open <http://pp-clock.local> → **Apps** → tap the **⚙** next to `pingpong`.

| Setting | What it does |
|---|---|
| **Speed** | How fast the game plays (0.5 to 4, normally 1) |
| **Curly Adam** | Adam's curly hair. Off gives him a buzzcut |
| **Screen schedule** | Turns the screen off at night (see below) |

---

## 🌙 Turning the screen off at night

1. Open <http://pp-clock.local> → **Apps** → tap the **⚙** next to `pingpong`.
2. Open **Screen schedule** and switch on **Turn the screen off at night**.
3. Pick the times using the 24-hour clock, then tap **Save**.

| To be dark from… | Off at | On at |
|---|---|---|
| 11 pm to 8 am *(default)* | `23` : `0` | `8` : `0` |
| 12:30 am to 7 am | `0` : `30` | `7` : `0` |
| 9 am to 5 pm | `9` : `0` | `17` : `0` |

- **Want it on early?** Press any button. It stays on until the next off time.
- The match pauses while the screen is dark and picks up where it left off.
- If it turns off an hour early or late, fix the time zone in the clock's settings page.

---

## 🔄 Updating the code

1. Open the [code page](https://abarroso647.github.io/pp-clock/) and tap **Copy code**.
2. Open <http://pp-clock.local> → **Scripts** → tap `pingpong`.
3. Delete all the old code, paste the new code **once**, and tap **Save**.

That's it. Everyone's records and your settings stay the same.

> [!TIP]
> **Says "not enough memory"?** Turn the clock off and on (hold **left + right** for 3 seconds,
> then again) and save again. Just unplugging it doesn't work, because it has a battery.

> [!WARNING]
> **Don't delete `pingpong` to update it.** Deleting it erases everyone's win/loss records.

---

## 📶 Connecting to Wi-Fi

The clock remembers one Wi-Fi network at a time. It needs a **2.4 GHz** network; most home
routers have one.

1. Turn the clock on. If it can't find its Wi-Fi, after about 15 seconds it shows **`AP MODE`**.
2. On your phone, join the Wi-Fi network called **`pp-clock`** (no password). If your phone says
   "no internet", stay connected anyway.
3. A setup page should pop up. If it doesn't, go to **<http://192.168.4.1>**.
4. Tap **Scan**, pick your Wi-Fi, type its password, then tap **Save** → **Reboot now**.
5. Switch your phone back to your Wi-Fi and open <http://pp-clock.local>.

| Problem | Try this |
|---|---|
| It shows `AP MODE` again | The password was wrong, or the network is 5 GHz only. Do steps 2 to 4 again |
| `pp-clock.local` won't open | Use the address the clock shows for a few seconds when it turns on (like `192.168.X.XX`) |
| It scrolls `WiFi` then `192.168.4.1` | The clock is on its factory software. See [setting up a new clock](#-setting-up-a-new-clock) |

---

## 🧰 Setting up a new clock

Only needed for a brand-new or fully reset clock.

**1. Install AWTRIX NG.** You need a computer with Chrome or Edge, and a USB-C cable that carries
data (some charging cables don't).

1. Plug the clock into the computer.
2. Open the [AWTRIX NG installer](https://blueforcer.github.io/awtrix-ng/esp32/getting-started/flashing/),
   click **Fresh install** and pick the clock (`USB-SERIAL CH340`).
3. Wait for **Done**. If it keeps beeping afterwards, press a paperclip into the small hole on the
   back for a second.

**2. Connect it to Wi-Fi.** Follow [Connecting to Wi-Fi](#-connecting-to-wi-fi). On the setup page,
set the hostname to `pp-clock`.

**3. Add the game.**

1. Open the [code page](https://abarroso647.github.io/pp-clock/) and tap **Copy code**.
2. Open <http://pp-clock.local> → **Scripts** → **+**, name it `pingpong`, paste, and tap **Save**.
3. To show only the game: go to **Apps** and switch off Time, Date, Temperature, Humidity and Battery.

---

<details>
<summary><b>For developers</b></summary>

### What's in here

```text
apps/pingpong.ax              the game that runs on the clock
prototype/pingpong-sim.html   browser version of the game it was built from
prototype/stats-*             stats card designs
verifier/                     checks the clock game draws exactly what the browser version draws
scripts/                      upload to the clock, switch apps, build the code page
site/index.html               the code page (also publishes the simulator and stats card designs)
docs/images/                  the pictures in this README
.agents/skills/               AWTRIX NG skill for AI coding agents, by Blueforcer (see its LICENSE.md)
```

### Commands

Commands that talk to the clock read its address from `.env` (copy `.env.example`). They need
`curl` and `jq`.

| Command | What it does |
|---|---|
| `scripts/deploy.sh apps/pingpong.ax` | Upload the game to the clock and show it |
| `scripts/apps.sh only-pingpong` | Show only the game on the clock |
| `scripts/apps.sh all` | Turn the clock's other apps back on |
| `scripts/apps.sh status` | Show which apps are on, plus battery and memory |
| `node verifier/verify.js` | Check the clock game against the browser version |
| `node scripts/build_site.js` | Build the code page into `_site/` |

Every push to `main` runs the verifier and, if it passes, publishes the code page to GitHub Pages.

</details>

## Credits

Runs on [AWTRIX NG](https://github.com/Blueforcer/awtrix-ng) by Blueforcer. The game was written with
help from the official AWTRIX NG Berry app skill (`.agents/skills/awtrix-berry-app`), also by
Blueforcer, licensed under the
[PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0).
