// Driver registry. A driver exports: id, label, filters (Web Bluetooth requestDevice
// filters), service, writeChar, lengthRange, effects, and frame builders
// power/color/brightness/speed/effect/length/clock/timer, plus optional reverse and init.
import * as melk from "./melk.js";
import * as banlanx from "./banlanx.js";
import * as mrstar from "./mrstar.js";
import * as elk from "./elk.js";

export const drivers = [mrstar, melk, banlanx, elk];

// MR Star controllers advertise as GATT--DEMO; MELK-* is Lotus Lamp X, ELK-* is Lotus Lantern, SP6* is BanlanX.
const PREFIXES = [["MELK", melk], ["ELK-", elk], ["SP6", banlanx]];
export const isKnownName = (name) => !!name && (name.startsWith("GATT--DEMO") || PREFIXES.some(([p]) => name.startsWith(p)));
export const driverFor = (name) => PREFIXES.find(([p]) => name?.startsWith(p))?.[1] ?? mrstar;

export const requestOptions = () => ({
  filters: drivers.flatMap((d) => d.filters),
  optionalServices: [...new Set(drivers.map((d) => d.service))],
});
