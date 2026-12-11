// ELK-BLEDOM family (ELK-BLEDOM, ELK-BLE, ELK-BULB, ELK-LAMPL, ...): "Lotus Lantern" app. See PROTOCOL.md.
//
// Protocol from the elkbledom Home Assistant integration (ELK-BLEDDM entry); not yet confirmed
// on hardware here. GATT service 0xFFF0, commands written to 0xFFF3, notifications on 0xFFF4
// enabled on connect like the official apps do. BLEDDM drops a command arriving < ~300 ms after
// the previous one, hence writeGap. Frame: 7E <len> <cmd> p0 p1 p2 p3 p4 EF.
// Plain RGB strips: no LED count, no reverse.

export const id = "elk";
export const label = "Lotus Lantern";
export const filters = [{ namePrefix: "ELK-" }];
export const service = 0xfff0;
export const writeChar = 0xfff3;
export const notifyChar = 0xfff4;
export const writeGap = 300;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const pct = (level) => Math.round(clamp(level, 0, 1) * 100);

export const frame = (cmd, p = [0, 0, 0, 0, 0], len = 0x04) => new Uint8Array([0x7e, len, cmd, ...p, 0xef]);

function hsToRgb(hue, sat) {
  const s = clamp(sat, 0, 100) / 100;
  const f = (n) => {
    const k = (n + hue / 60) % 6;
    return Math.round(255 * (1 - s * Math.max(0, Math.min(k, 4 - k, 1))));
  };
  return [f(5), f(3), f(1)];
}

export const power = (on) => frame(0x04, on ? [0xf0, 0x00, 0x01, 0xff, 0x00] : [0x00, 0x00, 0x00, 0xff, 0x00]);

export const color = (hue, sat) => frame(0x05, [0x03, ...hsToRgb(hue, sat), 0x00], 0x00);

export const brightness = (level) => frame(0x01, [pct(level), 0xff, 0x00, 0xff, 0x00]);

export const speed = (level) => frame(0x02, [pct(level), 0xff, 0xff, 0xff, 0x00]);

export const effect = (effectId) => frame(0x03, [effectId, 0x03, 0xff, 0xff, 0x00], 0x05);

// Clock sync. elkbledom sends the ISO weekday (Mon = 1 ... Sun = 7) for these models.
export const clock = (d = new Date()) => frame(0x83, [d.getHours(), d.getMinutes(), d.getSeconds(), d.getDay() || 7, 0x00], 0x00);

export const init = () => [["clock", clock()]];

// Daily on/off timer. days: bit 0 = Mon ... bit 6 = Sun; bit 7 = enabled.
export const timer = (kind, { enabled, hour, minute, days }) =>
  frame(0x82, [hour, minute, 0x00, kind === "on" ? 0x00 : 0x01, (days & 0x7f) | (enabled ? 0x80 : 0)], 0x00);

export const effects = [
  ["Jump", [[0x87, "RGB"], [0x88, "7 colors"]]],
  ["Crossfade", [
    [0x8b, "Red"], [0x8c, "Green"], [0x8d, "Blue"], [0x8e, "Yellow"], [0x8f, "Cyan"], [0x90, "Magenta"], [0x91, "White"],
    [0x92, "R-G"], [0x93, "R-B"], [0x94, "G-B"], [0x89, "RGB"], [0x8a, "7 colors"],
  ]],
  ["Blink", [
    [0x96, "Red"], [0x97, "Green"], [0x98, "Blue"], [0x99, "Yellow"], [0x9a, "Cyan"], [0x9b, "Magenta"], [0x9c, "White"],
    [0x95, "7 colors"],
  ]],
];
