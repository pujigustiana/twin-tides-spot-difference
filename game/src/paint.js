// Twin Tides scene painter: one rich harbour, painted twice with small changes.
import { diffById } from "./levels.js";
function circle(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
function ellipse(c, x, y, rx, ry, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
function box(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rbox(c, x, y, w, h, r, fill) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); }
function poly(c, pts, fill) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fillStyle = fill; c.fill(); }
function line(c, x1, y1, x2, y2, w, stroke) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = w; c.strokeStyle = stroke; c.lineCap = "round"; c.stroke(); }
function arcLine(c, x, y, r, a1, a2, w, stroke) { c.beginPath(); c.arc(x, y, r, a1, a2); c.lineWidth = w; c.strokeStyle = stroke; c.lineCap = "round"; c.stroke(); }
function gradient(c, y1, y2, stops) { const g = c.createLinearGradient(0, y1, 0, y2); for (const s of stops) g.addColorStop(s[0], s[1]); return g; }
function paintSky(c, level, changed) {
  box(c, 0, 0, 600, 560, gradient(c, 0, 340, [[0, level.skyTop], [0.62, level.skyMid], [1, level.skyLow]]));
  if (level.night) { for (let i = 0; i < 70; i++) { const sx = (i * 83) % 600; const sy = (i * 47) % 210; circle(c, sx, sy, i % 5 === 0 ? 2.2 : 1.3, "rgba(255,255,220,0.85)"); } }
  if (changed("star")) { circle(c, 330, 64, 7, "#fff7b0"); line(c, 330, 46, 330, 82, 3, "#fff7b0"); line(c, 312, 64, 348, 64, 3, "#fff7b0"); }
  if (level.night) { circle(c, 516, 78, 30, "#f7ead0"); if (changed("moon")) circle(c, 532, 68, 26, level.skyTop); }
  else { circle(c, 516, 78, 34, "rgba(255,220,120,0.35)"); circle(c, 516, 78, 25, "#ffd76a"); }
  paintCloud(c, 210, 76, changed("cloud")); paintCloud(c, 392, 118, false); paintCloud(c, 96, 52, false);
  paintBird(c, 356, 92, 1); paintBird(c, 398, 116, 0.8); paintBird(c, 300, 128, 0.7);
  if (changed("bird")) paintBird(c, 452, 152, 1.3); // the twin's extra gull
  poly(c, [[0, 330], [90, 262], [190, 316], [300, 272], [430, 326], [600, 286], [600, 340], [0, 340]], level.hill);
  ellipse(c, 150, 330, 190, 26, "rgba(255,255,255,0.10)"); }
function paintCloud(c, x, y, bigger) {
  const s = bigger ? 1.45 : 1; const col = "rgba(255,255,255,0.88)";
  ellipse(c, x, y, 42 * s, 17 * s, col); ellipse(c, x - 30 * s, y + 6, 30 * s, 13 * s, col);
  ellipse(c, x + 32 * s, y + 6, 32 * s, 14 * s, col); ellipse(c, x + 2, y - 12 * s, 28 * s, 15 * s, col); }
function paintBird(c, x, y, s) {
  arcLine(c, x - 11 * s, y, 11 * s, Math.PI * 1.08, Math.PI * 1.92, 3.4 * s, "#243447");
  arcLine(c, x + 11 * s, y, 11 * s, Math.PI * 1.08, Math.PI * 1.92, 3.4 * s, "#243447"); }
function paintLighthouse(c, level, changed) {
  poly(c, [[18, 392], [70, 338], [150, 352], [176, 392], [150, 424], [36, 424]], "#5a5f6e");
  poly(c, [[44, 392], [86, 356], [132, 366], [148, 392]], "#767c8c");
  if (level.night || changed("lamp")) poly(c, [[104, 126], [330, 84], [330, 168]], "rgba(255,240,170,0.20)");
  poly(c, [[72, 356], [80, 158], [116, 158], [126, 356]], "#f6efe2");
  const stripeCol = changed("stripe") ? "#1f9e9a" : "#d94f3d";
  poly(c, [[77, 292], [79, 238], [119, 238], [122, 292]], stripeCol);
  poly(c, [[80, 196], [81, 160], [115, 160], [117, 196]], stripeCol);
  box(c, 70, 146, 58, 14, "#33415c"); box(c, 82, 112, 34, 36, changed("lamp") ? "#ffe98a" : "#ffd76a");
  line(c, 99, 112, 99, 148, 4, "#33415c"); poly(c, [[74, 112], [99, 84], [124, 112]], "#33415c");
  circle(c, 99, 80, 6, "#d94f3d"); rbox(c, 90, 310, 18, 34, 8, "#33415c");
  circle(c, 99, 272, 7, "#33415c"); circle(c, 99, 272, 4, "#ffe9a8"); }
function paintHouses(c, level, changed) {
  paintHouse(c, 420, 268, 74, 118, level, "#e8b4a0");
  paintHouse(c, 494, 248, 86, 138, level, level.wall);
  box(c, 466, 222, 14, 34, "#9a6a52"); box(c, 463, 216, 20, 9, "#7a4a36");
  if (!changed("smoke")) { ellipse(c, 472, 202, 13, 9, "rgba(255,255,255,0.75)"); ellipse(c, 484, 184, 17, 11, "rgba(255,255,255,0.6)"); ellipse(c, 500, 164, 21, 13, "rgba(255,255,255,0.45)"); }
  rbox(c, 502, 288, 13, 20, 3, "#ffe98a"); rbox(c, 524, 288, 13, 20, 3, "#ffe98a");
  rbox(c, 499, 289, 19, 27, 3, changed("window") ? "#3a4a6e" : "#ffe98a");
  line(c, 508, 292, 508, 312, 2.5, "#8a6a4a"); line(c, 502, 302, 515, 302, 2.5, "#8a6a4a");
  rbox(c, 440, 330, 24, 56, 10, changed("door") ? "#7a4fd9" : "#1f8a70");
  circle(c, 458, 360, 3.5, "#ffd76a");
  for (let i = 0; i < 4; i++) rbox(c, 428 + i * 18, 296, 11, 16, 2, i % 2 ? "#bfe3f2" : "#ffe98a"); }
function paintHouse(c, x, y, w, h, level, wall) {
  box(c, x, y, w, h, wall); poly(c, [[x - 8, y + 4], [x + w / 2, y - 38], [x + w + 8, y + 4]], level.roof);
  line(c, x - 8, y + 4, x + w + 8, y + 4, 5, "rgba(0,0,0,0.18)");
  rbox(c, x + 10, y + 22, 14, 18, 2, "#bfe3f2"); rbox(c, x + w - 24, y + 22, 14, 18, 2, "#ffe98a"); }
function paintSea(c, level) {
  box(c, 0, 384, 600, 96, gradient(c, 384, 480, [[0, level.seaTop], [1, level.seaLow]]));
  for (let i = 0; i < 26; i++) { const wx = (i * 67) % 590; const wy = 398 + ((i * 29) % 66); arcLine(c, wx, wy, 13, Math.PI * 1.12, Math.PI * 1.88, 2.6, "rgba(255,255,255,0.4)"); }
  ellipse(c, 516, 420, 44, 8, "rgba(255,220,140,0.35)"); ellipse(c, 99, 412, 34, 7, "rgba(255,240,180,0.3)"); }
function paintBoats(c, level, changed) {
  paintSailboat(c, 302, 386, 1, changed("sail"));
  paintSailboat(c, 150, 404, 0.62, false);
  line(c, 386, 352, 386, 292, 4, "#6a4a2c");
  poly(c, [[386, 292], [416, 301], [386, 312]], changed("boatflag") ? "#3d7ad9" : "#e34a6e");
  poly(c, [[348, 384], [430, 384], [414, 408], [362, 408]], "#a85a34");
  box(c, 366, 362, 34, 24, "#f2e2c4"); rbox(c, 374, 368, 12, 11, 2, "#7ab8d9");
  circle(c, 420, 374, 9, "#e8875a"); box(c, 414, 382, 12, 14, "#2e7a8a"); }
function paintSailboat(c, x, y, s, striped) {
  line(c, x, y - 8 * s, x, y - 96 * s, 4.5 * s, "#6a4a2c");
  poly(c, [[x + 4 * s, y - 94 * s], [x + 4 * s, y - 16 * s], [x + 54 * s, y - 16 * s]], "#fff8ea");
  if (!striped) poly(c, [[x + 4 * s, y - 62 * s], [x + 30 * s, y - 62 * s], [x + 42 * s, y - 40 * s], [x + 4 * s, y - 40 * s]], "#e34a6e");
  poly(c, [[x - 4 * s, y - 88 * s], [x - 4 * s, y - 16 * s], [x - 42 * s, y - 16 * s]], "#ffd9a0");
  poly(c, [[x - 58 * s, y], [x + 62 * s, y], [x + 42 * s, y + 24 * s], [x - 38 * s, y + 24 * s]], "#7a3f28");
  box(c, x - 58 * s, y - 6 * s, 120 * s, 8 * s, "#a85a34");
  circle(c, x + 18 * s, y - 18 * s, 8 * s, "#f2b183"); box(c, x + 11 * s, y - 12 * s, 14 * s, 14 * s, "#2e7a8a"); }
function paintPier(c, level, changed) {
  box(c, 0, 472, 600, 88, level.sand);
  for (let i = 0; i < 12; i++) box(c, i * 52, 472, 46, 10, i % 2 ? level.pier : "#96683c");
  box(c, 0, 482, 600, 8, "rgba(0,0,0,0.16)");
  for (const px of [40, 128, 228, 330, 540]) { box(c, px - 6, 430, 12, 58, "#6a4a2c"); circle(c, px, 428, 8, "#8a5f36"); }
  if (!changed("gullpost")) paintGull(c, 128, 438);
  paintBarrel(c, 66, 516); paintBarrel(c, 104, 524);
  box(c, 238, 500, 44, 34, "#b07a44"); line(c, 238, 500, 282, 534, 4, "#8a5f36"); line(c, 282, 500, 238, 534, 4, "#8a5f36");
  if (!changed("cat")) paintCat(c, 186, 502);
  paintStall(c, level, changed); paintFruitCrate(c, changed); paintFlowers(c, changed); }
function paintGull(c, x, y) {
  ellipse(c, x, y - 14, 17, 11, "#ffffff"); circle(c, x + 15, y - 24, 8, "#ffffff");
  poly(c, [[x + 22, y - 24], [x + 34, y - 20], [x + 22, y - 18]], "#f2a03d");
  circle(c, x + 17, y - 26, 2, "#243447"); ellipse(c, x - 4, y - 16, 11, 6, "#c9d6e2");
  line(c, x - 2, y - 4, x - 2, y + 4, 2.5, "#f2a03d"); line(c, x + 6, y - 4, x + 6, y + 4, 2.5, "#f2a03d"); }
function paintBarrel(c, x, y) {
  rbox(c, x - 17, y - 24, 34, 44, 9, "#9a6538"); line(c, x - 17, y - 12, x + 17, y - 12, 4, "#6a4a2c");
  line(c, x - 17, y + 8, x + 17, y + 8, 4, "#6a4a2c"); ellipse(c, x, y - 24, 17, 6, "#c08a52"); }
function paintCat(c, x, y) {
  ellipse(c, x, y + 12, 24, 15, "#3a3f52"); circle(c, x + 20, y - 2, 13, "#3a3f52");
  poly(c, [[x + 11, y - 12], [x + 14, y - 26], [x + 20, y - 13]], "#3a3f52");
  poly(c, [[x + 22, y - 13], [x + 29, y - 25], [x + 31, y - 10]], "#3a3f52");
  circle(c, x + 16, y - 4, 2.4, "#ffd76a"); circle(c, x + 25, y - 4, 2.4, "#ffd76a");
  arcLine(c, x - 24, y + 16, 17, Math.PI * 0.9, Math.PI * 1.9, 6, "#3a3f52");
  ellipse(c, x + 8, y + 24, 12, 5, "#2c3040"); }
function paintStall(c, level, changed) {
  box(c, 372, 470, 104, 58, "#8a5f36"); box(c, 380, 482, 88, 38, "#6a4a2c");
  const awn = changed("awning") ? "#2e9e6e" : "#e34a6e";
  for (let i = 0; i < 6; i++) poly(c, [[364 + i * 20, 452], [384 + i * 20, 452], [380 + i * 20, 472], [368 + i * 20, 472]], i % 2 ? "#fff3d6" : awn);
  line(c, 372, 452, 372, 528, 6, "#6a4a2c"); line(c, 476, 452, 476, 528, 6, "#6a4a2c");
  circle(c, 398, 496, 10, "#f28c3d"); circle(c, 420, 496, 10, "#e34a6e"); circle(c, 442, 496, 10, "#ffd76a");
  circle(c, 409, 512, 9, "#7ac74f"); circle(c, 431, 512, 9, "#f28c3d"); circle(c, 453, 512, 9, "#b06ee3");
  rbox(c, 388, 428, 72, 20, 6, "#33415c");
  c.fillStyle = "#ffe9a8"; c.font = "bold 13px Georgia, serif"; c.textAlign = "center"; c.fillText("FISH · FRUIT", 424, 442); }
function paintFruitCrate(c, changed) {
  box(c, 326, 492, 60, 38, "#b07a44"); line(c, 326, 505, 386, 505, 4, "#8a5f36"); line(c, 326, 518, 386, 518, 4, "#8a5f36");
  const fruit = changed("fruit") ? "#b06ee3" : "#e34a3d";
  for (let i = 0; i < 5; i++) circle(c, 338 + i * 11, 490, 8, fruit);
  for (let i = 0; i < 4; i++) circle(c, 344 + i * 11, 478, 8, fruit); }
function paintFlowers(c, changed) {
  rbox(c, 506, 506, 68, 24, 5, "#7a4a36");
  const petal = changed("flowers") ? "#3d7ad9" : "#ff7ab0";
  for (let i = 0; i < 6; i++) { const fx = 516 + i * 10; line(c, fx, 508, fx, 492, 3, "#2e7a4a"); circle(c, fx, 488, 6, petal); circle(c, fx, 488, 2.4, "#ffe98a"); } }
function paintLanterns(c, level, changed) {
  c.beginPath(); c.moveTo(118, 196); c.quadraticCurveTo(300, 286, 486, 252);
  c.lineWidth = 3; c.strokeStyle = "rgba(36,52,71,0.75)"; c.stroke();
  const spots = [[168, 226], [210, 240], [252, 246], [296, 248], [340, 246], [384, 242], [428, 240]];
  const cols = ["#ff7ab0", "#ffd76a", "#ff8c42", "#7ac74f", "#4fc3e8", "#b06ee3", "#ff7ab0"];
  spots.forEach((s, i) => { const col = i === 2 && changed("lantern") ? "#3dd9d0" : cols[i]; paintLantern(c, s[0], s[1], col, level.night); }); }
function paintLantern(c, x, y, col, glow) {
  if (glow) circle(c, x, y + 12, 22, "rgba(255,220,140,0.28)");
  line(c, x, y, x, y + 8, 3, "#33415c"); ellipse(c, x, y + 20, 11, 13, col);
  line(c, x - 11, y + 20, x + 11, y + 20, 2.5, "rgba(0,0,0,0.22)"); box(c, x - 6, y + 6, 12, 4, "#33415c"); }
export function paintHarbour(c, level, side) {
  const changed = (id) => side === "R" && diffById(level, id) !== null;
  c.save(); c.beginPath(); c.rect(0, 0, 600, 560); c.clip();
  paintSky(c, level, changed); paintLighthouse(c, level, changed); paintHouses(c, level, changed);
  paintSea(c, level); paintBoats(c, level, changed); paintPier(c, level, changed);
  paintLanterns(c, level, changed);
  box(c, 0, 0, 600, 560, "rgba(255,255,255,0)"); c.restore(); }
export function paintMarker(c, x, y, r, pulse) {
  const rr = r + Math.sin(pulse * 6) * 2;
  circle(c, x, y, rr + 7, "rgba(255,215,64,0.30)");
  arcLine(c, x, y, rr, 0, Math.PI * 2, 7, "#ffffff");
  arcLine(c, x, y, rr, 0, Math.PI * 2, 4.5, "#ff3d7a");
  circle(c, x, y - rr, 11, "#ff3d7a"); c.fillStyle = "#ffffff";
  c.font = "bold 14px Verdana, sans-serif"; c.textAlign = "center"; c.fillText("✓", x, y - rr + 5); }
export function paintHintRing(c, x, y, pulse) {
  const rr = 44 + Math.sin(pulse * 7) * 8;
  arcLine(c, x, y, rr, 0, Math.PI * 2, 6, "#ffe93d");
  arcLine(c, x, y, rr + 12, 0, Math.PI * 2, 3, "rgba(255,233,61,0.55)"); }
