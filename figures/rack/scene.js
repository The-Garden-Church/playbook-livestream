// Runs in the browser after the Anatomy kit, so iso, slabOf, solidSvg and the rest are in scope.
// Units are inches. +y is the rack's front, +z is up, the floor is z = 0.

const VIEW_W = 1040;
const VIEW_H = 660;
const RAD = Math.PI / 180;

const U0 = 6;
const UH = 1.75;
const uz = (n) => U0 + (n - 1) * UH;
const FRONT = 13;
const RAIL = 9.5;
const BODY = 8.6;
const CASE = { x: -12, y: -15, w: 24, d: 30, r: 0.6 };
const CASE_TOP = uz(19);
const TOP = CASE_TOP + 3;
const GAP_X = 10;

const LAYERS = {
  video: { name: "Video" },
  net: { name: "Network + control" },
  audio: { name: "Audio" },
  power: { name: "Power" },
};

const UNITS = [
  { id: "p1", u: 1, h: 1, depth: 9, kind: "power1" },
  { id: "ups", u: 2, h: 1, depth: 16, kind: "ups" },
  { id: "spare", u: 3, h: 6, spare: true },
  { id: "sw", u: 9, h: 1, depth: 8, kind: "switch" },
  { id: "shelf", u: 10, h: 1, depth: 15, kind: "shelf", items: ["hyper", "resi"] },
  { id: "atem", u: 11, h: 1, depth: 13, kind: "atem" },
  { id: "nova", u: 12, h: 2, depth: 14, kind: "nova" },
  { id: "drawer", u: 14, h: 3, depth: 14, kind: "drawer" },
  { id: "comms", u: 17, h: 1, depth: 16, kind: "shelf", items: ["solidcom"] },
  { id: "director", u: 18, h: 1, depth: 16, kind: "tray" },
];

const ITEMS = {
  hyper: { shelf: "shelf", x0: -9.1, x1: -0.6, h: 1.5, depth: 10.5, kind: "hyper" },
  resi: { shelf: "shelf", x0: 0.4, x1: 8.8, h: 1.4, depth: 8.5, kind: "resi" },
  solidcom: { shelf: "comms", x0: -7.6, x1: 7.6, h: 1.55, depth: 12, kind: "solidcom" },
};

const INFO = {
  p1: { name: "Radial Power-1", where: "U1", role: "Power conditioner. Everything in the rack plugs in here, directly or through the UPS.", detail: "3 front outlets stay live when the switch is off. 8 rear outlets follow the front switch." },
  ups: { name: "CyberPower 1000VA UPS", where: "U2", role: "Recording insurance. Carries only the Constellation, HyperDeck and network switch.", detail: "Fed from the Power-1, so it's conditioned too." },
  spare: { name: "Spare space", where: "U3 to U8 (6U)", role: "Open. See open question 2.", detail: "" },
  sw: { name: "TP-Link TL-SG1016PE", where: "U9", role: "16-port gigabit switch, ports 1 to 8 are PoE+. Powers the PTZ over its Cat6.", detail: "Ports are on the front panel, so the patch cables pass through the gap beside the rails. See note 5." },
  shelf: { name: "Shelf", where: "U10", role: "Holds the HyperDeck and the Resi encoder side by side.", detail: "" },
  hyper: { name: "HyperDeck Studio HD Plus", where: "U10 shelf, left", role: "Local recording of program, on the UPS.", detail: "Program SDI from Constellation out 1." },
  resi: { name: "Resi encoder", where: "U10 shelf, right", role: "Streams program to the web.", detail: "Program SDI from Constellation out 2. Needs internet through the switch." },
  atem: { name: "ATEM 2 M/E Constellation HD", where: "U11", role: "The switcher. 20 SDI in, 12 SDI out, balanced analog audio in, Ethernet control.", detail: "Embeds FOH audio into program. Every SDI output carries program audio." },
  nova: { name: "NovaStar LED processor", where: "U12 to U13 (2U)", role: "Drives the LED wall from program SDI.", detail: "Program SDI from Constellation out 3. Cat6 outputs to the wall's receiving cards." },
  drawer: { name: "Locking drawer", where: "U14 to U16 (3U)", role: "Five comms headsets, director headphones, team badges.", detail: "" },
  comms: { name: "Comms shelf", where: "U17", role: "Solidcom C1 Pro 8-slot charging case.", detail: "" },
  solidcom: { name: "Solidcom C1 Pro charging case", where: "U17 shelf", role: "Charges the comms headsets between services.", detail: "Could live on a front Power-1 outlet so it charges with the rack switched off. See note 7." },
  director: { name: "Director shelf", where: "U18", role: "Stores the streaming MacBook, Stream Deck XL and booth monitor loose for transport.", detail: "On a service day they move to the director desk." },
  ptz: { name: "Cam 3 · Canon CR-N300 PTZ", where: "On top of the case", role: "PTZ camera. SDI to the Constellation, powered and controlled over one Cat6 (PoE+).", detail: "" },
  cosmo: { name: "Cosmo C2 receiver", where: "On top of the case (shown)", role: "Receives Cam 2 and Cam 4 wirelessly, outputs each on its own SDI.", detail: "Shown on the case top for antenna line of sight. Mount location not decided." },
  mc: { name: "Micro Converter SDI to HDMI", where: "Rear rail, U5 (shown)", role: "Turns the multiview SDI into HDMI for the booth monitor.", detail: "Mount location not decided. See note 4." },
  desk: { name: "Director desk", where: "Beside the rack", role: "The front case lid on legs. The rear lid becomes a second side table.", detail: "" },
  mbp: { name: "Booth MacBook", where: "Director desk", role: "Streaming MacBook. Runs ATEM Software Control and Companion for the Stream Deck.", detail: "Wired to the switch with a USB-C Ethernet adapter." },
  sdxl: { name: "Stream Deck XL", where: "Director desk", role: "Button panel for Companion.", detail: "USB to the booth MacBook." },
  mon: { name: "Booth monitor", where: "Director desk", role: "Shows the Constellation multiview.", detail: "HDMI from the Micro Converter." },
  cam1: { name: "Cam 1 · Blackmagic Studio Camera G2", where: "At the booth", role: "Main camera on a tripod.", detail: "SDI home run to Constellation in 1." },
  cam2: { name: "Cam 2 · slider", where: "Room", role: "Slider camera with a Cosmo C2 transmitter.", detail: "Arrives on Cosmo C2 SDI output A." },
  cam4: { name: "Cam 4 · roaming monopod", where: "Room", role: "Handheld monopod camera with a Cosmo C2 transmitter.", detail: "Arrives on Cosmo C2 SDI output B." },
  propres: { name: "ProPresenter MacBook", where: "ProPresenter station", role: "Sends lyrics and graphics as fill and key on two SDI lines.", detail: "Likely a DeckLink Duo 2 in a Thunderbolt PCIe enclosure. Not decided. See note 3." },
  foh: { name: "FOH board", where: "Front of house", role: "Sends the livestream mix, balanced, to the Constellation's analog audio input.", detail: "" },
  wall: { name: "Booth wall", where: "Nearest wall", role: "AC power for the Power-1, and a building network drop for the switch uplink.", detail: "Network drop not confirmed. See note 6." },
  led: { name: "LED wall", where: "Stage", role: "Shows program from the NovaStar.", detail: "" },
};

const FLAGS = [
  { n: 1, primary: true, text: "18U enough, or go bigger?", at: [11, -14, TOP], body: "Today's list uses 12U with 6U spare. A bigger case is heavier and taller, and the director shelf gets harder to reach." },
  { n: 2, primary: true, text: "6U spare: what fills it?", at: [6.5, FRONT, uz(7)], body: "Ideas to weigh: a second recorder, an audio interface or mixer, a patch panel for SDI and Cat6, or vented blanks for airflow." },
  { n: 3, at: "propres", body: "Fill and key: a DeckLink Duo 2 can send both, but it's a PCIe card, so the MacBook needs a Thunderbolt PCIe enclosure. Confirm the ProPresenter version supports alpha key out." },
  { n: 4, at: "mc", body: "Where does the Micro Converter live? Shown on the rear rail. It needs USB power from the rack." },
  { n: 5, at: "sw", body: "The TL-SG1016PE has its ports on the front. Run patch cables through the side gap (shown), or mount it reversed and run its power cord to the front?" },
  { n: 6, at: "wall", body: "Resi needs internet. Is there a building network drop at the booth? Switch port 16 is shown as the uplink." },
  { n: 7, at: "p1", body: "The Power-1's 8 rear outlets are all used. Moving the Solidcom charger to a front outlet frees one, and it charges with the rack off." },
];

// ---------- ports

const PORTS = {};
const faceY = (at, sign) => ({ axis: "y", at, sign });
const faceX = (at, sign) => ({ axis: "x", at, sign });
const worldOn = (f, u, z) => (f.axis === "y" ? [u, f.at, z] : [f.at, u, z]);
const normalOf = (f) => (f.axis === "y" ? [0, f.sign, 0] : [f.sign, 0, 0]);

function port(owner, key, name, kind, f, u, z) {
  const id = `${owner}.${key}`;
  PORTS[id] = { id, owner, key, name, kind, face: f, u, z, pos: worldOn(f, u, z), n: normalOf(f) };
}

const unitOf = (id) => UNITS.find((unit) => unit.id === id);
const rearOf = (unit) => FRONT - unit.depth;

function rackPorts() {
  const p1 = unitOf("p1");
  const p1z = uz(1) + 0.875;
  port("p1", "in", "Power cord", "cord", faceY(rearOf(p1), -1), 7.8, p1z);
  for (let i = 0; i < 8; i++) port("p1", `o${i + 1}`, `Rear outlet ${i + 1}`, "outlet", faceY(rearOf(p1), -1), 5.8 - i * 1.45, p1z);
  for (let i = 0; i < 3; i++) port("p1", `f${i + 1}`, `Front outlet ${i + 1} (always on)`, "outlet", faceY(FRONT, 1), 2.4 + i * 1.45, p1z);

  const ups = unitOf("ups");
  const upz = uz(2) + 0.875;
  port("ups", "in", "AC input", "iec", faceY(rearOf(ups), -1), 7.6, upz);
  for (let i = 0; i < 6; i++) port("ups", `o${i + 1}`, `Battery outlet ${i + 1}`, "outlet", faceY(rearOf(ups), -1), 5.6 - i * 1.45, upz);

  const sw = unitOf("sw");
  for (let i = 0; i < 16; i++) {
    const col = i % 8;
    const top = i < 8;
    port("sw", `p${i + 1}`, `Port ${i + 1}${i < 8 ? " (PoE+)" : ""}`, "rj45", faceY(FRONT, 1), -6.4 + col * 0.95, uz(9) + (top ? 1.18 : 0.58));
  }
  port("sw", "pwr", "AC input", "iec", faceY(rearOf(sw), -1), -6.8, uz(9) + 0.875);

  const atem = unitOf("atem");
  const ar = faceY(rearOf(atem), -1);
  for (let i = 0; i < 20; i++) port("atem", `in${i + 1}`, `SDI in ${i + 1}`, "bnc", ar, 8 - (i % 10) * 0.72, uz(11) + (i < 10 ? 1.24 : 0.52));
  for (let i = 0; i < 12; i++) port("atem", `out${i + 1}`, `SDI out ${i + 1}`, "bnc", ar, 0.5 - (i % 6) * 0.72, uz(11) + (i < 6 ? 1.24 : 0.52));
  port("atem", "aud1", "Analog audio in 1 (balanced)", "xlr", ar, -4.4, uz(11) + 0.875);
  port("atem", "aud2", "Analog audio in 2 (balanced)", "xlr", ar, -5.4, uz(11) + 0.875);
  port("atem", "eth", "Ethernet (control)", "rj45", ar, -6.5, uz(11) + 0.875);
  port("atem", "pwr", "AC input", "iec", ar, -7.7, uz(11) + 0.875);

  const nova = unitOf("nova");
  const nr = faceY(rearOf(nova), -1);
  port("nova", "sdi", "3G-SDI in", "bnc", nr, 7, uz(12) + 2.5);
  port("nova", "sdiLoop", "3G-SDI loop out", "bnc", nr, 6.2, uz(12) + 2.5);
  port("nova", "hdmi", "HDMI in", "hdmi", nr, 4.9, uz(12) + 2.5);
  for (let i = 0; i < 4; i++) port("nova", `eth${i + 1}`, `LED output ${i + 1}`, "rj45", nr, 2.6 - i * 1, uz(12) + 1);
  port("nova", "usb", "USB (setup)", "usb", nr, -2.6, uz(12) + 2.5);
  port("nova", "pwr", "AC input", "iec", nr, -6.9, uz(12) + 1.75);

  const shelfZ = uz(10) + 0.15;
  const hy = ITEMS.hyper;
  const hr = faceY(FRONT - 0.3 - hy.depth, -1);
  port("hyper", "sdiIn", "3G-SDI in", "bnc", hr, -1.4, shelfZ + 0.75);
  port("hyper", "sdiOut", "3G-SDI out", "bnc", hr, -2.3, shelfZ + 0.75);
  port("hyper", "hdmiIn", "HDMI in", "hdmi", hr, -3.4, shelfZ + 0.75);
  port("hyper", "hdmiOut", "HDMI out", "hdmi", hr, -4.4, shelfZ + 0.75);
  port("hyper", "eth", "Ethernet", "rj45", hr, -5.5, shelfZ + 0.75);
  port("hyper", "pwr", "AC input", "iec", hr, -7.9, shelfZ + 0.75);

  const re = ITEMS.resi;
  const rr = faceY(FRONT - 0.3 - re.depth, -1);
  port("resi", "sdi", "SDI in", "bnc", rr, 8, shelfZ + 0.7);
  port("resi", "hdmi", "HDMI in", "hdmi", rr, 6.9, shelfZ + 0.7);
  port("resi", "eth", "Ethernet", "rj45", rr, 5.6, shelfZ + 0.7);
  port("resi", "pwr", "AC input", "iec", rr, 2.2, shelfZ + 0.7);

  const so = ITEMS.solidcom;
  port("solidcom", "pwr", "Charger power", "cord", faceY(FRONT - 0.3 - so.depth, -1), -6, uz(17) + 0.95);

  port("mc", "sdi", "SDI in", "bnc", faceY(-14.4, -1), 5.9, uz(5) + 0.45);
  port("mc", "hdmi", "HDMI out", "hdmi", faceY(-14.4, -1), 4.7, uz(5) + 0.45);
  port("mc", "usb", "USB-C power", "usb", faceY(-14.4, -1), 3.7, uz(5) + 0.45);

  port("ptz", "sdi", "3G-SDI out", "bnc", faceY(3.5, -1), 1.6, TOP + 0.9);
  port("ptz", "eth", "LAN (PoE+)", "rj45", faceY(3.5, -1), -0.4, TOP + 0.9);
  port("ptz", "hdmi", "HDMI out", "hdmi", faceY(3.5, -1), -1.9, TOP + 0.9);

  port("cosmo", "sdiA", "SDI out A (Cam 2)", "bnc", faceY(-13, -1), -3.9, TOP + 0.8);
  port("cosmo", "sdiB", "SDI out B (Cam 4)", "bnc", faceY(-13, -1), -5, TOP + 0.8);
  port("cosmo", "pwr", "DC power", "cord", faceY(-13, -1), -8, TOP + 0.8);
}

function outsidePorts() {
  port("mon", "hdmi", "HDMI in", "hdmi", faceY(-5.6, -1), 30, 33);
  port("mon", "pwr", "Power", "cord", faceY(-5.6, -1), 33, 33);
  port("mbp", "eth", "USB-C Ethernet adapter", "usb", faceX(22, -1), 5.4, 28.8);
  port("mbp", "usb", "USB-C (Stream Deck)", "usb", faceX(22, -1), 7, 28.8);
  port("mbp", "pwr", "USB-C power", "usb", faceX(22, -1), 8.6, 28.8);
  port("sdxl", "usb", "USB", "usb", faceY(4, -1), 36.6, 29.05);
  port("cam1", "sdi", "12G-SDI out", "bnc", faceY(-33, -1), 31.6, 42.6);
  port("propres", "fill", "DeckLink SDI 1 (fill)", "bnc", faceY(-60, -1), 27, 30.3);
  port("propres", "key", "DeckLink SDI 2 (key)", "bnc", faceY(-60, -1), 28.4, 30.3);
  port("foh", "out", "Livestream send (XLR)", "xlr", faceX(-8, -1), -63, 28);
  port("wall", "ac", "AC outlet", "outlet", faceX(-18, -1), -29, 14);
  port("wall", "net", "Network drop", "rj45", faceX(-18, -1), -32.6, 14);
  port("led", "in", "Receiving card input", "rj45", faceX(-58, -1), -45, 10);
}

rackPorts();
outsidePorts();

const ownerOf = (portId) => PORTS[portId].owner;

// ---------- cables

const CABLES = [
  ["cam1.sdi", "atem.in1", "video", "Cam 1, Studio Camera G2"],
  ["cosmo.sdiA", "atem.in2", "video", "Cam 2, slider (via Cosmo C2)"],
  ["ptz.sdi", "atem.in3", "video", "Cam 3, CR-N300 PTZ"],
  ["cosmo.sdiB", "atem.in4", "video", "Cam 4, monopod (via Cosmo C2)"],
  ["propres.fill", "atem.in5", "video", "ProPresenter fill"],
  ["propres.key", "atem.in6", "video", "ProPresenter key"],
  ["atem.out1", "hyper.sdiIn", "video", "Program to recorder"],
  ["atem.out2", "resi.sdi", "video", "Program to stream"],
  ["atem.out3", "nova.sdi", "video", "Program to LED wall"],
  ["atem.out4", "mc.sdi", "video", "Multiview (out 4 set to multiview)"],
  ["mc.hdmi", "mon.hdmi", "video", "Multiview, HDMI", "hdmi"],
  ["nova.eth1", "led.in", "video", "LED wall data, Cat6", "cat"],
  ["foh.out", "atem.aud1", "audio", "Livestream mix, balanced"],
  ["sw.p1", "ptz.eth", "net", "PTZ control + PoE+ power"],
  ["sw.p2", "atem.eth", "net", "Switcher control"],
  ["sw.p3", "resi.eth", "net", "Stream out"],
  ["sw.p4", "mbp.eth", "net", "ATEM Software Control, Companion"],
  ["sw.p16", "wall.net", "net", "Internet uplink (to confirm)"],
  ["mbp.usb", "sdxl.usb", "net", "Stream Deck, USB", "usb"],
  ["wall.ac", "p1.in", "power", "Wall to conditioner"],
  ["p1.o1", "ups.in", "power", "Conditioner to UPS"],
  ["ups.o1", "atem.pwr", "power", "UPS: switcher"],
  ["ups.o2", "hyper.pwr", "power", "UPS: recorder"],
  ["ups.o3", "sw.pwr", "power", "UPS: network switch"],
  ["p1.o2", "nova.pwr", "power", "LED processor"],
  ["p1.o3", "resi.pwr", "power", "Resi encoder"],
  ["p1.o4", "cosmo.pwr", "power", "Cosmo C2 receiver"],
  ["p1.o5", "mc.usb", "power", "Micro Converter (USB adapter)"],
  ["p1.o6", "solidcom.pwr", "power", "Solidcom charging case"],
  ["p1.o7", "mon.pwr", "power", "Booth monitor"],
  ["p1.o8", "mbp.pwr", "power", "MacBook charger"],
].map(([from, to, layer, label, style], index) => ({ index, from, to, layer, label, style }));

const WIRELESS = [
  { from: [48.5, -52.5, 38.5], owner: "cam2", label: "Cam 2 wireless" },
  { from: [54.3, -26, 49.6], owner: "cam4", label: "Cam 4 wireless" },
];
const RX_ANTENNA = [-6, -9.5, TOP + 6];

const USED = new Map();
for (const cable of CABLES) {
  USED.set(cable.from, cable);
  USED.set(cable.to, cable);
}

// ---------- geometry helpers

let P = null;
const at = (point) => iso(point, P);
const add3v = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale3v = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
let VIEWER = [0, 1];
let NEAR_WALL = 1;
const sees = (f) => {
  const [nx, ny] = normalOf(f);
  return nx * VIEWER[0] + ny * VIEWER[1] > 0.04;
};

const box = (x0, y0, z0, x1, y1, z1, style = {}, r = 0.12) => solidSvg(slabOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r }, z0, z1 - z0, P, 2), { tone: "mid", ...style });
const cyl = (x, y, r, z0, z1, style = {}) => solidSvg(cylinder(x, y, r, z0, z1 - z0, P, 28), { tone: "mid", ...style });
const L = (d, style) => lineSvg(d, style);
const quad = (f, u0, u1, z0, z1) => pathOf([worldOn(f, u0, z0), worldOn(f, u1, z0), worldOn(f, u1, z1), worldOn(f, u0, z1)].map(at), true);
const seg = (a, b) => pathOf([at(a), at(b)]);
const faceRing = (f, u, z, r, steps = 16) => sideRing(worldOn(f, u, z), r, f.axis === "y" ? "y" : "x", P, steps);

function faceText(f, u, z, text, { size = 0.5, tone = "mid", anchor = "start", cls = "" } = {}) {
  const o = worldOn(f, u, z);
  const n = normalOf(f);
  const along = [n[1], -n[0], 0];
  const O = at(o);
  const T = at(add3v(o, along));
  const D = at(add3v(o, [0, 0, -1]));
  const m = [T[0] - O[0], T[1] - O[1], D[0] - O[0], D[1] - O[1], O[0], O[1]].map((v) => Math.round(v * 1000) / 1000);
  return `<text class="iso-face-text ${cls}" data-tone="${tone}" transform="matrix(${m.join(" ")})" font-size="${size}" text-anchor="${anchor}">${text}</text>`;
}

const toneOfPort = (id) => {
  const cable = USED.get(id);
  return cable ? cable.layer : null;
};

function glyph(id) {
  const p = PORTS[id];
  if (!sees(p.face)) return "";
  const f = p.face;
  const { u, z } = p;
  const layer = toneOfPort(id);
  let d = "";
  if (p.kind === "bnc") d = faceRing(f, u, z, 0.24) + faceRing(f, u, z, 0.09, 10);
  else if (p.kind === "rj45") d = quad(f, u - 0.17, u + 0.17, z - 0.15, z + 0.15) + quad(f, u - 0.07, u + 0.07, z + 0.15, z + 0.22);
  else if (p.kind === "outlet") d = quad(f, u - 0.32, u + 0.32, z - 0.48, z + 0.48) + seg(worldOn(f, u - 0.12, z + 0.05), worldOn(f, u - 0.12, z + 0.25)) + seg(worldOn(f, u + 0.12, z + 0.05), worldOn(f, u + 0.12, z + 0.25)) + faceRing(f, u, z - 0.22, 0.06, 8);
  else if (p.kind === "iec") d = quad(f, u - 0.38, u + 0.38, z - 0.25, z + 0.25) + quad(f, u - 0.22, u + 0.22, z - 0.1, z + 0.1);
  else if (p.kind === "xlr") d = faceRing(f, u, z, 0.36, 20) + faceRing(f, u - 0.12, z + 0.06, 0.03, 6) + faceRing(f, u + 0.12, z + 0.06, 0.03, 6) + faceRing(f, u, z - 0.12, 0.03, 6);
  else if (p.kind === "hdmi") d = quad(f, u - 0.28, u + 0.28, z - 0.1, z + 0.1);
  else if (p.kind === "usb") d = quad(f, u - 0.16, u + 0.16, z - 0.07, z + 0.07);
  else if (p.kind === "cord") d = faceRing(f, u, z, 0.26) + faceRing(f, u, z, 0.14, 10);
  return `<path class="rk-port${layer ? " rk-used" : ""}" data-port="${id}"${layer ? ` data-layer="${layer}"` : ""} d="${d}"/>`;
}

const glyphsOf = (owner) => Object.keys(PORTS).filter((id) => PORTS[id].owner === owner).map(glyph).join("");
const screws = (f, u0, u1, z) => dotsSvg([at(worldOn(f, u0, z)), at(worldOn(f, u1, z))], { size: 0.7, tone: "mid" });
const vents = (f, u0, z0, z1, count, step) => L(Array.from({ length: count }, (_, i) => seg(worldOn(f, u0 + i * step, z0), worldOn(f, u0 + i * step, z1))).join(""), { tone: "faint" });

// ---------- front panels

const F = faceY(FRONT, 1);

function frontOf(unit) {
  const z0 = uz(unit.u);
  const z1 = uz(unit.u + unit.h);
  const zm = (z0 + z1) / 2;
  const out = [screws(F, -9.05, 9.05, zm)];
  const line = (d, tone = "lo") => out.push(L(d, { tone }));
  const text = (u, z, s, opts) => out.push(faceText(F, u, z, s, opts));
  if (unit.kind === "power1") {
    text(-8.2, zm - 0.2, "RADIAL POWER-1", { size: 0.55, tone: "hi" });
    out.push(glyph("p1.f1"), glyph("p1.f2"), glyph("p1.f3"));
    line(quad(F, 7, 8.2, zm - 0.4, zm + 0.4), "mid");
    line(quad(F, 7.15, 8.05, zm - 0.25, zm + 0.25));
  } else if (unit.kind === "ups") {
    text(-8.2, zm - 0.2, "CyberPower 1000VA", { size: 0.55, tone: "hi" });
    line(quad(F, -1.6, 1.6, zm - 0.45, zm + 0.45), "mid");
    out.push(dotsSvg([2.4, 3, 3.6].map((u) => at(worldOn(F, u, zm))), { size: 0.9, tone: "mid" }));
    out.push(vents(F, 4.6, zm - 0.45, zm + 0.45, 14, 0.28));
  } else if (unit.kind === "switch") {
    text(-8.2, zm - 0.2, "tp-link", { size: 0.6, tone: "hi" });
    for (let i = 1; i <= 16; i++) out.push(glyph(`sw.p${i}`));
    out.push(dotsSvg(Array.from({ length: 8 }, (_, i) => at(worldOn(F, 1.6 + i * 0.5, zm))), { size: 0.55, tone: "mid" }));
  } else if (unit.kind === "atem") {
    text(-8.2, zm - 0.18, "ATEM 2 M/E CONSTELLATION HD", { size: 0.5, tone: "hi" });
    line(quad(F, 2.3, 4.9, zm - 0.45, zm + 0.45), "mid");
    out.push(dotsSvg([5.6, 6.2, 6.8, 7.4].map((u) => at(worldOn(F, u, zm))), { size: 0.9, tone: "mid" }));
    line(faceRing(F, 8.3, zm, 0.3), "mid");
  } else if (unit.kind === "nova") {
    text(-8.2, zm + 0.6, "NOVASTAR", { size: 0.7, tone: "hi" });
    text(-8.2, zm - 0.4, "LED display processor", { size: 0.45, tone: "mid" });
    line(quad(F, -0.5, 3.5, zm - 0.9, zm + 0.9), "mid");
    line(faceRing(F, 5, zm, 0.8, 24), "mid");
    out.push(dotsSvg([6.6, 7.3, 8].map((u) => at(worldOn(F, u, zm))), { size: 1, tone: "mid" }));
  } else if (unit.kind === "drawer") {
    line(quad(F, -8.8, 8.8, z0 + 0.3, z1 - 0.3), "faint");
    line(quad(F, -4, 4, zm + 0.6, zm + 1.1), "mid");
    line(faceRing(F, 6.8, zm + 0.85, 0.25), "mid");
    text(0, zm - 1.2, "headsets · headphones · badges", { size: 0.5, tone: "lo", anchor: "middle" });
  } else if (unit.kind === "tray") {
    line(quad(F, -3, 3, z0 + 0.25, z0 + 0.55), "mid");
    text(0, z1 - 0.3, "stores MacBook · Stream Deck XL · monitor", { size: 0.42, tone: "lo", anchor: "middle" });
  }
  return out.join("");
}

function itemFront(id) {
  const it = ITEMS[id];
  const z0 = uz(unitOf(it.shelf).u) + 0.15;
  const z1 = z0 + it.h;
  const zm = (z0 + z1) / 2;
  const f = faceY(FRONT - 0.3, 1);
  const out = [];
  if (it.kind === "hyper") {
    out.push(L(quad(f, -8.5, -6.4, zm - 0.45, zm + 0.45), { tone: "mid" }));
    out.push(L(quad(f, -5.8, -3.6, zm + 0.15, zm + 0.3) + quad(f, -5.8, -3.6, zm - 0.3, zm - 0.15), { tone: "lo" }));
    out.push(dotsSvg([-3, -2.4, -1.8, -1.2].map((u) => at(worldOn(f, u, zm))), { size: 0.9, tone: "mid" }));
    out.push(faceText(f, -8.5, z0 + 0.15, "HyperDeck", { size: 0.35, tone: "hi" }));
  } else if (it.kind === "resi") {
    out.push(faceText(f, 1, zm - 0.18, "resi", { size: 0.7, tone: "hi" }));
    out.push(dotsSvg([at(worldOn(f, 8, zm))], { size: 1, tone: "hi" }));
    out.push(vents(f, 4.5, zm - 0.4, zm + 0.4, 10, 0.3));
  } else if (it.kind === "solidcom") {
    out.push(L(quad(f, -3, 3, zm - 0.2, zm + 0.2), { tone: "mid" }));
    out.push(L(seg(worldOn(f, -7.6, z1 - 0.45), worldOn(f, 7.6, z1 - 0.45)), { tone: "lo" }));
    out.push(faceText(f, -7, z0 + 0.25, "SOLIDCOM C1 PRO · 8", { size: 0.4, tone: "hi" }));
  }
  return out.join("");
}

function rearOfUnit(unit) {
  const f = faceY(rearOf(unit), -1);
  const z0 = uz(unit.u);
  const z1 = uz(unit.u + unit.h);
  const out = [glyphsOf(unit.id)];
  if (unit.kind === "atem") {
    out.push(faceText(f, 8.3, z0 + 0.08, "IN 1–20", { size: 0.28, tone: "lo" }));
    out.push(faceText(f, 0.8, z0 + 0.08, "OUT 1–12", { size: 0.28, tone: "lo" }));
  }
  if (unit.kind === "nova") out.push(vents(f, -5.6, z0 + 0.4, z1 - 0.4, 10, 0.35));
  if (unit.kind === "ups") out.push(vents(f, -4.4, z0 + 0.3, z1 - 0.3, 14, 0.3));
  const mark = { p1: "POWER-1", ups: "UPS", sw: "TL-SG1016PE", atem: "CONSTELLATION", nova: "NOVASTAR" }[unit.id];
  if (mark && unit.id !== "atem") out.push(faceText(f, -BODY + 0.3, z1 - 0.55, mark, { size: 0.42, tone: "hi", anchor: "end" }));
  return out.join("");
}

// ---------- rack

function drawUnit(unit) {
  const z0 = uz(unit.u) + 0.03;
  const z1 = uz(unit.u + unit.h) - 0.03;
  const frontSeen = sees(F);
  const rearSeen = !frontSeen && VIEWER[1] < -0.04;
  const sel = (id) => `data-id="${id}"`;
  if (unit.kind === "shelf" || unit.kind === "tray") {
    const parts = [];
    const back = FRONT - unit.depth;
    parts.push(box(-BODY, back, z0, BODY, FRONT - 0.3, z0 + 0.15, { tone: "lo" }));
    const lip = box(-RAIL, FRONT - 0.3, z0, RAIL, FRONT, z0 + (unit.kind === "tray" ? 1.6 : 0.55), { tone: "mid" });
    const items = (unit.items || []).map((id) => {
      const it = ITEMS[id];
      const solid = box(it.x0, FRONT - 0.3 - it.depth, z0 + 0.12, it.x1, FRONT - 0.3, z0 + 0.12 + it.h, { tone: "mid" }, 0.15);
      const detail = (frontSeen ? itemFront(id) : "") + (rearSeen ? glyphsOf(id) : "");
      return { depth: depthOf([(it.x0 + it.x1) / 2, FRONT - it.depth / 2, z0], P), svg: `<g class="rk-hit" ${sel(id)}>${solid}${detail}</g>` };
    });
    items.sort((a, b) => a.depth - b.depth);
    const tray = parts.join("");
    const front = frontSeen ? screws(F, -9.05, 9.05, (z0 + z1) / 2) + frontOf(unit) : "";
    const body = frontSeen ? tray + items.map((i) => i.svg).join("") + lip + front : lip + tray + items.map((i) => i.svg).join("");
    return `<g class="rk-hit" ${sel(unit.id)}>${body}</g>`;
  }
  const back = rearOf(unit);
  const bodySolid = box(-BODY, back, z0, BODY, FRONT - 0.35, z1, { tone: "mid", lit: !frontSeen });
  const panel = box(-RAIL, FRONT - 0.35, z0, RAIL, FRONT, z1, { tone: "mid", lit: unit.id === "atem" });
  const order = frontSeen ? [bodySolid, panel, frontOf(unit)] : [panel, bodySolid, rearSeen ? rearOfUnit(unit) : ""];
  return `<g class="rk-hit" ${sel(unit.id)}>${order.join("")}</g>`;
}

function drawSpare(unit) {
  const z0 = uz(unit.u);
  const z1 = uz(unit.u + unit.h);
  const out = [];
  const f = sees(F) ? F : faceY(-13, -1);
  out.push(`<path class="rk-spare" d="${quad(f, -RAIL + 0.2, RAIL - 0.2, z0 + 0.15, z1 - 0.15)}"/>`);
  for (let n = 1; n < unit.h; n++) out.push(L(seg(worldOn(f, -RAIL + 0.2, z0 + n * UH), worldOn(f, RAIL - 0.2, z0 + n * UH)), { tone: "faint", dashed: true }));
  out.push(faceText(f, 0, (z0 + z1) / 2 - 0.4, "6U SPARE", { size: 1.2, tone: "mid", anchor: "middle" }));
  return `<g class="rk-hit" data-id="spare">${out.join("")}</g>`;
}

function rails() {
  const out = [];
  for (const y of [FRONT, -13]) {
    const f = faceY(y, y > 0 ? 1 : -1);
    if (!sees(f)) continue;
    for (const [u0, u1] of [[-RAIL - 0.9, -RAIL], [RAIL, RAIL + 0.9]]) {
      out.push(`<path class="rk-rail" d="${quad(f, u0, u1, U0, CASE_TOP)}"/>`);
      out.push(L(quad(f, u0, u1, U0, CASE_TOP), { tone: "lo" }));
      const holes = [];
      for (let n = 0; n < 18; n++) for (const dz of [0.25, 0.875, 1.5]) holes.push(at(worldOn(f, (u0 + u1) / 2, U0 + n * UH + dz)));
      out.push(dotsSvg(holes, { size: 0.45, tone: "lo" }));
    }
  }
  return out.join("");
}

function microConverter() {
  const z0 = uz(5);
  const solid = box(3.2, -14.4, z0, 6.4, -13.1, z0 + 0.9, { tone: "mid" }, 0.1);
  const rear = VIEWER[1] < -0.04 ? glyphsOf("mc") : "";
  return `<g class="rk-hit" data-id="mc">${solid}${rear}</g>`;
}

function topDevices() {
  const list = [];
  const ptz = [];
  ptz.push(box(-3.3, 3.5, TOP, 3.3, 10.1, TOP + 1.8, { tone: "mid" }, 0.6));
  ptz.push(cyl(0, 6.8, 2.4, TOP + 1.8, TOP + 2.6, { tone: "lo" }));
  ptz.push(box(-2.6, 4.2, TOP + 2.6, 2.6, 9.4, TOP + 3.4, { tone: "mid" }, 0.8));
  ptz.push(box(-1.9, 4.4, TOP + 3.4, -1.1, 9.2, TOP + 7.2, { tone: "mid" }, 0.3));
  ptz.push(box(1.1, 4.4, TOP + 3.4, 1.9, 9.2, TOP + 7.2, { tone: "mid" }, 0.3));
  ptz.push(box(-1.6, 4.6, TOP + 3.8, 1.6, 9.6, TOP + 6.8, { tone: "hi", lit: true }, 0.6));
  const lens = faceY(9.6, 1);
  if (sees(lens)) ptz.push(L(faceRing(lens, 0, TOP + 5.3, 1.1, 24) + faceRing(lens, 0, TOP + 5.3, 0.6, 18), { tone: "hi" }));
  if (VIEWER[1] < -0.04) ptz.push(glyphsOf("ptz"));
  list.push({ depth: depthOf([0, 6.8, TOP], P), svg: `<g class="rk-hit" data-id="ptz">${ptz.join("")}</g>` });
  const rx = [box(-9, -13, TOP, -3, -6, TOP + 1.6, { tone: "mid" }, 0.3)];
  const ant = [[-8.4, -12.4], [-3.6, -12.4], [-8.4, -6.6], [-3.6, -6.6]];
  rx.push(L(ant.map(([x, y]) => seg([x, y, TOP + 1.6], [x + (x < -6 ? -0.8 : 0.8), y, TOP + 6])).join(""), { tone: "mid" }));
  if (VIEWER[1] < -0.04) rx.push(glyphsOf("cosmo"));
  list.push({ depth: depthOf([-6, -9.5, TOP], P), svg: `<g class="rk-hit" data-id="cosmo">${rx.join("")}</g>` });
  list.sort((a, b) => a.depth - b.depth);
  return list.map((i) => i.svg).join("");
}

function drawRack() {
  const out = [];
  out.push(`<path class="iso-halo" d="${haloOf(CASE, 0, 4, P)}"/>`);
  const casters = [[-10, -13], [10, -13], [-10, 13], [10, 13]].sort((a, b) => depthOf([...a, 0], P) - depthOf([...b, 0], P));
  for (const [x, y] of casters) {
    out.push(box(x - 1, y - 1, 3.2, x + 1, y + 1, 4, { tone: "lo" }, 0.2));
    out.push(cyl(x, y, 1.4, 0, 3.2, { tone: "lo" }));
  }
  out.push(box(CASE.x, CASE.y, 4, CASE.x + CASE.w, CASE.y + CASE.d, U0, { tone: "mid" }, 0.6));
  const nearX = VIEWER[0] > 0 ? 1 : -1;
  const wall = (side) => (side > 0 ? box(10.5, CASE.y, U0, 12, CASE.y + CASE.d, CASE_TOP, { tone: "mid" }, 0.3) : box(-12, CASE.y, U0, -10.5, CASE.y + CASE.d, CASE_TOP, { tone: "mid" }, 0.3));
  out.push(wall(-nearX));
  const inner = faceX(nearX > 0 ? -10.5 : 10.5, nearX);
  out.push(`<path class="rk-inside" d="${quad(inner, CASE.y, CASE.y + CASE.d, U0, CASE_TOP)}"/>`);
  out.push(rails());
  for (const unit of UNITS) out.push(unit.spare ? drawSpare(unit) : drawUnit(unit));
  out.push(microConverter());
  out.push(`<g class="rk-near-wall" style="opacity:${NEAR_WALL.toFixed(3)}">${wall(nearX)}</g>`);
  const sideFace = faceX(nearX > 0 ? 12 : -12, nearX);
  out.push(faceText(sideFace, 0, 22, "ProX T-18RSP24DST", { size: 1.1, tone: "lo", anchor: "middle" }));
  for (const y of [-10, 10]) out.push(L(quad(sideFace, y - 2.2, y + 2.2, 30.5, 31.6), { tone: "lo" }));
  out.push(box(CASE.x, CASE.y, CASE_TOP, CASE.x + CASE.w, CASE.y + CASE.d, TOP, { tone: "mid" }, 0.6));
  out.push(L(planOutline(insetPlan({ ...CASE, r: 0.6 }, 1.2), TOP, P), { tone: "faint" }));
  out.push(topDevices());
  return out.join("");
}

// ---------- outside the rack

function desk() {
  const out = [];
  const legs = [[17, -7], [39, -7], [17, 13], [39, 13]].sort((a, b) => depthOf([...a, 0], P) - depthOf([...b, 0], P));
  for (const [x, y] of legs) out.push(cyl(x, y, 0.5, 0, 27, { tone: "lo" }));
  out.push(box(16, -8, 27, 40, 14, 28.5, { tone: "mid" }, 0.8));
  out.push(L(planOutline({ x: 17, y: -7, w: 22, d: 20, r: 0.4 }, 28.5, P), { tone: "faint" }));
  const parts = [];
  const mon = [];
  mon.push(box(26.5, -7, 28.5, 31.5, -3.5, 28.9, { tone: "lo" }, 0.4));
  mon.push(box(28.6, -5.9, 28.9, 29.4, -5.3, 31.2, { tone: "lo" }, 0.1));
  mon.push(box(19.5, -5.6, 31, 38.5, -4.8, 42, { tone: "mid" }, 0.2));
  const screen = faceY(-4.8, 1);
  if (sees(screen)) {
    mon.push(`<path class="rk-screen" d="${quad(screen, 20, 38, 31.5, 41.5)}"/>`);
    const grid = [];
    for (const u of [26, 32]) grid.push(seg(worldOn(screen, u, 31.5), worldOn(screen, u, 36.5)));
    grid.push(seg(worldOn(screen, 29, 36.5), worldOn(screen, 29, 41.5)));
    grid.push(seg(worldOn(screen, 20, 36.5), worldOn(screen, 38, 36.5)));
    grid.push(seg(worldOn(screen, 20, 34), worldOn(screen, 38, 34)));
    mon.push(L(grid.join(""), { tone: "mid" }));
    mon.push(L(quad(screen, 20.3, 28.7, 36.8, 41.2), { tone: "green" }));
    mon.push(L(quad(screen, 29.3, 37.7, 36.8, 41.2), { tone: "red" }));
  }
  if (VIEWER[1] < -0.04) mon.push(glyphsOf("mon"));
  parts.push({ depth: depthOf([29, -5, 30], P), svg: `<g class="rk-hit" data-id="mon">${mon.join("")}</g>` });
  const mbp = [box(22, 3, 28.5, 33, 10.5, 29, { tone: "mid" }, 0.4), box(22, 2.6, 29, 33, 3, 36.2, { tone: "mid" }, 0.2)];
  const lcd = faceY(3, 1);
  if (sees(lcd)) mbp.push(`<path class="rk-screen" d="${quad(lcd, 22.5, 32.5, 29.6, 35.7)}"/>`);
  mbp.push(L(planOutline({ x: 23.2, y: 3.6, w: 8.6, d: 3.4, r: 0.2 }, 29, P), { tone: "faint" }));
  if (VIEWER[0] < -0.04) mbp.push(glyphsOf("mbp"));
  parts.push({ depth: depthOf([27.5, 6.5, 29], P), svg: `<g class="rk-hit" data-id="mbp">${mbp.join("")}</g>` });
  const sd = [box(34, 4, 28.5, 39.2, 8.2, 29.6, { tone: "mid" }, 0.3)];
  const keys = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) keys.push(at([34.5 + c * 0.6, 4.6 + r * 0.95, 29.6]));
  sd.push(dotsSvg(keys, { size: 1.1, tone: "hi" }));
  if (VIEWER[1] < -0.04) sd.push(glyphsOf("sdxl"));
  parts.push({ depth: depthOf([36.6, 6, 29], P), svg: `<g class="rk-hit" data-id="sdxl">${sd.join("")}</g>` });
  parts.sort((a, b) => a.depth - b.depth);
  return `<g class="rk-hit" data-id="desk">${out.join("")}</g>${parts.map((p) => p.svg).join("")}`;
}

function camera(x, y, z, { lens = 5 } = {}) {
  const out = [];
  out.push(box(x - 2.6, y - 3.5, z, x + 2.6, y + 3, z + 4.4, { tone: "mid" }, 0.4));
  out.push(box(x - 1.4, y + 3, z + 0.6, x + 1.4, y + 3 + lens, z + 3.4, { tone: "mid" }, 0.3));
  const f = faceY(y + 3 + lens, 1);
  if (sees(f)) out.push(L(faceRing(f, x, z + 2, 0.9, 20), { tone: "hi" }));
  out.push(box(x - 1.8, y - 3, z + 4.4, x + 1.8, y + 1, z + 6, { tone: "mid" }, 0.3));
  return out.join("");
}

function tx(x, y, z) {
  return box(x - 1.4, y - 1.5, z, x + 1.4, y + 1.5, z + 1, { tone: "lo" }, 0.2) + L(seg([x, y, z + 1], [x, y, z + 4]), { tone: "mid" });
}

function outside() {
  const list = [];
  const push = (id, center, svg) => list.push({ depth: depthOf(center, P), svg: `<g class="rk-hit" data-id="${id}">${svg}</g>` });
  {
    const out = [];
    const [cx, cy] = [30, -30];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      out.push(L(seg([cx, cy, 38], [cx + Math.cos(a) * 9, cy + Math.sin(a) * 9, 0]), { tone: "mid" }));
    }
    out.push(cyl(cx, cy, 1.6, 38, 40.5, { tone: "lo" }));
    out.push(camera(30, -30, 40.5));
    if (VIEWER[1] < -0.04) out.push(glyphsOf("cam1"));
    push("cam1", [cx, cy, 20], out.join(""));
  }
  {
    const out = [];
    for (const x of [40, 56]) out.push(L(seg([x, -52, 0], [x, -52, 30]) + seg([x, -52, 0], [x - 2.5, -55, 0]) + seg([x, -52, 0], [x + 2.5, -49, 0]), { tone: "mid" }));
    out.push(box(38.5, -53, 30, 57.5, -51, 31, { tone: "mid" }, 0.2));
    out.push(camera(48.5, -52, 31, { lens: 3 }));
    out.push(tx(48.5, -54.5, 37));
    push("cam2", [48, -52, 20], out.join(""));
  }
  {
    const out = [];
    out.push(cyl(54.3, -26, 0.45, 0, 42, { tone: "lo" }));
    out.push(camera(54.3, -26, 42, { lens: 3 }));
    out.push(tx(54.3, -28.5, 48.4));
    push("cam4", [54, -26, 20], out.join(""));
  }
  {
    const out = [];
    for (const [x, y] of [[15, -61], [29, -61], [15, -51], [29, -51]]) out.push(cyl(x, y, 0.45, 0, 28, { tone: "lo" }));
    out.push(box(14, -62, 28, 30, -50, 29, { tone: "mid" }, 0.4));
    out.push(box(16, -57, 29, 24.5, -51, 29.5, { tone: "mid" }, 0.3));
    out.push(box(16, -57.4, 29.5, 24.5, -57, 35.4, { tone: "mid" }, 0.2));
    out.push(box(26, -60, 29, 29.6, -53, 31.6, { tone: "mid" }, 0.3));
    const f = faceX(26, -1);
    if (sees(f)) out.push(faceText(f, -59.4, 29.4, "DeckLink Duo 2", { size: 0.42, tone: "lo" }));
    out.push(glyphsOf("propres"));
    push("propres", [22, -56, 20], out.join(""));
  }
  {
    const out = [];
    out.push(box(-6, -68, 0, 8, -62, 26, { tone: "lo" }, 0.4));
    out.push(box(-8, -70, 26, 10, -60, 29.5, { tone: "mid" }, 0.5));
    const faders = [];
    for (let i = 0; i < 12; i++) faders.push(lineOnTop([-6.5 + i * 1.3, -68.5], [-6.5 + i * 1.3, -64], 29.5, P));
    out.push(L(faders.join(""), { tone: "lo" }));
    out.push(dotsSvg(Array.from({ length: 12 }, (_, i) => at([-6.5 + i * 1.3, -66 + ((i * 7) % 5) * 0.4, 29.5])), { size: 1.2, tone: "hi" }));
    out.push(glyphsOf("foh"));
    push("foh", [1, -65, 15], out.join(""));
  }
  {
    const out = [];
    out.push(box(-18, -36, 0, -16.5, -26, 24, { tone: "lo" }, 0));
    out.push(L(quad(faceX(-18, -1), -30, -28, 12.6, 15.4) + quad(faceX(-18, -1), -33.7, -31.5, 13.1, 14.9), { tone: "mid" }));
    out.push(glyphsOf("wall"));
    push("wall", [-17, -31, 12], out.join(""));
  }
  {
    const out = [];
    for (const x of [-54, -38]) out.push(box(x - 3, -48, 0, x + 3, -42, 0.8, { tone: "lo" }, 0.3) + box(x - 0.5, -45.4, 0.8, x + 0.5, -44.6, 8, { tone: "lo" }, 0.1));
    out.push(box(-58, -46, 8, -34, -44, 34, { tone: "mid" }, 0.1));
    const f = faceY(-46, -1);
    if (sees(f)) {
      out.push(`<path class="rk-led" d="${quad(f, -57.6, -34.4, 8.4, 33.6)}"/>`);
      const grid = [];
      for (let u = -52; u < -34; u += 6) grid.push(seg(worldOn(f, u, 8.4), worldOn(f, u, 33.6)));
      for (let z = 14.5; z < 33; z += 6.3) grid.push(seg(worldOn(f, -57.6, z), worldOn(f, -34.4, z)));
      out.push(L(grid.join(""), { tone: "lo" }));
    }
    out.push(glyphsOf("led"));
    push("led", [-46, -45, 20], out.join(""));
  }
  return list;
}


// ---------- cable routes
// Orthogonal runs read cleanly in isometric. Rack-to-rack cables stay in a plane behind the rack.
// Everything else drops down a riser plane behind the case, joins a floor spine, then runs out to its device.

const IN_RACK = new Set(["p1", "ups", "sw", "atem", "nova", "hyper", "resi", "solidcom", "mc"]);
const ON_TOP = new Set(["ptz", "cosmo"]);
const ON_DESK = new Set(["mbp", "sdxl", "mon"]);
const FLOOR = 0.45;

function bezier(a, b, c, d, steps = 12) {
  const out = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const s = 1 - t;
    out.push([0, 1, 2].map((k) => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
  }
  return out;
}

function rounded(points, radius = 1) {
  const clean = points.filter((p, i) => i === 0 || Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1], p[2] - points[i - 1][2]) > 1e-6);
  const out = [clean[0]];
  for (let i = 1; i < clean.length - 1; i++) {
    const [a, b, c] = [clean[i - 1], clean[i], clean[i + 1]];
    const la = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const lc = Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]);
    const r = Math.min(radius, la / 2, lc / 2);
    const p0 = b.map((v, k) => v + ((a[k] - v) / la) * r);
    const p1 = b.map((v, k) => v + ((c[k] - v) / lc) * r);
    for (let j = 0; j <= 4; j++) {
      const t = j / 4;
      out.push([0, 1, 2].map((k) => (1 - t) * (1 - t) * p0[k] + 2 * (1 - t) * t * b[k] + t * t * p1[k]));
    }
  }
  out.push(clean[clean.length - 1]);
  return out;
}

// A front-panel port reaches the rear through the gap between the rails and the side wall.
function exitOf(p, lane) {
  if (p.n[1] > 0 && IN_RACK.has(p.owner)) {
    const gx = GAP_X + (lane % 4) * 0.12;
    const z = p.z;
    const lead = [p.pos, [p.u, FRONT + 0.8, z], [gx, FRONT + 0.8, z], [gx, -15.3, z]];
    return { lead, end: { pos: [gx, -15.3, z], n: [0, -1, 0], owner: p.owner } };
  }
  return { lead: [p.pos], end: p };
}

const lanes = { inside: 0, outside: 0 };

function approach(p, out) {
  return add3v(p.pos, scale3v(p.n, out));
}

function toDesk(q, floorY) {
  const corner = [15.4, -8.6];
  return [[corner[0], floorY, FLOOR], [corner[0], corner[1], FLOOR], [corner[0], corner[1], 28.8], [17.2, -7.4, 28.8], [q[0], -7.4, 28.8], [q[0], q[1], 28.8], q];
}

function routeOf(cable) {
  let A = PORTS[cable.from];
  let B = PORTS[cable.to];
  const rackish = (p) => IN_RACK.has(p.owner) || ON_TOP.has(p.owner);
  if (!rackish(A) && rackish(B)) [A, B] = [B, A];
  const bothIn = rackish(A) && rackish(B);
  const lane = bothIn ? lanes.inside++ : lanes.outside++;
  const ea = exitOf(A, lane);
  const eb = exitOf(B, lane);
  const a = ea.end;
  const b = eb.end;
  let mid;
  if (bothIn && (ON_TOP.has(A.owner) || ON_TOP.has(B.owner))) {
    const [top, low] = ON_TOP.has(A.owner) ? [a, b] : [b, a];
    const y = -15.7 - lane * 0.2;
    const path = [top.pos, [top.pos[0], top.pos[1] - 0.6, top.pos[2]], [top.pos[0], y, top.pos[2]], [top.pos[0], y, low.pos[2]], [low.pos[0], y, low.pos[2]], low.pos];
    mid = top === a ? path : path.reverse();
  } else if (bothIn) {
    const y = Math.min(a.pos[1], b.pos[1]) - 0.6 - lane * 0.16;
    mid = [a.pos, [a.pos[0], y, a.pos[2]], [a.pos[0], y, b.pos[2]], [b.pos[0], y, b.pos[2]], b.pos];
  } else if (!rackish(A)) {
    const qa = approach(a, 1.2);
    const qb = approach(b, 1.2);
    mid = [a.pos, qa, [qa[0], qa[1], qb[2]], [qa[0], qb[1], qb[2]], qb, b.pos];
  } else {
    const riser = -15.7 - lane * 0.2;
    const spine = -19 - lane * 0.5;
    const start = ON_TOP.has(a.owner) ? [a.pos, [a.pos[0], a.pos[1] - 0.6, a.pos[2]], [a.pos[0], riser, a.pos[2]]] : [a.pos, [a.pos[0], riser, a.pos[2]]];
    const down = [a.pos[0], riser, FLOOR];
    const q = approach(b, ON_DESK.has(b.owner) ? 0.9 : 2);
    let tail;
    if (ON_DESK.has(b.owner)) tail = [[a.pos[0], spine, FLOOR], ...toDesk(q, spine)];
    else tail = [[a.pos[0], spine, FLOOR], [q[0], spine, FLOOR], [q[0], q[1], FLOOR], q];
    mid = [...start, down, ...tail, b.pos];
  }
  const full = [...ea.lead.slice(0, -1), ...mid, ...eb.lead.slice(0, -1).reverse()];
  const ordered = PORTS[cable.from] === A ? full : full.reverse();
  return rounded(ordered, bothIn ? 0.5 : 1.4);
}

const ROUTES = CABLES.map(routeOf);

// ---------- labels and flags (screen space)

const FRONT_LABELS = [
  { id: "ptz", text: "Cam 3 · Canon CR-N300 PTZ", at: [-3.3, 6.8, TOP + 4] },
  { id: "cosmo", text: "Cosmo C2 receiver", at: [-9, -9.5, TOP + 1] },
  ...UNITS.map((u) => ({ id: u.id, unit: u })).reverse(),
];

const UNIT_LABEL = {
  director: "Director shelf",
  comms: "Comms shelf · Solidcom charging case",
  drawer: "Locking drawer · headsets, badges",
  nova: "NovaStar LED processor",
  atem: "ATEM 2 M/E Constellation HD",
  shelf: "Shelf · HyperDeck HD Plus + Resi",
  sw: "TP-Link TL-SG1016PE · 8× PoE+",
  spare: "Spare · 6U open",
  ups: "CyberPower 1000VA UPS",
  p1: "Radial Power-1 conditioner",
};
const uRange = (u) => (u.h > 1 ? `U${u.u + u.h - 1}–${u.u}` : `U${u.u}`);

const RIGHT_LABELS = [
  { id: "mon", text: "Booth monitor · multiview", at: [38.5, -5, 40] },
  { id: "mbp", text: "Booth MacBook · ATEM control + Companion", at: [33, 3, 34] },
  { id: "sdxl", text: "Stream Deck XL", at: [39.2, 6, 29.6] },
  { id: "desk", text: "Director desk · front lid on legs", at: [40, 14, 27.5] },
];

const OUT_LABELS = [
  { id: "cam1", text: "Cam 1 · Studio Camera G2", at: [30, -30, 47], dy: -10 },
  { id: "cam2", text: "Cam 2 · slider", at: [48.5, -52, 40], dy: -8 },
  { id: "cam4", text: "Cam 4 · monopod", at: [54.3, -26, 53], dy: -8 },
  { id: "propres", text: "ProPresenter + DeckLink Duo 2?", at: [20, -54, 36], dy: -14 },
  { id: "foh", text: "FOH board", at: [1, -65, 30], dy: -10 },
  { id: "wall", text: "Wall · AC + network drop", at: [-14, -36.5, 24], dy: -8 },
  { id: "led", text: "LED wall", at: [-42, -21, 34.5], dy: -8 },
  { id: "desk", text: "Director desk", at: [28, 3, 42.5], dy: -6 },
  { id: "ptz", text: "PTZ", at: [0, 6.8, TOP + 7.5], dy: -6 },
  { id: "cosmo", text: "Cosmo RX", at: [-6, -9.5, TOP + 6.2], dy: -6 },
];

const flagAt = (flag) => {
  if (Array.isArray(flag.at)) return flag.at;
  const spots = { propres: [29.6, -60, 31.6], mc: [4.8, -14.4, uz(5) + 0.9], sw: [GAP_X, FRONT - 2, uz(9) + 1.7], wall: [-17.25, -31, 24], p1: [-5, 4, uz(1) + 1.5] };
  return spots[flag.at];
};

// ---------- camera

const PRESETS = {
  front: { label: "Front · every unit labeled" },
  rear: { label: "Rear · signal flow" },
  io: { label: "Rear · rack I/O close-up" },
};

const RACK_POINTS = [...boxCorners(CASE, 0, TOP + 7)];
const DESK_POINTS = boxCorners({ x: 16, y: -8, w: 24, d: 22 }, 0, 42);
const ALL_POINTS = [...RACK_POINTS, ...DESK_POINTS, ...boxCorners({ x: -54, y: -70, w: 112, d: 84 }, 0, 56)];

function fitFor(points, az, region) {
  const [x0, y0, x1, y1] = region;
  const fit = fitProjection(points, x1 - x0, y1 - y0, { pad: 8, azimuth: az });
  fit.origin = [fit.origin[0] + x0, fit.origin[1] + y0];
  const c = iso([0, 0, 20], fit);
  return { az, scale: fit.scale, sx: c[0], sy: c[1] };
}

const TARGETS = {
  front: fitFor([...RACK_POINTS, ...DESK_POINTS], 62, [330, 40, VIEW_W - 260, VIEW_H - 16]),
  rear: fitFor(ALL_POINTS, 242, [10, 50, VIEW_W - 10, VIEW_H - 4]),
  io: fitFor(RACK_POINTS, 250, [200, 30, VIEW_W - 330, VIEW_H - 12]),
};

function projectionOf(cam) {
  const base = { origin: [0, 0], scale: cam.scale, azimuth: cam.az, elevation: 30 };
  const c = iso([0, 0, 20], base);
  return { origin: [cam.sx - c[0], cam.sy - c[1]], scale: cam.scale, azimuth: cam.az, elevation: 30 };
}

// ---------- state

const state = {
  view: "front",
  cam: { ...TARGETS.front },
  goal: { ...TARGETS.front },
  layers: new Set(Object.keys(LAYERS)),
  hover: null,
  pick: null,
};

const stage = document.querySelector("[data-stage]");
const svg = stage.querySelector("svg");
const sceneLayer = svg.querySelector("[data-scene]");
const tip = document.querySelector("[data-tip]");
const readout = document.querySelector("[data-readout]");
const panel = document.querySelector("[data-panel]");
const still = matchMedia("(prefers-reduced-motion: reduce)");

function focusSet() {
  const target = state.hover || state.pick;
  if (!target) return null;
  const ids = new Set();
  const cables = new Set();
  if (target.cable !== undefined) {
    const c = CABLES[target.cable];
    cables.add(c.index);
    ids.add(ownerOf(c.from));
    ids.add(ownerOf(c.to));
    return { ids, cables, ports: new Set([c.from, c.to]) };
  }
  if (target.port) {
    const c = USED.get(target.port);
    ids.add(ownerOf(target.port));
    if (c) {
      cables.add(c.index);
      ids.add(ownerOf(c.from));
      ids.add(ownerOf(c.to));
      return { ids, cables, ports: new Set([c.from, c.to]) };
    }
    return { ids, cables, ports: new Set([target.port]) };
  }
  const id = target.id;
  const family = new Set([id]);
  for (const [item, it] of Object.entries(ITEMS)) if (it.shelf === id) family.add(item);
  if (id === "desk") ["mbp", "sdxl", "mon"].forEach((x) => family.add(x));
  ids.add(id);
  const ports = new Set();
  for (const c of CABLES) {
    if (family.has(ownerOf(c.from)) || family.has(ownerOf(c.to))) {
      cables.add(c.index);
      ids.add(ownerOf(c.from));
      ids.add(ownerOf(c.to));
      ports.add(c.from);
      ports.add(c.to);
    }
  }
  if (id === "cosmo") ["cam2", "cam4"].forEach((x) => ids.add(x));
  if (id === "cam2" || id === "cam4") ids.add("cosmo");
  return { ids, cables, ports, family };
}

function labelBlock(list, side, fx, P) {
  const anchors = list.map((l) => ({ ...l, p: at(l.at) }));
  const gap = 17;
  for (let i = 1; i < anchors.length; i++) anchors[i].y = Math.max(anchors[i].p[1], (anchors[i - 1].y ?? anchors[i - 1].p[1]) + gap);
  anchors[0].y = anchors[0].p[1];
  const overflow = anchors[anchors.length - 1].y - (VIEW_H - 14);
  if (overflow > 0) for (const a of anchors) a.y -= overflow;
  for (let i = anchors.length - 2; i >= 0; i--) anchors[i].y = Math.min(anchors[i].y, anchors[i + 1].y - gap);
  return anchors.map((a) => {
    const x = fx(a);
    const elbow = side < 0 ? x + 10 : x - 10;
    const anchor = side < 0 ? "end" : "start";
    const tx = side < 0 ? x - 4 : x + 4;
    return { ...a, x, elbow, anchor, tx };
  });
}

function overlay(rearness, closeness) {
  const out = [];
  const focus = focusSet();
  const dimmed = (id) => (focus && !focus.ids.has(id) && !(focus.family && focus.family.has(id)) ? " data-dim" : "");
  const frontness = 1 - rearness;
  if (frontness > 0.02) {
    const lefts = FRONT_LABELS.map((l) => {
      if (!l.unit) return l;
      const u = l.unit;
      const zm = (uz(u.u) + uz(u.u + u.h)) / 2;
      return { id: u.id, text: UNIT_LABEL[u.id], u: uRange(u), at: [-RAIL - 0.9, FRONT, zm] };
    });
    const minX = Math.min(...RACK_POINTS.map((p) => at(p)[0]));
    const placed = labelBlock(lefts, -1, () => minX - 28);
    out.push(`<g class="rk-labels" style="opacity:${frontness.toFixed(3)}">`);
    for (const l of placed) {
      out.push(`<g class="rk-label rk-hit" data-id="${l.id}"${dimmed(l.id)}><path class="rk-leader" d="M${l.p[0].toFixed(1)} ${l.p[1].toFixed(1)}L${l.elbow.toFixed(1)} ${l.y.toFixed(1)}L${l.x.toFixed(1)} ${l.y.toFixed(1)}"/><circle class="rk-dot" cx="${l.p[0].toFixed(1)}" cy="${l.p[1].toFixed(1)}" r="1.6"/><text x="${l.tx.toFixed(1)}" y="${(l.y + 3.5).toFixed(1)}" text-anchor="end">${l.u ? `<tspan class="rk-u">${l.u}</tspan>  ` : ""}${l.text}</text></g>`);
    }
    const maxX = Math.max(...DESK_POINTS.map((p) => at(p)[0]));
    const rights = labelBlock(RIGHT_LABELS, 1, () => maxX + 22);
    for (const l of rights) out.push(`<g class="rk-label rk-hit" data-id="${l.id}"${dimmed(l.id)}><path class="rk-leader" d="M${l.p[0].toFixed(1)} ${l.p[1].toFixed(1)}L${l.elbow.toFixed(1)} ${l.y.toFixed(1)}L${l.x.toFixed(1)} ${l.y.toFixed(1)}"/><circle class="rk-dot" cx="${l.p[0].toFixed(1)}" cy="${l.p[1].toFixed(1)}" r="1.6"/><text x="${l.tx.toFixed(1)}" y="${(l.y + 3.5).toFixed(1)}">${l.text}</text></g>`);
    out.push(`</g>`);
  }
  const wide = rearness * (1 - closeness);
  if (wide > 0.02) {
    out.push(`<g class="rk-labels" style="opacity:${wide.toFixed(3)}">`);
    for (const l of OUT_LABELS) {
      const [x, y] = at(l.at);
      out.push(`<g class="rk-tag rk-hit" data-id="${l.id}"${dimmed(l.id)}><text x="${x.toFixed(1)}" y="${(y + l.dy).toFixed(1)}" text-anchor="middle">${l.text}</text></g>`);
    }
    out.push(`</g>`);
  }
  const near = rearness * closeness;
  if (near > 0.02) {
    const rights = UNITS.map((u) => {
      const zm = (uz(u.u) + uz(u.u + u.h)) / 2;
      const y = u.spare ? -13 : u.kind === "shelf" ? FRONT - 9 : rearOf(u);
      return { id: u.id, text: UNIT_LABEL[u.id], u: uRange(u), at: [-BODY, y, zm] };
    }).reverse();
    const spareAt = rights.findIndex((r) => r.id === "spare");
    rights.splice(spareAt + 1, 0, { id: "mc", text: "Micro Converter SDI → HDMI", at: [3.2, -14.4, uz(5) + 0.45] });
    rights.unshift({ id: "ptz", text: "Cam 3 · CR-N300 PTZ", at: [-1.5, 3.5, TOP + 2] }, { id: "cosmo", text: "Cosmo C2 receiver", at: [-9, -13, TOP + 0.8] });
    const maxX = Math.max(...RACK_POINTS.map((p) => at(p)[0]));
    const placed = labelBlock(rights, 1, () => maxX + 26);
    out.push(`<g class="rk-labels" style="opacity:${near.toFixed(3)}">`);
    for (const l of placed) out.push(`<g class="rk-label rk-hit" data-id="${l.id}"${dimmed(l.id)}><path class="rk-leader" d="M${l.p[0].toFixed(1)} ${l.p[1].toFixed(1)}L${l.elbow.toFixed(1)} ${l.y.toFixed(1)}L${l.x.toFixed(1)} ${l.y.toFixed(1)}"/><circle class="rk-dot" cx="${l.p[0].toFixed(1)}" cy="${l.p[1].toFixed(1)}" r="1.6"/><text x="${l.tx.toFixed(1)}" y="${(l.y + 3.5).toFixed(1)}">${l.u ? `<tspan class="rk-u">${l.u}</tspan>  ` : ""}${l.text}</text></g>`);
    out.push(`</g>`);
  }
  for (const flag of FLAGS) {
    const show = flag.primary ? 1 : rearness;
    if (show < 0.05) continue;
    const [x, y] = at(flagAt(flag));
    const lift = flag.primary ? 34 : 22;
    const r = flag.primary ? 9 : 7.5;
    const label = flag.primary ? `<text class="rk-flag-text" x="${(x + r + 6).toFixed(1)}" y="${(y - lift + 4).toFixed(1)}">${flag.text}</text>` : "";
    const bg = flag.primary ? `<rect class="rk-flag-bg" x="${(x + r + 1).toFixed(1)}" y="${(y - lift - 9).toFixed(1)}" width="${(flag.text.length * 6.6 + 12).toFixed(0)}" height="18" rx="3"/>` : "";
    out.push(`<g class="rk-flag" data-flag="${flag.n}" style="opacity:${show.toFixed(3)}"><path class="rk-flag-stem" d="M${x.toFixed(1)} ${y.toFixed(1)}V${(y - lift + r).toFixed(1)}"/><circle class="rk-flag-root" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2"/>${bg}<circle class="rk-flag-pin" cx="${x.toFixed(1)}" cy="${(y - lift).toFixed(1)}" r="${r}"/><text class="rk-flag-n" x="${x.toFixed(1)}" y="${(y - lift + 3.6).toFixed(1)}" text-anchor="middle">${flag.n}</text>${label}</g>`);
  }
  return out.join("");
}

function cablesSvg(rearness, focus) {
  if (rearness < 0.02) return "";
  const out = [`<g class="rk-cables" style="opacity:${rearness.toFixed(3)}">`];
  CABLES.forEach((c, i) => {
    if (!state.layers.has(c.layer)) return;
    const pts = ROUTES[i].map(at);
    const on = focus ? focus.cables.has(i) : false;
    const dim = focus && !on;
    const d = pathOf(pts);
    const ends = [pts[0], pts[pts.length - 1]].map(([x, y]) => `<circle class="rk-end" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${on ? 2.2 : 1.5}"/>`).join("");
    out.push(`<g class="rk-cable" data-cable="${i}" data-layer="${c.layer}"${c.style ? ` data-style="${c.style}"` : ""}${on ? " data-on" : ""}${dim ? " data-dim" : ""}><path class="rk-cable-hit" d="${d}"/><path class="rk-cable-line" d="${d}"/>${ends}</g>`);
  });
  if (state.layers.has("video")) {
    for (const w of WIRELESS) {
      const mid = [(w.from[0] + RX_ANTENNA[0]) / 2, (w.from[1] + RX_ANTENNA[1]) / 2, Math.max(w.from[2], RX_ANTENNA[2]) + 14];
      const pts = bezier(w.from, mid, mid, RX_ANTENNA, 24).map(at);
      const on = focus && (focus.ids.has(w.owner) && focus.ids.has("cosmo"));
      const dim = focus && !on;
      out.push(`<g class="rk-cable rk-hit" data-id="${w.owner}" data-layer="video" data-style="air"${on ? " data-on" : ""}${dim ? " data-dim" : ""}><path class="rk-cable-line" d="${pathOf(pts)}"/></g>`);
    }
  }
  out.push(`</g>`);
  return out.join("");
}

function render() {
  P = projectionOf(state.cam);
  const a = state.cam.az * RAD;
  VIEWER = [Math.cos(a), Math.sin(a)];
  const rearness = smoothstep(0.25, -0.6, VIEWER[1]);
  const closeness = clamp((state.cam.scale - TARGETS.rear.scale) / (TARGETS.io.scale - TARGETS.rear.scale || 1), 0, 1);
  NEAR_WALL = lerp(1, 0.22, rearness);
  const focus = focusSet();
  const parts = [];
  const floor = { x: -60, y: -76, w: 124, d: 96, r: 3 };
  if (rearness > 0.02) parts.push(`<g style="opacity:${rearness.toFixed(3)}"><path class="rk-floor" d="${planOutline(floor, 0, P)}"/></g>`);
  const objects = [
    { depth: depthOf([0, 0, 20], P), svg: drawRack() },
    { depth: depthOf([28, 3, 20], P), svg: desk() },
  ];
  const ghost = rearness * (1 - 0.75 * closeness);
  if (ghost > 0.02) for (const o of outside()) objects.push({ depth: o.depth, svg: `<g style="opacity:${ghost.toFixed(3)}">${o.svg}</g>` });
  objects.sort((x, y) => x.depth - y.depth);
  parts.push(...objects.map((o) => o.svg));
  parts.push(cablesSvg(rearness, focus));
  parts.push(overlay(rearness, closeness));
  sceneLayer.innerHTML = parts.join("");
  sceneLayer.toggleAttribute("data-focus", Boolean(focus));
  if (focus) {
    for (const node of sceneLayer.querySelectorAll(".rk-hit[data-id]")) {
      const id = node.getAttribute("data-id");
      if (node.closest(".rk-labels") || node.classList.contains("rk-cable")) continue;
      if (focus.ids.has(id) || (focus.family && focus.family.has(id))) node.setAttribute("data-on", "");
    }
    for (const id of focus.ports) {
      const node = sceneLayer.querySelector(`[data-port="${id}"]`);
      if (node) node.setAttribute("data-on", "");
    }
  }
}

// ---------- animation

let frame = 0;
let last = 0;
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  const k = still.matches ? 1 : 1 - Math.exp(-dt / 0.2);
  let moving = false;
  for (const key of ["az", "scale", "sx", "sy"]) {
    const diff = state.goal[key] - state.cam[key];
    const tol = key === "scale" ? 1e-4 : 0.02;
    if (Math.abs(diff) > tol) {
      state.cam[key] += diff * k;
      moving = true;
    } else state.cam[key] = state.goal[key];
  }
  render();
  frame = moving ? requestAnimationFrame(tick) : 0;
  if (!moving) last = 0;
}
const run = () => {
  if (!frame) frame = requestAnimationFrame(tick);
};

function setView(view) {
  state.view = view;
  const goal = TARGETS[view];
  let az = goal.az;
  while (az - state.cam.az > 180) az -= 360;
  while (az - state.cam.az < -180) az += 360;
  state.goal = { ...goal, az };
  for (const b of document.querySelectorAll("[data-view]")) b.setAttribute("aria-pressed", String(b.dataset.view === view));
  readout.textContent = PRESETS[view].label;
  run();
}

// ---------- panel

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const nameOf = (owner) => (INFO[owner] ? INFO[owner].name : owner);
const portText = (id) => `${nameOf(ownerOf(id))}, ${PORTS[id].name}`;

function panelFor(target) {
  if (!target) {
    return `<p class="rk-panel-kicker">Discussion draft</p><h3>ProX 18U rolling rack</h3><p>Drag the drawing, or use the buttons, to turn the rack from the front to the back. Pinch or use + and − to zoom, then drag to pan. Tap any piece, cable or port to see what it connects to. Tap empty space to clear.</p><p class="rk-muted">Port layouts are simplified, and only the ports in use are colored.</p>`;
  }
  if (target.cable !== undefined) {
    const c = CABLES[target.cable];
    return `<p class="rk-panel-kicker"><span class="rk-chip-dot" data-layer="${c.layer}"></span>${LAYERS[c.layer].name} · cable ${c.index + 1}</p><h3>${esc(c.label)}</h3><dl class="rk-dl"><dt>From</dt><dd>${esc(portText(c.from))}</dd><dt>To</dt><dd>${esc(portText(c.to))}</dd></dl>`;
  }
  if (target.port) {
    const p = PORTS[target.port];
    const c = USED.get(target.port);
    const other = c ? (c.from === target.port ? c.to : c.from) : null;
    return `<p class="rk-panel-kicker">Port</p><h3>${esc(nameOf(p.owner))}</h3><p>${esc(p.name)}</p>${other ? `<dl class="rk-dl"><dt>${c.from === target.port ? "To" : "From"}</dt><dd>${esc(portText(other))}</dd><dt>Carries</dt><dd>${esc(c.label)}</dd></dl>` : `<p class="rk-muted">Not used in this plan.</p>`}`;
  }
  const info = INFO[target.id];
  if (!info) return "";
  const focus = focusSet();
  const rows = focus
    ? CABLES.filter((c) => focus.cables.has(c.index))
        .map((c) => {
          const mine = focus.family ? focus.family.has(ownerOf(c.from)) : false;
          const here = mine ? c.from : c.to;
          const there = mine ? c.to : c.from;
          return `<li data-pick-cable="${c.index}"><span class="rk-chip-dot" data-layer="${c.layer}"></span><span><b>${esc(PORTS[here].name)}</b> ${mine ? "→" : "←"} ${esc(portText(there))}</span></li>`;
        })
        .join("")
    : "";
  return `<p class="rk-panel-kicker">${esc(info.where)}</p><h3>${esc(info.name)}</h3><p>${esc(info.role)}</p>${info.detail ? `<p class="rk-muted">${esc(info.detail)}</p>` : ""}${rows ? `<ul class="rk-conn">${rows}</ul>` : ""}`;
}

function refreshPanel() {
  panel.innerHTML = panelFor(state.pick);
  for (const row of document.querySelectorAll("[data-row]")) row.toggleAttribute("data-on", state.pick && state.pick.cable === Number(row.dataset.row));
}

// ---------- input

function targetOf(node) {
  if (!node || !node.closest) return null;
  const portNode = node.closest("[data-port]");
  if (portNode) return { port: portNode.getAttribute("data-port") };
  const cableNode = node.closest("[data-cable]");
  if (cableNode) return { cable: Number(cableNode.getAttribute("data-cable")) };
  const hit = node.closest("[data-id]");
  if (hit) return { id: hit.getAttribute("data-id") };
  return null;
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function tipText(t) {
  if (!t) return "";
  if (t.cable !== undefined) {
    const c = CABLES[t.cable];
    return `<b>${esc(c.label)}</b><br>${esc(portText(c.from))} → ${esc(portText(c.to))}`;
  }
  if (t.port) {
    const c = USED.get(t.port);
    return `<b>${esc(nameOf(ownerOf(t.port)))}</b><br>${esc(PORTS[t.port].name)}${c ? `<br><span>${esc(c.label)}</span>` : ""}`;
  }
  const info = INFO[t.id];
  return info ? `<b>${esc(info.name)}</b><br><span>${esc(info.where)}</span>` : "";
}

// ---------- zoom and pan
// A view transform on top of the camera, in viewBox units. At 1x a drag turns the rack; zoomed in, a drag pans.

const MAX_ZOOM = 5;
const zoom = { k: 1, x: 0, y: 0 };

function applyZoom() {
  zoom.k = clamp(zoom.k, 1, MAX_ZOOM);
  zoom.x = clamp(zoom.x, VIEW_W * (1 - zoom.k), 0);
  zoom.y = clamp(zoom.y, VIEW_H * (1 - zoom.k), 0);
  sceneLayer.setAttribute("transform", `translate(${zoom.x.toFixed(2)} ${zoom.y.toFixed(2)}) scale(${zoom.k.toFixed(4)})`);
  stage.toggleAttribute("data-zoomed", zoom.k > 1.01);
  const reset = document.querySelector("[data-zoom='fit']");
  if (reset) reset.disabled = zoom.k <= 1.01;
}

function viewPoint(clientX, clientY) {
  const box = svg.getBoundingClientRect();
  return [((clientX - box.left) / box.width) * VIEW_W, ((clientY - box.top) / box.height) * VIEW_H];
}

function zoomAt([px, py], k) {
  const next = clamp(k, 1, MAX_ZOOM);
  zoom.x = px - (px - zoom.x) * (next / zoom.k);
  zoom.y = py - (py - zoom.y) * (next / zoom.k);
  zoom.k = next;
  applyZoom();
}

const center = () => [VIEW_W / 2, VIEW_H / 2];

stage.addEventListener(
  "wheel",
  (event) => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    zoomAt(viewPoint(event.clientX, event.clientY), zoom.k * Math.exp(-event.deltaY * 0.0025));
  },
  { passive: false },
);

for (const b of document.querySelectorAll("[data-zoom]")) {
  b.addEventListener("click", () => {
    const how = b.dataset.zoom;
    if (how === "in") zoomAt(center(), zoom.k * 1.5);
    if (how === "out") zoomAt(center(), zoom.k / 1.5);
    if (how === "fit") zoomAt(center(), 1);
  });
}

const fullButton = document.querySelector("[data-fullscreen]");
if (fullButton) {
  const embedded = window.top !== window;
  const canFull = !embedded && document.fullscreenEnabled;
  if (!embedded && !canFull) fullButton.hidden = true;
  fullButton.addEventListener("click", () => {
    if (embedded) window.open(location.href, "_blank", "noopener");
    else if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  });
}

// ---------- pointer input

const pointers = new Map();
let drag = null;
let pinch = null;
let hoverFrame = 0;

function startPinch() {
  const [a, b] = [...pointers.values()];
  pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, mid: viewPoint((a.x + b.x) / 2, (a.y + b.y) / 2), k: zoom.k, x: zoom.x, y: zoom.y };
  drag = null;
  tip.hidden = true;
}

stage.addEventListener("pointermove", (event) => {
  if (pointers.has(event.pointerId)) pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (pinch && pointers.size >= 2) {
    const [a, b] = [...pointers.values()];
    const k = clamp(pinch.k * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.dist), 1, MAX_ZOOM);
    const mid = viewPoint((a.x + b.x) / 2, (a.y + b.y) / 2);
    zoom.k = k;
    zoom.x = mid[0] - (pinch.mid[0] - pinch.x) * (k / pinch.k);
    zoom.y = mid[1] - (pinch.mid[1] - pinch.y) * (k / pinch.k);
    applyZoom();
    return;
  }
  if (drag) {
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.hypot(dx, dy) > 5) drag.moved = true;
    if (!drag.moved) return;
    tip.hidden = true;
    if (drag.pan) {
      const box = svg.getBoundingClientRect();
      zoom.x = drag.zx + (dx / box.width) * VIEW_W;
      zoom.y = drag.zy + (dy / box.height) * VIEW_H;
      applyZoom();
      return;
    }
    const per = 300 / Math.max(320, svg.getBoundingClientRect().width);
    const az = drag.az - dx * per;
    const t = smoothstep(0.25, -0.6, Math.sin(az * RAD));
    const from = TARGETS.front;
    const to = TARGETS[drag.closeup ? "io" : "rear"];
    state.goal = { az, scale: lerp(from.scale, to.scale, t), sx: lerp(from.sx, to.sx, t), sy: lerp(from.sy, to.sy, t) };
    state.cam = { ...state.goal };
    run();
    return;
  }
  if (event.pointerType !== "mouse") return;
  const t = targetOf(event.target);
  if (!same(t, state.hover)) {
    state.hover = t;
    if (!hoverFrame) hoverFrame = requestAnimationFrame(() => { hoverFrame = 0; render(); });
  }
  const html = tipText(t);
  tip.hidden = !html;
  if (html) {
    tip.innerHTML = html;
    const box = stage.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    tip.style.left = `${Math.min(x + 14, box.width - 240)}px`;
    tip.style.top = `${y + 16}px`;
  }
});
stage.addEventListener("pointerleave", () => {
  tip.hidden = true;
  if (state.hover) {
    state.hover = null;
    render();
  }
});
stage.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  stage.setPointerCapture(event.pointerId);
  if (pointers.size === 2) return startPinch();
  if (pointers.size > 2) return;
  const pan = zoom.k > 1.01;
  drag = { x: event.clientX, y: event.clientY, az: state.cam.az, zx: zoom.x, zy: zoom.y, pan, moved: false, id: event.pointerId, closeup: state.view === "io", target: targetOf(event.target) };
});
const release = (event) => {
  pointers.delete(event.pointerId);
  if (pinch) {
    if (pointers.size < 2) pinch = null;
    return;
  }
  if (!drag || event.pointerId !== drag.id) return;
  const was = drag;
  drag = null;
  if (was.moved) {
    if (!was.pan) {
      const facing = Math.sin(state.cam.az * RAD);
      setView(facing > 0 ? "front" : was.closeup ? "io" : "rear");
    }
    return;
  }
  const t = was.target;
  state.pick = t && !same(t, state.pick) ? t : null;
  state.hover = event.pointerType === "mouse" ? state.hover : null;
  refreshPanel();
  render();
};
stage.addEventListener("pointerup", release);
stage.addEventListener("pointercancel", (event) => {
  pointers.delete(event.pointerId);
  if (pointers.size < 2) pinch = null;
  drag = null;
});
stage.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    setView(state.view === "front" ? "rear" : "front");
  }
  if (event.key === "+" || event.key === "=") zoomAt(center(), zoom.k * 1.5);
  if (event.key === "-" || event.key === "_") zoomAt(center(), zoom.k / 1.5);
  if (event.key === "0") zoomAt(center(), 1);
  if (event.key === "Escape") {
    state.pick = null;
    refreshPanel();
    render();
  }
});

for (const b of document.querySelectorAll("[data-view]")) b.addEventListener("click", () => setView(b.dataset.view));
for (const b of document.querySelectorAll("[data-layer-toggle]")) {
  b.addEventListener("click", () => {
    const key = b.dataset.layerToggle;
    if (state.layers.has(key)) state.layers.delete(key);
    else state.layers.add(key);
    b.setAttribute("aria-pressed", String(state.layers.has(key)));
    if (state.view === "front") setView("rear");
    render();
  });
}
document.addEventListener("click", (event) => {
  const row = event.target.closest("[data-row],[data-pick-cable]");
  const flag = event.target.closest("[data-flag-item]");
  if (row) {
    const index = Number(row.dataset.row ?? row.dataset.pickCable);
    state.pick = { cable: index };
    state.layers.add(CABLES[index].layer);
    for (const b of document.querySelectorAll("[data-layer-toggle]")) b.setAttribute("aria-pressed", String(state.layers.has(b.dataset.layerToggle)));
    if (state.view === "front") setView("rear");
    refreshPanel();
    render();
    if (row.dataset.row !== undefined) stage.scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "center" });
  }
  if (flag) {
    const f = FLAGS.find((x) => x.n === Number(flag.dataset.flagItem));
    if (typeof f.at === "string") {
      state.pick = { id: f.at };
      if (state.view === "front") setView(f.at === "propres" || f.at === "wall" ? "rear" : "io");
    } else if (f.n === 2) state.pick = { id: "spare" };
    else state.pick = null;
    refreshPanel();
    render();
  }
});

// ---------- tables

function schedule() {
  const body = document.querySelector("[data-schedule]");
  body.innerHTML = CABLES.map((c) => `<tr data-row="${c.index}"><td class="rk-num">${c.index + 1}</td><td><span class="rk-chip-dot" data-layer="${c.layer}"></span>${LAYERS[c.layer].name}</td><td>${esc(portText(c.from))}</td><td>${esc(portText(c.to))}</td><td>${esc(c.label)}</td></tr>`).join("");
}

function flagList() {
  const list = document.querySelector("[data-flags]");
  list.innerHTML = FLAGS.map((f) => `<li data-flag-item="${f.n}"${f.primary ? " data-primary" : ""}><span class="rk-flag-badge">${f.n}</span><span>${f.primary ? `<b>${esc(f.text)}</b> ` : ""}${esc(f.body)}</span></li>`).join("");
}

schedule();
flagList();
refreshPanel();
setView("front");
state.cam = { ...state.goal };
applyZoom();
render();
