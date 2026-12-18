# conte_clock

Custom apps for the **Ulanzi TC001** (32×8, ESP32) running [AWTRIX NG](https://blueforcer.github.io/awtrix-ng/).

## Ping pong ladder — `apps/pingpong.ax`

The Gamer House ping pong ladder sim from `prototype/pingpong-sim.html`, ported to one Berry
script that runs entirely on the clock: challenge ladder, rallies, call-outs, scores, results,
Alex's ice bath, all drawn on the 32×8 panel.

Settings appear in the web UI under **Apps → gear** on the app's row:

| Setting | Default | What |
|---|---|---|
| `speed` | `1` | Simulation speed (`0.5`–`4`) |
| `curly` | on | Adam's curly hair ("back then"); off = buzzcut |

Installing the script is not flashing firmware — the clock stores scripts itself and keeps them
across reboots.

### Install on the TC001

1. Open the clock's web UI (its IP, or `http://awtrixng-xxxxxx.local`).
2. **Scripts** tab → **+** → name it `pingpong` → paste the contents of `apps/pingpong.ax` → **Save**.
3. It joins the rotation. A red `ERR:` frame's message shows next to the script in that tab.

Or over the LAN (needs `curl` and `jq`):

```sh
cp .env.example .env              # set AWTRIX_HOST to the clock's IP or awtrixng-xxxxxx.local
scripts/deploy.sh apps/pingpong.ax
```

`deploy.sh` installs the script, stops on a compile error, pins it on the panel and prints the
live pixels.

## Verifier — `node verifier/verify.js`

Compares the Berry app against `prototype/pingpong-sim.html` exactly:

- runs the app in a host Berry interpreter built with the TC001's numeric config
  (single-precision floats; the first run clones and builds `berry-lang/berry`, pinned),
  with AWTRIX drawing API stubs that reject non-integer pixel coordinates;
- runs the prototype JS in a Node `vm` with a minimal DOM stub and the same xorshift32 PRNG;
- compares **full 32×8 framebuffers** for 559 deterministic scenes (every move, both players,
  clip/edge/roll/net/long-miss variants, every player's head and paddle, scores and deuce/adv,
  banners/marquee, every call-out string, all ice-bath phases);
- compares frame-by-frame pixel hashes, scene kinds and final ladder state over seeded
  multi-minute simulation runs, plus a forced Alex loss through `result → ice bath → ladder`
  transition;
- checks the prototype's own 109 self-tests still pass.

Exits `0` with `PASS`, or non-zero naming the first differing pixel/frame. The Berry build cache
lives in `verifier/.build/` (gitignored).

## Layout

```text
apps/pingpong.ax        Berry app installed on the TC001
prototype/pingpong-sim.html   browser prototype (source of truth for the port)
prototype/*             earlier design prototypes
verifier/               parity verifier (Node + host Berry)
scripts/deploy.sh       install/pin/read back over the LAN API
.agents/, .claude/      AWTRIX Berry skill (project-local)
```
