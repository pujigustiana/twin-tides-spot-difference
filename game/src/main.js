// Twin Tides: spot every difference between the harbour and its twin.
import { LEVELS } from "./levels.js";
import { paintHarbour, paintMarker, paintHintRing } from "./paint.js";
import { playFound, playWrong, playHint, playWin, playLose, playClick } from "./sound.js";
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const PANEL_Y = 118; const PANEL_W = 600; const PANEL_H = 560;
const LEFT_X = 24; const RIGHT_X = 656;
const params = new URLSearchParams(location.search);
const shotMode = params.get("shot") || "";
const state = { level: 0, found: new Set(), score: 0, streak: 0, hints: 3, timeLeft: 150,
  message: "Click a difference in either picture!", hintId: null, hintUntil: 0,
  wrongMarks: [], sparks: [], over: false, won: false, cursor: { side: "L", x: 300, y: 280 },
  startedAt: performance.now(), lastTick: performance.now(), frozen: false };
function level() { return LEVELS[state.level]; }
function remaining() { return level().diffs.length - state.found.size; }
function startLevel(index, keepScore) {
  state.level = index; state.found = new Set(); state.streak = 0;
  state.hints = level().hints; state.timeLeft = level().seconds;
  state.hintId = null; state.wrongMarks = []; state.sparks = [];
  state.over = false; state.won = false;
  if (!keepScore) state.score = 0;
  state.message = level().name + " — find " + level().diffs.length + " differences!"; }
function applyShotPreset() {
  state.frozen = true;
  if (shotMode === "2") { startLevel(1, false); presetFound(3, 1480, 84); useHint(true); }
  else if (shotMode === "3") { startLevel(2, false); presetFound(5, 2640, 61); }
  else if (shotMode === "4") { startLevel(1, false); presetFound(6, 2210, 37); }
  else { startLevel(0, false); presetFound(3, 1250, 98); } }
function presetFound(count, score, timeLeft) {
  level().diffs.slice(0, count).forEach((d) => state.found.add(d.id));
  state.score = score; state.timeLeft = timeLeft; state.streak = count;
  const last = level().diffs[count - 1];
  state.message = "Found: " + last.label + "!  " + remaining() + " still hiding…"; }
function useHint(free) {
  if (state.over || state.won) return;
  const left = level().diffs.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  if (!free && state.hints <= 0) { state.message = "No hints left — trust your eyes!"; return; }
  if (!free) { state.hints--; state.score = Math.max(0, state.score - 75); playHint(); }
  state.hintId = left[0].id; state.hintUntil = performance.now() + 2600;
  state.message = "Hint ring: something changed in the glowing circle…"; }
function guessAt(side, x, y) {
  if (state.over || state.won || state.frozen) return;
  const hit = level().diffs.find((d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 10);
  if (hit) { foundDiff(hit); return; }
  const again = level().diffs.find((d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 10);
  if (again) { state.message = "Already found: " + again.label + "."; return; }
  state.streak = 0; state.score = Math.max(0, state.score - 50);
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.wrongMarks.push({ side, x, y, until: performance.now() + 900 });
  state.message = "Not there — minus 5 seconds!"; playWrong();
  if (state.timeLeft <= 0) endLevel(false); }
function foundDiff(diff) {
  state.found.add(diff.id); state.streak++;
  const gained = 150 + (state.streak - 1) * 25;
  state.score += gained; playFound(state.streak);
  for (let i = 0; i < 22; i++) state.sparks.push(makeSpark(diff));
  if (state.hintId === diff.id) state.hintId = null;
  if (remaining() === 0) { endLevel(true); return; }
  state.message = "Found: " + diff.label + "!  +" + gained + "  ·  " + remaining() + " to go"; }
function makeSpark(diff) {
  const angle = Math.random() * Math.PI * 2; const speed = 40 + Math.random() * 130;
  return { x: diff.x, y: diff.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 40,
    life: 0.9, side: Math.random() < 0.5 ? "L" : "R" }; }
function endLevel(won) {
  state.won = won; state.over = !won;
  if (won) { const bonus = Math.round(state.timeLeft) * 10; state.score += bonus;
    state.message = "Harbour clear! Time bonus +" + bonus + ". Press N for the next harbour.";
    playWin(); } else { state.message = "Time up! Press R to try this harbour again."; playLose(); } }
function nextLevel() {
  if (!state.won) return;
  if (state.level + 1 < LEVELS.length) startLevel(state.level + 1, true);
  else { state.message = "Master of Twin Tides! Press R to play again from Dawn Harbour."; state.level = 0; }
  playClick(); }
function panelOrigin(side) { return side === "L" ? LEFT_X : RIGHT_X; }
function drawPanel(side, pulse) {
  const ox = panelOrigin(side);
  ctx.save(); ctx.translate(ox, PANEL_Y);
  ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.fillStyle = "#10203a"; ctx.fillRect(0, 0, PANEL_W, PANEL_H); ctx.shadowBlur = 0;
  paintHarbour(ctx, level(), side);
  for (const diff of level().diffs) if (state.found.has(diff.id)) paintMarker(ctx, diff.x, diff.y, diff.r, pulse);
  if (state.hintId && (state.frozen || performance.now() < state.hintUntil)) {
    const hinted = level().diffs.find((d) => d.id === state.hintId);
    if (hinted) paintHintRing(ctx, hinted.x, hinted.y, pulse); }
  drawWrongMarks(side); drawSparks(side);
  if (state.cursor.side === side && !state.frozen) drawCursor();
  ctx.strokeStyle = "#f7e8c8"; ctx.lineWidth = 5; ctx.strokeRect(2, 2, PANEL_W - 4, PANEL_H - 4);
  ctx.restore();
  drawPanelTag(ox, side === "L" ? "① ORIGINAL" : "② ITS TWIN"); }
function drawPanelTag(ox, text) {
  ctx.fillStyle = "#ff3d7a"; ctx.beginPath(); ctx.roundRect(ox + 14, PANEL_Y + 12, 150, 34, 17); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 17px Verdana, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(text, ox + 89, PANEL_Y + 35); }
function drawWrongMarks(side) {
  const now = performance.now();
  for (const mark of state.wrongMarks) { if (mark.side !== side || now > mark.until) continue;
    ctx.strokeStyle = "#ff2d2d"; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(mark.x - 16, mark.y - 16); ctx.lineTo(mark.x + 16, mark.y + 16);
    ctx.moveTo(mark.x + 16, mark.y - 16); ctx.lineTo(mark.x - 16, mark.y + 16); ctx.stroke(); } }
function drawSparks(side) {
  for (const spark of state.sparks) { if (spark.side !== side) continue;
    ctx.fillStyle = "rgba(255,220,80," + Math.max(0, spark.life) + ")";
    ctx.beginPath(); ctx.arc(spark.x, spark.y, 4, 0, Math.PI * 2); ctx.fill(); } }
function drawCursor() {
  const cur = state.cursor;
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cur.x, cur.y, 20, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cur.x - 28, cur.y); ctx.lineTo(cur.x - 10, cur.y);
  ctx.moveTo(cur.x + 10, cur.y); ctx.lineTo(cur.x + 28, cur.y);
  ctx.moveTo(cur.x, cur.y - 28); ctx.lineTo(cur.x, cur.y - 10);
  ctx.moveTo(cur.x, cur.y + 10); ctx.lineTo(cur.x, cur.y + 28); ctx.stroke(); }
function drawHud() {
  const grad = ctx.createLinearGradient(0, 0, 0, 800);
  grad.addColorStop(0, "#16294d"); grad.addColorStop(1, "#0c1830");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = "left"; ctx.fillStyle = "#ffe9a8";
  ctx.font = "bold 44px Georgia, serif"; ctx.fillText("TWIN TIDES", 26, 52);
  ctx.fillStyle = "#bcd6f2"; ctx.font = "bold 19px Verdana, sans-serif";
  ctx.fillText("spot the difference", 28, 80);
  ctx.fillStyle = "#8fb0d4"; ctx.font = "bold 14px Verdana, sans-serif";
  ctx.fillText("click either picture · H hint · N next", 28, 104);
  drawCounterPill(); drawScoreBox(); }
function drawCounterPill() {
  ctx.fillStyle = "#ff3d7a"; ctx.beginPath(); ctx.roundRect(408, 16, 464, 84, 42); ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
  ctx.font = "bold 54px Verdana, sans-serif";
  ctx.fillText(remaining() + " LEFT TO FIND", 640, 76); }
function drawScoreBox() {
  ctx.textAlign = "right"; ctx.fillStyle = "#ffffff";
  ctx.font = "bold 34px Verdana, sans-serif"; ctx.fillText("SCORE " + state.score, 1254, 48);
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  const clock = Math.floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0");
  ctx.fillStyle = secs <= 20 ? "#ff6b6b" : "#ffe9a8";
  ctx.font = "bold 34px Verdana, sans-serif"; ctx.fillText("⏱ " + clock, 1254, 90); }
function drawBottomBar() {
  ctx.fillStyle = "rgba(255,255,255,0.07)"; ctx.beginPath(); ctx.roundRect(24, 692, 1232, 88, 18); ctx.fill();
  ctx.textAlign = "left"; ctx.fillStyle = "#ffe9a8";
  ctx.font = "bold 24px Verdana, sans-serif"; ctx.fillText(level().name, 44, 728);
  ctx.fillStyle = "#eaf3ff"; ctx.font = "bold 22px Verdana, sans-serif";
  ctx.fillText(state.message, 44, 762);
  drawFoundPips(); drawButton(1036, 706, 196, 58, "💡 HINT ×" + state.hints, "#f2a03d");
  drawButton(856, 706, 164, 58, state.won ? "NEXT ▶ N" : "↻ RESTART", "#2e9e6e"); }
function drawFoundPips() {
  level().diffs.forEach((diff, i) => { const x = 596 + i * 30; const y = 728;
    ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(diff.id) ? "#ff3d7a" : "rgba(255,255,255,0.18)"; ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.stroke();
    if (state.found.has(diff.id)) { ctx.fillStyle = "#ffffff"; ctx.font = "bold 16px Verdana, sans-serif";
      ctx.textAlign = "center"; ctx.fillText("✓", x, y + 6); } }); }
function drawButton(x, y, w, h, text, colour) {
  ctx.fillStyle = colour; ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 23px Verdana, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(text, x + w / 2, y + 38); }
function drawOverlay() {
  if (!state.won && !state.over) return;
  ctx.fillStyle = "rgba(8,16,34,0.55)"; ctx.fillRect(0, PANEL_Y, 1280, PANEL_H);
  ctx.fillStyle = state.won ? "#2e9e6e" : "#d94f3d";
  ctx.beginPath(); ctx.roundRect(340, 330, 600, 150, 28); ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
  ctx.font = "bold 54px Georgia, serif";
  ctx.fillText(state.won ? "★ HARBOUR CLEAR! ★" : "TIME UP!", 640, 398);
  ctx.font = "bold 24px Verdana, sans-serif";
  ctx.fillText(state.won ? "Every difference found — press N" : "Press R and hunt again", 640, 442); }
function update(dt) {
  if (state.frozen || state.won || state.over) return;
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) { state.timeLeft = 0; endLevel(false); }
  for (const spark of state.sparks) { spark.x += spark.vx * dt; spark.y += spark.vy * dt;
    spark.vy += 260 * dt; spark.life -= dt * 1.1; }
  state.sparks = state.sparks.filter((s) => s.life > 0);
  state.wrongMarks = state.wrongMarks.filter((m) => performance.now() < m.until); }
function frame(now) {
  const dt = Math.min(0.05, (now - state.lastTick) / 1000); state.lastTick = now;
  update(dt);
  const pulse = state.frozen ? 0.4 : now / 1000;
  drawHud(); drawPanel("L", pulse); drawPanel("R", pulse);
  drawBottomBar(); drawOverlay();
  requestAnimationFrame(frame); }
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) * 1280 / rect.width,
    y: (event.clientY - rect.top) * 800 / rect.height }; }
canvas.addEventListener("pointerdown", (event) => {
  const point = canvasPoint(event);
  if (point.x >= 1036 && point.y >= 706 && point.y <= 764) { useHint(false); return; }
  if (point.x >= 856 && point.x <= 1020 && point.y >= 706 && point.y <= 764) {
    if (state.won) nextLevel(); else startLevel(state.level, true); return; }
  for (const side of ["L", "R"]) { const ox = panelOrigin(side);
    if (point.x >= ox && point.x <= ox + PANEL_W && point.y >= PANEL_Y && point.y <= PANEL_Y + PANEL_H) {
      state.cursor = { side, x: point.x - ox, y: point.y - PANEL_Y };
      guessAt(side, point.x - ox, point.y - PANEL_Y); return; } } });
window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase(); const step = event.shiftKey ? 42 : 18;
  if (key === "arrowleft") state.cursor.x = Math.max(8, state.cursor.x - step);
  else if (key === "arrowright") state.cursor.x = Math.min(PANEL_W - 8, state.cursor.x + step);
  else if (key === "arrowup") state.cursor.y = Math.max(8, state.cursor.y - step);
  else if (key === "arrowdown") state.cursor.y = Math.min(PANEL_H - 8, state.cursor.y + step);
  else if (key === "a") state.cursor.side = "L";
  else if (key === "d") state.cursor.side = "R";
  else if (key === "enter" || key === " ") guessAt(state.cursor.side, state.cursor.x, state.cursor.y);
  else if (key === "h") useHint(false);
  else if (key === "n") nextLevel();
  else if (key === "r") startLevel(state.won && state.level === 0 ? 0 : state.level, true);
  else return;
  event.preventDefault(); });
if (shotMode) applyShotPreset(); else startLevel(0, false);
requestAnimationFrame(frame);
