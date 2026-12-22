# Host-side AWTRIX NG API stubs + deterministic parity driver.
# Run with the single-float Berry build (same precision as the ESP32).
# Reads verifier/.build/cases.json and writes result lines:
#   R <name> <256 pixels x 6 hex>
#   F <tag> <frame> <h1> <h2> <scene-kind>
#   L <tag> <ladder|ladder...|last|block|ice-loser>

import json
import string

var _fb = []
for i : 0..255 _fb.push(0) end
var _now = 0

def width() return 32 end
def height() return 8 end

def clear()
  for i : 0..255 _fb[i] = 0 end
end

def pixel(x, y, c)
  assert(type(x) == "int", "pixel x not int: " + str(x))
  assert(type(y) == "int", "pixel y not int: " + str(y))
  if x >= 0 && y >= 0 && x < 32 && y < 8
    _fb[y * 32 + x] = c
  end
end

def rect_fill(x, y, w, h, c)
  assert(type(x) == "int" && type(y) == "int" && type(w) == "int" && type(h) == "int", "rect_fill coords not int")
  for j : 0..h-1
    for i : 0..w-1
      var px = x + i
      var py = y + j
      if px >= 0 && py >= 0 && px < 32 && py < 8 _fb[py * 32 + px] = c end
    end
  end
end

def now_ms() return _now end
var _hm = [12, 0]
def hour() return _hm[0] end
def minute() return _hm[1] end
class _Display
  var on
  def init() self.on = true end
  def power(v) self.on = v return true end
  def is_on() return self.on end
end
var display = _Display()
def log(s) end

class _Store
  var vals
  def init()
    self.reset()
  end
  def reset()
    self.vals = {"speed": 1, "curly": true, "sched": false, "off_h": 23, "off_m": 0, "on_h": 8, "on_m": 0}
  end
  def get(k)
    return self.vals.find(k)
  end
  def set(k, v)
    self.vals[k] = v
  end
end
var store = _Store()
class _Sensor
  def battery() return 71 end
  def temperature() return 27.8 end
end
var sensor = _Sensor()

def _fb_hex()
  var out = ""
  for i : 0..255
    out += string.format("%06x", _fb[i])
  end
  return out
end

def _fb_h1()
  var h = 0
  for i : 0..255
    h = (h * 131 + _fb[i] + 1) % 2147483648
  end
  return h
end

def _fb_h2()
  var h = 0
  for i : 0..255
    h = (h * 65599 + _fb[i] + 1) % 2147483648
  end
  return h
end

def _state_str(app)
  var lad = ""
  for x : app.ladder lad += str(x) end
  var last = "-"
  if app.last != nil
    last = str(app.last["winner"]) + "/" + str(app.last["loser"]) + "/" + str(app.last["climbed"])
  end
  var block = "-"
  if app.block != nil
    block = str(app.block["a"]) + "/" + str(app.block["b"])
  end
  var rec = ""
  for i : 0..5
    if i > 0 rec += "," end
    rec += str(app.wins[i]) + ":" + str(app.losses[i])
  end
  return lad + "|" + last + "|" + block + "|" + app.ice_loser + "|" + rec
end

var fh = open("verifier/.build/cases.json", "r")
var cases = json.load(fh.read())
fh.close()

var af = open("apps/pingpong.ax", "r")
var app_src = af.read()
af.close()
var factory = compile(app_src)

# deterministic render cases: every one goes through app.draw() with a fixed scene
var render_app = factory()
for c : cases["render"]
  _now = c["t"]
  render_app.ice_loser = c.find("loser", "")
  render_app.sc = c["scene"]
  render_app.sc_t = c["k"] * 1.0
  render_app.last_ms = c["t"]
  render_app.draw()
  print("R", c["name"], _fb_hex())
end

# seeded natural-loop runs (same PRNG + time steps as the JS prototype)
for cfg : cases["engine"]
  _now = cfg["seed"]
  store.reset()
  var app = factory()
  _now = cfg["t0"]
  var t0 = cfg["t0"]
  var step = cfg["step"]
  var fr = cfg["frames"]
  var seed = cfg["seed"]
  for i : 0..fr-1
    var t = t0 + i * step
    _now = t
    app.draw()
    var kind = app.sc == nil ? "-" : app.sc["kind"]
    print("F", seed, i, _fb_h1(), _fb_h2(), kind, _fb_hex())
  end
  print("L", seed, _state_str(app))
  var reloaded = factory()
  var rrec = ""
  for i : 0..5
    if i > 0 rrec += "," end
    rrec += str(reloaded.wins[i]) + ":" + str(reloaded.losses[i])
  end
  print("P", seed, rrec)
  reloaded.st()
  var qs = ""
  for i : 0..5
    if i > 0 qs += "," end
    qs += reloaded.wps[i] + "/" + reloaded.wss[i] + "/" + reloaded.lss[i]
  end
  print("Q", seed, qs)
end

# compact count formatter boundary checks
var snapp = factory()
print("S", snapp.snum(0) + "," + snapp.snum(999) + "," + snapp.snum(1000) + "," + snapp.snum(1234) + "," + snapp.snum(9999) + "," + snapp.snum(10000) + "," + snapp.snum(123456) + "," + snapp.snum(1000000))

# forced Alex loss: result -> ice bath -> ladder banner -> next match, driven by frames
var ic = cases["ice"]
_now = ic["seed"]
store.reset()
var iapp = factory()
_now = ic["t0"]
var im = {"p":[5,0],"s":[11,0],"first":0,"cons":[0.95,0.95],"practice":false}
iapp.ladder = [5,0,2,3,4,1]
iapp.block = {"a":0,"b":5}
iapp.last = {"winner":5,"loser":0,"climbed":true}
iapp.alex_lost = true
iapp.ice_loser = "CAMERON"
var rp = [["CAMERON",0xffd000],[" WINS 11-0 ~ ",0xffffff],["NOW #1",0xffd000]]
iapp.sc = {"kind":"result","m":im,"pieces":rp,"dur":1200.0 + iapp.mms(rp),"next":4}
iapp.sc_t = 0.0
iapp.last_ms = nil
var it0 = ic["t0"]
var istep = ic["step"]
var ifr = ic["frames"]
for i : 0..ifr-1
  _now = it0 + i * istep
  iapp.draw()
  var kind = iapp.sc == nil ? "-" : iapp.sc["kind"]
  print("F", "ice", i, _fb_h1(), _fb_h2(), kind, _fb_hex())
end
print("L", "ice", _state_str(iapp))

# button overlays: left=ladder -> breakdown (wraps), right=people faces only (wraps), select opens sensors (battery/temp, wraps) or closes
_now = 2000
store.reset()
var bapp = factory()
bapp.draw()
var k0 = bapp.sc["kind"]
var rL = bapp.on_button("left")
var oL = bapp.ov == nil ? "-" : bapp.ov["kind"]
var bdL = bapp.ov != nil ? bapp.ov["bd"] : -1
_now = 2100
bapp.draw()
var kt1 = bapp.sc_t
var stillL = bapp.ov != nil && bapp.ov["kind"] == "ladder"
bapp.ov_t = bdL + 17990.0
_now = 2120
bapp.draw()
var wrappedL = bapp.ov != nil && bapp.ov["kind"] == "ladder" && bapp.ov_t < 100.0
var rS = bapp.on_button("select")
var oS = bapp.ov == nil ? "-" : bapp.ov["kind"]
var kt2 = bapp.sc_t
var rR = bapp.on_button("right")
var oR = bapp.ov == nil ? "-" : bapp.ov["kind"]
_now = 2200
bapp.draw()
var kt3 = bapp.sc_t
var stillR = bapp.ov != nil && bapp.ov["kind"] == "people"
bapp.ov_t = 6990.0
_now = 2220
bapp.draw()
var wrappedP = bapp.ov != nil && bapp.ov["kind"] == "people" && bapp.ov_t < 100.0
var rS2 = bapp.on_button("select")
var oS2 = bapp.ov == nil ? "-" : bapp.ov["kind"]
var kt4 = bapp.sc_t
var rM = bapp.on_button("select")
var oM = bapp.ov == nil ? "-" : bapp.ov["kind"]
var bM = bapp.ov != nil ? bapp.ov["bs"] : "-"
var tM = bapp.ov != nil ? bapp.ov["t"] : "-"
_now = 2300
bapp.draw()
var kt5 = bapp.sc_t
var stillM = bapp.ov != nil && bapp.ov["kind"] == "sensors"
bapp.ov_t = 2990.0
_now = 2320
bapp.draw()
var wrappedS = bapp.ov != nil && bapp.ov["kind"] == "sensors" && bapp.ov_t < 100.0
var rS3 = bapp.on_button("select")
var oS3 = bapp.ov == nil ? "-" : bapp.ov["kind"]
var kt6 = bapp.sc_t
_now = _now + 100
bapp.draw()
var kt7 = bapp.sc_t > 0
print("B", k0, rL, oL, bdL > 0, kt1 == 0, stillL, wrappedL, rS, oS, kt2 == 0, rR, oR, kt3 == 0, stillR, wrappedP, rS2, oS2, kt4 == 0, rM, oM, bM, tM, kt5 == 0, stillM, wrappedS, rS3, oS3, kt6 == 0, kt7, bapp.sc["kind"])

# screen schedule: each char is the screen state (1 on, 0 off) after loop() at that wall-clock time
def _at(app, h, m)
  _hm[0] = h
  _hm[1] = m
  app.loop()
  return display.on ? "1" : "0"
end
store.reset()
store.vals["sched"] = true
display.on = true
var sa = factory()
var g1 = _at(sa, 22, 59) + _at(sa, 23, 0) + _at(sa, 3, 0)
display.on = true   # manual wake in the night (double-press select) must stick until the next switch time
g1 += _at(sa, 3, 1) + _at(sa, 8, 0) + _at(sa, 23, 0) + _at(sa, 8, 0)
var sb = factory()
var g2 = _at(sb, -1, -1) + _at(sb, 12, 0)   # time not known yet: leave the screen alone
var g3 = _at(factory(), 2, 0)               # starting up in the night turns it off
store.vals["sched"] = false
var g4 = _at(factory(), 2, 0)               # schedule switched off turns it back on
store.vals["sched"] = true
store.vals["off_h"] = 1
store.vals["on_h"] = 7
var s5 = factory()
var g5 = _at(s5, 0, 59) + _at(s5, 1, 0) + _at(s5, 6, 59) + _at(s5, 7, 0)
store.vals["off_h"] = 7
var s6 = factory()
var g6 = _at(s6, 7, 0) + _at(s6, 12, 0)    # off time == on time: never off
display.on = false
s6.last_ms = 5
s6.loop()                                   # screen off: the match clock restarts on wake instead of jumping ahead
var rw = s6.on_button("left")                 # any button on a dark screen only wakes it
print("D", g1, g2, g3, g4, g5, g6, str(s6.last_ms), rw, display.on, s6.ov == nil)
