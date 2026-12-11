import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { kitScript } from "../anatomy/scripts/inline-kit.mjs";
import { writeFigure } from "../embed.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 1100;
const VIEW_W = 1040;
const VIEW_H = 660;

const LAYERS = [
  ["video", "Video"],
  ["net", "Network + control"],
  ["audio", "Audio"],
  ["power", "Power"],
];

const CSS = `<style>
.iso{--rk-video:#6b9bff;--rk-net:#6be0a0;--rk-audio:#ffc46b;--rk-power:#ff6b6b}
.rk-bar{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px 18px;margin:0 0 12px}
.rk-group{display:flex;flex-wrap:wrap;gap:6px}
.rk-btn{appearance:none;border:0;background:transparent;color:var(--anatomy-muted);font:500 11px/1 var(--anatomy-mono);letter-spacing:.08em;text-transform:uppercase;padding:9px 12px;box-shadow:0 0 0 1px var(--anatomy-lo);cursor:pointer;display:inline-flex;align-items:center;gap:8px;min-height:34px}
.rk-btn:hover{color:var(--anatomy-strong)}
.rk-btn[aria-pressed="true"]{color:var(--anatomy-strong);box-shadow:0 0 0 1px var(--anatomy-hi);background:#ffffff08}
.rk-btn:focus-visible{outline:1px solid var(--anatomy-hi);outline-offset:2px}
.rk-chip-dot{display:inline-block;width:14px;height:2px;border-radius:1px;background:var(--anatomy-mid);vertical-align:middle;margin-right:8px}
.rk-btn .rk-chip-dot{margin:0}
.rk-btn[aria-pressed="false"] .rk-chip-dot{opacity:.25}
[data-layer="video"].rk-chip-dot{background:var(--rk-video)}
[data-layer="net"].rk-chip-dot{background:var(--rk-net)}
[data-layer="audio"].rk-chip-dot{background:var(--rk-audio)}
[data-layer="power"].rk-chip-dot{background:var(--rk-power)}
.iso-plate{padding:46px 20px 44px}
.rk-stage{position:relative;touch-action:pan-y;overflow:hidden;cursor:grab;outline:none;-webkit-user-select:none;user-select:none}
.rk-stage:active{cursor:grabbing}
.rk-stage[data-zoomed]{touch-action:none;cursor:move}
.rk-hint-pan{display:none}
.iso-plate:has(.rk-stage[data-zoomed]) .rk-hint-turn{display:none}
.iso-plate:has(.rk-stage[data-zoomed]) .rk-hint-pan{display:inline}
.rk-icon{min-width:34px;justify-content:center;font-size:15px;padding:6px 10px}
.rk-btn:disabled{opacity:.35;cursor:default}
.rk-btn[hidden]{display:none}
:fullscreen .iso-page{width:min(1400px,100% - 32px);margin:16px auto}
:fullscreen body{overflow:auto}
.rk-stage:focus-visible{outline:1px solid var(--anatomy-muted);outline-offset:6px}
.rk-tip{position:absolute;z-index:2;max-width:240px;padding:8px 10px;background:#0b0b0bf2;box-shadow:0 0 0 1px var(--anatomy-lo);color:var(--anatomy-text);font:12px/1.45 ui-sans-serif,system-ui,sans-serif;pointer-events:none}
.rk-tip b{color:var(--anatomy-strong);font-weight:600}
.rk-tip span{color:var(--anatomy-muted)}
.rk-floor{fill:#ffffff05;stroke:var(--anatomy-faint);stroke-width:.6;stroke-dasharray:3 4}
.rk-inside{fill:var(--anatomy-shade-0);stroke:none}
.rk-rail{fill:var(--anatomy-shade-1);stroke:none}
.rk-spare{fill:#070707;stroke:var(--anatomy-mid);stroke-width:.8;stroke-dasharray:4 3}
.rk-screen{fill:#0a0d12;stroke:none}
.rk-led{fill:#0c0f16;stroke:none}
.rk-port{fill:none;stroke:var(--anatomy-lo);stroke-width:.6}
.rk-port.rk-used[data-layer="video"]{stroke:var(--rk-video)}
.rk-port.rk-used[data-layer="net"]{stroke:var(--rk-net)}
.rk-port.rk-used[data-layer="audio"]{stroke:var(--rk-audio)}
.rk-port.rk-used[data-layer="power"]{stroke:var(--rk-power)}
.rk-port[data-on]{stroke-width:1.6}
.rk-cable-line{fill:none;stroke-width:1.25;stroke-linecap:round;stroke-linejoin:round}
.rk-cable-hit{fill:none;stroke:transparent;stroke-width:9}
.rk-cable[data-layer="video"]{--c:var(--rk-video)}
.rk-cable[data-layer="net"]{--c:var(--rk-net)}
.rk-cable[data-layer="audio"]{--c:var(--rk-audio)}
.rk-cable[data-layer="power"]{--c:var(--rk-power)}
.rk-cable .rk-cable-line{stroke:var(--c);opacity:.85}
.rk-cable[data-style="hdmi"] .rk-cable-line{stroke-dasharray:6 3}
.rk-cable[data-style="cat"] .rk-cable-line{stroke-dasharray:1 3}
.rk-cable[data-style="usb"] .rk-cable-line{stroke-dasharray:2 3}
.rk-cable[data-style="air"] .rk-cable-line{stroke-dasharray:.01 5;stroke-width:2;opacity:.7}
.rk-end{fill:var(--anatomy-card);stroke:var(--c);stroke-width:1}
.rk-cable[data-on] .rk-cable-line{stroke-width:2.6;opacity:1}
.rk-cable[data-dim]{opacity:.1}
.rk-cable{cursor:pointer;transition:opacity .15s}
[data-scene][data-focus] > g > .rk-hit:not([data-on]),[data-scene][data-focus] .rk-hit .rk-hit:not([data-on]){opacity:.55}
[data-scene][data-focus] .rk-hit[data-on]{opacity:1}
[data-scene][data-focus] .rk-hit[data-on] > .iso-solid .iso-edge,[data-scene][data-focus] .rk-hit[data-on] > g > .iso-solid .iso-edge{stroke:var(--anatomy-lit)}
.rk-labels text{font:500 10.5px/1 var(--anatomy-mono);fill:var(--anatomy-text);letter-spacing:.02em}
.rk-labels .rk-u{fill:var(--anatomy-muted)}
.rk-leader{fill:none;stroke:var(--anatomy-lo);stroke-width:.7}
.rk-dot{fill:var(--anatomy-hi)}
.rk-label,.rk-tag{cursor:pointer}
.rk-label:hover text,.rk-tag:hover text{fill:var(--anatomy-strong)}
.rk-label[data-dim],.rk-tag[data-dim]{opacity:.3}
.rk-tag text{fill:var(--anatomy-strong);paint-order:stroke;stroke:var(--anatomy-card);stroke-width:4px;stroke-linejoin:round}
.rk-flag{pointer-events:none}
.rk-flag-stem{stroke:var(--anatomy-lit);stroke-width:.8}
.rk-flag-root{fill:var(--anatomy-lit)}
.rk-flag-pin{fill:var(--anatomy-lit);stroke:var(--anatomy-card);stroke-width:2}
.rk-flag-n{font:700 10px/1 var(--anatomy-mono);fill:#0b0b0b}
.rk-flag-bg{fill:#0b0b0bee;stroke:var(--anatomy-lit);stroke-width:.8}
.rk-flag-text{font:600 11px/1 var(--anatomy-mono);fill:var(--anatomy-lit)}
.rk-below{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:18px;margin-top:18px}
@media (max-width:760px){.rk-below{grid-template-columns:1fr}}
.rk-card{background:var(--anatomy-card);box-shadow:0 0 0 1px var(--anatomy-lo);padding:16px 18px;min-height:150px}
.rk-card h3{margin:2px 0 6px;color:var(--anatomy-strong);font-size:16px;font-weight:600}
.rk-card p{margin:0 0 8px}
.rk-panel-kicker,.rk-card-title{margin:0 0 4px;color:var(--anatomy-muted);font:500 10.5px/1.4 var(--anatomy-mono);letter-spacing:.1em;text-transform:uppercase}
.rk-muted{color:var(--anatomy-muted)}
.rk-dl{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:8px 0 0}
.rk-dl dt{color:var(--anatomy-muted)}
.rk-dl dd{margin:0;color:var(--anatomy-strong)}
.rk-conn,.rk-flags{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:2px}
.rk-conn li{display:flex;align-items:baseline;gap:0;padding:5px 6px;margin:0 -6px;cursor:pointer;font-size:13px}
.rk-conn li:hover{background:#ffffff08}
.rk-conn b{color:var(--anatomy-strong);font-weight:500}
.rk-flags li{display:flex;gap:10px;padding:7px 6px;margin:0 -6px;cursor:pointer;font-size:13px;line-height:1.5}
.rk-flags li:hover{background:#ffffff08}
.rk-flags b{color:var(--anatomy-strong)}
.rk-flag-badge{flex:none;width:20px;height:20px;border-radius:50%;background:var(--anatomy-lit);color:#0b0b0b;font:700 10.5px/20px var(--anatomy-mono);text-align:center}
.rk-flags li:not([data-primary]) .rk-flag-badge{width:17px;height:17px;line-height:17px;font-size:9.5px;margin:1px 1.5px 0}
.rk-sched{margin-top:18px}
.rk-sched summary{cursor:pointer;color:var(--anatomy-strong);font:500 11px/1 var(--anatomy-mono);letter-spacing:.1em;text-transform:uppercase;padding:12px 0}
.rk-table-wrap{overflow-x:auto}
.rk-sched table{width:100%;border-collapse:collapse;font-size:12.5px}
.rk-sched th{text-align:left;color:var(--anatomy-muted);font:500 10px/1.4 var(--anatomy-mono);letter-spacing:.08em;text-transform:uppercase;padding:6px 8px;border-bottom:1px solid var(--anatomy-lo)}
.rk-sched td{padding:6px 8px;border-bottom:1px solid var(--anatomy-faint);vertical-align:top}
.rk-sched td:nth-child(2){white-space:nowrap}
.rk-sched tr{cursor:pointer}
.rk-sched tbody tr:hover,.rk-sched tr[data-on]{background:#ffffff0a}
.rk-num{color:var(--anatomy-muted);font-family:var(--anatomy-mono)}
@media (max-width:560px){.iso-plate{padding:40px 4px 56px}.rk-bar{gap:8px}.rk-btn{padding:8px 9px;font-size:10px}}
</style>`;

const viewButtons = [
  ["front", "Front"],
  ["rear", "Rear · signal flow"],
  ["io", "Rear · rack I/O"],
]
  .map(([key, label]) => `<button type="button" class="rk-btn" data-view="${key}" aria-pressed="${key === "front"}">${label}</button>`)
  .join("");

const zoomButtons = `<button type="button" class="rk-btn rk-icon" data-zoom="out" aria-label="Zoom out">−</button><button type="button" class="rk-btn rk-icon" data-zoom="in" aria-label="Zoom in">+</button><button type="button" class="rk-btn" data-zoom="fit" disabled>Fit</button><button type="button" class="rk-btn" data-fullscreen>Full screen</button>`;

const layerButtons = LAYERS.map(([key, label]) => `<button type="button" class="rk-btn" data-layer-toggle="${key}" aria-pressed="true"><span class="rk-chip-dot" data-layer="${key}"></span>${label}</button>`).join("");

const svg = `<svg class="iso-svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" role="img" aria-label="Isometric drawing of an 18U rolling rack case and the gear around it. The front view labels every unit. The rear views show every cable, colored by video, network, audio and power, running from the cameras, ProPresenter and FOH board into the switcher, and from the switcher out to the recorder, encoder, LED wall and booth monitor."><g data-scene></g></svg>`;

const body =
  CSS +
  `<figure class="iso-figure" style="margin-top:0">
<div class="rk-bar"><div class="rk-group" role="group" aria-label="View">${viewButtons}</div><div class="rk-group" role="group" aria-label="Zoom">${zoomButtons}</div><div class="rk-group" role="group" aria-label="Cable layers">${layerButtons}</div></div>
<div class="iso-plate"><div class="iso-plate-corners" aria-hidden="true"><span class="iso-plate-corner" data-corner="fig">Rack build</span><span class="iso-plate-corner" data-corner="title">Discussion draft · Dec 2026</span><span class="iso-plate-corner" data-corner="hint"><span class="rk-hint-turn">Drag to turn · pinch to zoom</span><span class="rk-hint-pan">Drag to pan · Fit to turn again</span></span><span class="iso-plate-corner" data-corner="readout" data-readout></span></div>
<div class="rk-stage" data-stage tabindex="0" aria-label="Rack drawing. Left and right arrows turn it between front and rear. Escape clears the selection.">${svg}<div class="rk-tip" data-tip hidden></div></div></div>
<div class="rk-below"><section class="rk-card" data-panel aria-live="polite"></section><section class="rk-card"><p class="rk-card-title">Open questions</p><ol class="rk-flags" data-flags></ol></section></div>
<details class="rk-sched"><summary>Cable schedule · click a row to find it</summary><div class="rk-table-wrap"><table><thead><tr><th>#</th><th>Layer</th><th>From</th><th>To</th><th>Carries</th></tr></thead><tbody data-schedule></tbody></table></div></details>
</figure>`;

const scene = readFileSync(join(HERE, "scene.js"), "utf8");

writeFigure("rack", { title: "Livestream rack build", body, script: kitScript() + "\n" + scene, width: WIDTH });
