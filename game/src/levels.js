// Twin Tides level table: three harbours, rising counts, tighter clocks.
export const LEVELS = [
  { name: "Level 1 · Dawn Harbour", seconds: 150, hints: 3,
    skyTop: "#2b4a7a", skyMid: "#e8875a", skyLow: "#ffd9a0", seaTop: "#2e6f8e", seaLow: "#173f5c",
    hill: "#3d5a73", sand: "#c9a06b", pier: "#7a5230", roof: "#b04a3a", wall: "#f2e2c4", night: 0,
    diffs: [
      { id: "stripe", x: 96, y: 196, r: 34, label: "lighthouse stripe" },
      { id: "bird", x: 452, y: 152, r: 30, label: "extra gull" },
      { id: "sail", x: 302, y: 348, r: 38, label: "sail stripe" },
      { id: "window", x: 508, y: 302, r: 30, label: "lit window" },
      { id: "awning", x: 424, y: 452, r: 38, label: "stall awning" },
      { id: "cat", x: 186, y: 502, r: 32, label: "pier cat" },
      { id: "lantern", x: 252, y: 246, r: 30, label: "lantern colour" } ] },
  { name: "Level 2 · Market Morning", seconds: 135, hints: 3,
    skyTop: "#3a8fd9", skyMid: "#8fd0f2", skyLow: "#e8f7ff", seaTop: "#2fa3b8", seaLow: "#1b6f8a",
    hill: "#5d8a6a", sand: "#e3c188", pier: "#8a5f36", roof: "#c95f3d", wall: "#fff3d6", night: 0,
    diffs: [
      { id: "smoke", x: 472, y: 222, r: 32, label: "chimney smoke" },
      { id: "gullpost", x: 128, y: 438, r: 30, label: "post gull" },
      { id: "door", x: 452, y: 356, r: 30, label: "house door" },
      { id: "fruit", x: 356, y: 492, r: 32, label: "fruit crate" },
      { id: "boatflag", x: 386, y: 306, r: 28, label: "boat flag" },
      { id: "cloud", x: 210, y: 76, r: 36, label: "cloud puff" },
      { id: "flowers", x: 540, y: 500, r: 32, label: "flower box" },
      { id: "lamp", x: 96, y: 128, r: 30, label: "lighthouse lamp" } ] },
  { name: "Level 3 · Lantern Night", seconds: 120, hints: 2,
    skyTop: "#0d1638", skyMid: "#24356e", skyLow: "#5a4a8a", seaTop: "#1d3a6e", seaLow: "#0d1f42",
    hill: "#1c2c4a", sand: "#8a7355", pier: "#5c3f24", roof: "#7a3a4a", wall: "#d8c8a8", night: 1,
    diffs: [
      { id: "star", x: 330, y: 64, r: 28, label: "bright star" },
      { id: "moon", x: 516, y: 78, r: 34, label: "moon bite" },
      { id: "stripe", x: 96, y: 196, r: 34, label: "lighthouse stripe" },
      { id: "sail", x: 302, y: 348, r: 38, label: "sail stripe" },
      { id: "window", x: 508, y: 302, r: 30, label: "lit window" },
      { id: "lantern", x: 252, y: 246, r: 30, label: "lantern colour" },
      { id: "cat", x: 186, y: 502, r: 32, label: "pier cat" },
      { id: "awning", x: 424, y: 452, r: 38, label: "stall awning" },
      { id: "bird", x: 452, y: 152, r: 30, label: "night gull" } ] } ];
export function levelCount() { return LEVELS.length; }
export function diffById(level, id) { return level.diffs.find((d) => d.id === id) || null; }
