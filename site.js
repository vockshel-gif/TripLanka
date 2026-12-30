const root = document.documentElement;
const motion = root.classList.contains("motion");
const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const put = (el, x, y, s = 1) => { el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)` + (s === 1 ? "" : ` scale(${s.toFixed(4)})`); };
const fade = (el, o) => { el.style.opacity = o.toFixed(3); el.style.visibility = o < .004 ? "hidden" : "visible"; };
let W = root.clientWidth, H = innerHeight, spare = 0;
const scenes = [];
let prepareFilms = () => [];
function scene(name, make) {
for (const el of $$(`[data-scene="${name}"]`)) {
const s = { name, el, stage: $(".stage", el), p: 0, e: 0, top: 0, size: 1, draw() {} };
Object.assign(s, make(s));
scenes.push(s);
}
}
scene("coast", (s) => {
const reel = $(".herofilm", s.el), lead = $("video", reel), shade = $(".shade", s.el), turns = $$(".turn", s.el), foams = $$(".foam", s.el), veil = $(".veil", s.el);
const cover = $(".cover", s.el), g = $("g", cover), line = $(".line", cover), shallows = $(".shallows", cover);
const hello = $(".hello", s.el), say = $(".say", s.el), [one, two, three] = say.children, after = $(".after", s.el);
if (!motion) { s.stage.after(say); return {}; }
const MX = 330, MY = 287; let K0 = 9, K1 = 1, C0 = [0, 0], C1 = [0, 0], top = 0, land = null, tall = false;
const reels = turns.map((t) => $("video", t)), films = new Map([lead, ...reels].map((v) => [v, false])), saving = navigator.connection?.saveData; let here = false;
const load = (v) => {
if (v.poster) return; const from = v.dataset.film + (W < 700 ? "-s" : ""); v.poster = from + ".webp";
if (!saving) { v.preload = "auto"; v.src = from + ".mp4"; }
};
const go = (v) => { if (films.get(v)) load(v); if (films.get(v) && here && !saving) v.play().catch(() => {}); else v.pause(); };
prepareFilms = () => {
const queue = [...films.keys()], next = () => { const v = queue.shift(); if (!v) return; load(v); if (v.readyState > 3) next(); else v.addEventListener("canplaythrough", next, { once: true }); };
next(); return saving ? [] : [lead];
};
const roll = (v, want) => { if (films.get(v) !== want) { films.set(v, want); go(v); } };
new IntersectionObserver((seen) => { here = seen.at(-1).isIntersecting; films.forEach((_, v) => go(v)); }).observe(s.stage);
const inside = (x, y) => line.isPointInFill(new DOMPoint(x, y));
return {
measure() {
tall = W / H < 1.34;
const F = tall ? [322, 372] : [328, 400];
for (K0 = Math.max(W / 260, H / 330); K0 < 40; K0 *= 1.04) {
const a = W / 2 / K0 + 9, b = H / 2 / K0 + 9;
if ([[-a, -b], [a, -b], [-a, b], [a, b], [0, -b], [0, b], [-a, 0], [a, 0]].every(([x, y]) => inside(F[0] + x, F[1] + y))) break;
}
top = tall ? one.offsetTop + one.offsetHeight + 40 : 112; const room = H - spare - top - (tall ? 34 : 44), h = Math.max(200, tall ? Math.min(room, W * 1.35) : Math.min(room, W * .74));
K1 = h / 501; C1 = [tall ? W / 2 : W * .735, top + room / 2]; C0 = [W / 2 - K0 * (F[0] - MX), H / 2 - K0 * (F[1] - MY)]; land ||= line.getBBox();
},
draw(p) {
const out = ease(seg(p, .02, .25)), z = out * (1 - ease(seg(p, .42, .57))), k = K0 * (K1 / K0) ** z, w = (K0 - k) / (K0 - K1);
cover.style.visibility = z ? "visible" : "hidden";
if (z) g.setAttribute("transform", `translate(${mix(C0[0], C1[0], w).toFixed(2)} ${mix(C0[1], C1[1], w).toFixed(2)}) scale(${k.toFixed(4)}) translate(${-MX} ${-MY})`);
const sh = seg(p, .22, .3) * (1 - seg(p, .42, .46)); shallows.style.opacity = sh.toFixed(3); shallows.style.visibility = sh ? "visible" : "hidden";
if (z) {
const X = mix(C0[0], C1[0], w), Y = mix(C0[1], C1[1], w), l = clamp(X + k * (land.x - MX), 0, W), r = clamp(X + k * (land.x + land.width - MX), 0, W), t = clamp(Y + k * (land.y - MY), 0, H), b = clamp(Y + k * (land.y + land.height - MY), 0, H);
put(reel, (l + r - W) / 2, (t + b - H) / 2, Math.min(1, Math.max((r - l) / W, (b - t) / H) + .02));
} else put(reel, 0, 0);
fade(shade, 1 - seg(p, .04, .14)); roll(lead, p < .43);
put(hello, 0, -ease(seg(p, 0, .15)) * H * .22); fade(hello, 1 - seg(p, .04, .12));
turns.forEach((t, i) => {
const f = ease(seg(p, [.28, .7][i], [.42, .83][i]));
t.style.visibility = f && !(i === 0 && p > .84) ? "visible" : "hidden"; t.style.clipPath = `inset(${((1 - f) * 100).toFixed(2)}% 0 0)`;
put(reels[i], 0, 0, 1.12 - .12 * seg(p, [.28, .7][i], [.74, 1][i])); roll(reels[i], f > 0 && !(i === 0 && p > .84));
foams[i].style.visibility = f > .002 && f < .998 ? "visible" : "hidden"; put(foams[i], (f - .5) * 90, (1 - f) * H);
});
veil.style.opacity = seg(p, .5, .58).toFixed(3);
const show = (el, a, z, a2 = 2, z2 = 3) => { const o = seg(p, a, z), gone = seg(p, a2, z2); fade(el, o * (1 - gone)); put(el, 0, (1 - ease(o)) * (tall && el === one ? 18 : 46) - ease(gone) * 60); };
show(one, tall ? .23 : .19, tall ? .28 : .25, .41, .46); show(two, .52, .58, .72, .77); show(three, .8, .86);
const a = seg(p, .84, .91); after.style.opacity = a.toFixed(3); put(after, 0, (1 - ease(a)) * 26);
},
};
});
scene("windows", (s) => {
const track = $(".track", s.el), seats = $$(".seat", s.el), imgs = seats.map((x) => $("img", x));
if (!motion) return {};
let far = 0, pinned = false, at = [];
const drift = (x) => at.forEach(([c, w], i) => { const k = clamp((c + x - W / 2) / W, -1, 1); imgs[i].style.transform = `translate3d(${(k * -.085 * w).toFixed(2)}px,0,0)`; });
track.addEventListener("scroll", () => pinned || drift(-track.scrollLeft), { passive: true });
track.addEventListener("focusin", (ev) => {
if (!pinned || !ev.target.matches(":focus-visible")) return;
const item = ev.target.closest(".track > *"), c = item.offsetLeft + item.offsetWidth / 2 - W / 2;
scrollTo(0, s.top + clamp(c / far) * far * .94 + far * .03);
});
return {
measure() {
pinned = getComputedStyle(track).overflowX === "visible";
at = seats.map((x) => [x.offsetLeft + x.offsetWidth / 2, x.offsetWidth]);
far = Math.max(0, track.scrollWidth - W);
s.el.style.height = pinned ? Math.round(far * 1.02 + H) + "px" : "";
if (!pinned) { track.style.transform = ""; drift(-track.scrollLeft); }
},
draw(p) { if (pinned) { const x = -seg(p, .03, .97) * far; put(track, x, 0); drift(x); } },
};
});
scene("season", (s) => {
const count = $(".step span", s.el);
const map = $(".map", s.el), sky = JSON.parse(map.dataset.sky), canvas = $("canvas", map), pen = canvas.getContext("2d");
const ring = $(".ring", map), hand = $(".hand", map), frames = [$(".ground", map), $(".names", map)], probe = $(".probe", map);
const spots = $$(".spot", map), values = $$(".v", map), dial = $$(".dial button", s.el), month = $(".month", s.el), tip = $(".tip", s.el), fit = $(".fit", s.el);
const isle = new Path2D($(".isle", map).getAttribute("d"));
const FIRST = "#a3d873", steps = [[50, "#82c246"], [sky.dry, "#6f97e6"], [180, "#456dc9"], [280, "#1b3380"]];
const dryAt = sky.months.map((_, m) => sky.rain.filter((r) => r[m] < sky.dry).length / sky.rain.length);
const figures = $(".figures", s.el), sheet = $(".sheet", figures), table = $("table", sheet), summary = $("summary", figures);
const fold = (back) => {
if (!figures.open || figures.hasAttribute("data-closing")) return;
let late; const end = () => { clearTimeout(late); sheet.removeEventListener("animationend", over); figures.removeAttribute("data-closing"); figures.open = false; if (back) summary.focus({ preventScroll: true }); };
const over = (ev) => ev.animationName === "ebb-sheet" && end();
if (!motion) return end();
late = setTimeout(end, 900); sheet.addEventListener("animationend", over); figures.setAttribute("data-closing", "");
};
summary.addEventListener("click", (ev) => { if (figures.open) { ev.preventDefault(); fold(true); } });
figures.addEventListener("toggle", () => {
root.toggleAttribute("data-figures", figures.open);
if (!figures.open) return;
const box = $(".sheet-scroll", sheet), c = $("thead .this-month", table), name = $("tbody th", table).offsetWidth;
if (c && box.scrollWidth > box.clientWidth) box.scrollLeft = c.offsetLeft - name - (box.clientWidth - name - c.offsetWidth) / 2;
$(".sheet-close", sheet).focus({ preventScroll: true });
});
$(".sheet-close", sheet).addEventListener("click", () => fold(true));
addEventListener("keydown", (ev) => ev.key === "Escape" && fold(true));
addEventListener("pointerdown", (ev) => { if (!figures.contains(ev.target)) fold(false); });
const wind = [-.8, -.6, -.15, .12, .7, 1, 1, .9, .65, .15, -.35, -.75];
const weigh = (x, y) => { const w = sky.at.map(([a, b]) => 1 / ((x - a) ** 2 + (y - b) ** 2 + 250)), t = w.reduce((a, b) => a + b); return w.map((v) => v / t); };
const guess = (w, m) => w.reduce((a, v, i) => a + v * sky.rain[i][m], 0);
const land = (x, y) => { pen.setTransform(1, 0, 0, 1, 0, 0); return pen.isPointInPath(isle, x, y, "evenodd"); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let cells = [], gap = 0, u = 1, ox = 0, oy = 0, dpr = 1, now = -1, pos = 0, ride = 0, busyTill = 0, odd = false, size = 0, held = 0, shownAt = 0;
const G = 8, X0 = 184, Y0 = 26, NX = 38, NY = 67, nodes = [], rowsOf = [];
const gusts = Array.from({ length: 28 }, () => ({ x: 0, y: 0, l: rnd(), v: .6 + rnd() * .8 }));
const blowIn = (g) => { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 268; g.x = 330 + Math.cos(a) * r; g.y = 287 + Math.sin(a) * r; g.l = 0; };
gusts.forEach((g) => { const l = g.l; blowIn(g); g.l = l; });
function plant(step) {
if (!nodes.length) {
const wet = [];
for (let r = 0; r < NY; r++) for (let c = 0; c < NX; c++) { const x = X0 + c * G, y = Y0 + r * G, w = weigh(x, y); nodes.push(sky.months.map((_, m) => guess(w, m))); wet.push(land(x, y)); }
for (let r = 0; r < NY - 1; r++) { rowsOf.push([]); for (let c = 0; c < NX - 1; c++) { let near = false; for (let a = -1; a < 3; a++) for (let b = -1; b < 3; b++) near ||= !!(c + b >= 0 && c + b < NX && wet[(r + a) * NX + c + b]); if (near) rowsOf[r].push(c); } }
}
if (step === gap) return; gap = step; cells = []; seed = 11;
for (let r = 0, y = 34; y < 542; y += step * .866, r++) for (let x = 188 + (r % 2) * step / 2; x < 472; x += step) {
const a = x + (rnd() - .5) * step * .7, b = y + (rnd() - .5) * step * .7, h = rnd(), z = rnd();
if (!land(a, b)) continue;
const w = weigh(a, b); cells.push({ x: a, y: b, f: sky.months.map((_, m) => guess(w, m)), h, z });
}
}
const field = new Float32Array(NX * NY);
function above(T) {
const area = new Path2D(), line = new Path2D();
rowsOf.forEach((row, r) => {
const y = Y0 + r * G; let from = -1, last = -2;
const flush = () => { if (from >= 0) area.rect(X0 + from * G, y, (last - from + 1) * G, G); from = -1; };
for (const c of row) {
const n = r * NX + c, v = [field[n], field[n + 1], field[n + NX + 1], field[n + NX]], full = v[0] >= T && v[1] >= T && v[2] >= T && v[3] >= T;
if (from >= 0 && (!full || c !== last + 1)) flush();
if (full) { if (from < 0) from = c; last = c; continue; }
if (v[0] < T && v[1] < T && v[2] < T && v[3] < T) continue;
const x = X0 + c * G, P = [[x, y], [x + G, y], [x + G, y + G], [x, y + G]], out = [], cross = [];
for (let k = 0; k < 4; k++) {
const a = v[k], b = v[(k + 1) % 4], p = P[k], q = P[(k + 1) % 4];
if (a >= T) out.push(p);
if (a >= T !== b >= T) { const f = (T - a) / (b - a), z = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; out.push(z); cross.push(z); }
}
out.forEach((p, k) => k ? area.lineTo(p[0], p[1]) : area.moveTo(p[0], p[1])); area.closePath();
for (let k = 0; k + 1 < cross.length; k += 2) { line.moveTo(cross[k][0], cross[k][1]); line.lineTo(cross[k + 1][0], cross[k + 1][1]); }
}
flush();
});
return [area, line];
}
function paint(t, dt) {
const at = pos + 12, i = Math.floor(at) % 12, j = (i + 1) % 12, v = ease(clamp((at % 1 - .2) / .6)), blow = mix(wind[i], wind[j], v), strong = Math.abs(blow);
ride += blow * dt * .0016;
for (let r = 0, n = 0; r < NY; r++) for (let c = 0; c < NX; c++, n++) field[n] = mix(nodes[n][i], nodes[n][j], v) * (1 + .045 * Math.sin(c * .42 - r * .3 - ride * 2 + t * .0005) + .03 * Math.sin(r * .55 + c * .16 + t * .0009));
const rain = new Path2D(), air = new Path2D();
for (const c of cells) {
const mm = mix(c.f[i], c.f[j], v), k = clamp((mm - sky.dry) / 260); if (mm < sky.dry + 8 || c.z > .3 + k * .7) continue;
const f = dt || t ? (t * (.0005 + .0004 * c.z) + c.h) % 1 : .5, l = (5 + 8 * k) * Math.sin(Math.PI * f), x = c.x + (f - .5) * 16 * blow * .7, y = c.y + (f - .5) * 26;
rain.moveTo(x - l * .35 * blow, y - l * .7); rain.lineTo(x + l * .35 * blow, y + l * .7);
}
for (const g of gusts) {
g.l += dt * .00034 * (.5 + strong) * g.v; if (g.l >= 1) blowIn(g);
const a = Math.sin(Math.PI * g.l), d = (g.l - .5) * 130 * blow * g.v, x = g.x + d * .78, y = g.y - d * .62, l = a * (3 + 34 * strong) * g.v;
air.moveTo(x - l * .78, y + l * .62); air.bezierCurveTo(x - l * .42, y + l * .08, x + l * .42, y - l * .08, x + l * .78, y - l * .62);
}
pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, canvas.width, canvas.height); pen.setTransform(u * dpr, 0, 0, u * dpr, ox * dpr, oy * dpr);
pen.lineCap = pen.lineJoin = "round"; pen.lineWidth = 1.5 / u; pen.strokeStyle = "rgb(255 255 255 / .34)"; pen.stroke(air);
pen.save(); pen.clip(isle, "evenodd");
pen.fillStyle = FIRST; pen.fillRect(X0 - G, Y0 - G, (NX + 2) * G, (NY + 2) * G);
for (const [T, colour] of steps) {
const [area, line] = above(T), shore = T === sky.dry;
pen.fillStyle = colour; pen.fill(area);
if (shore) { pen.strokeStyle = "rgb(255 255 255 / .3)"; pen.lineWidth = 9 / u; pen.stroke(line); }
pen.strokeStyle = shore ? "#fff" : "rgb(255 255 255 / .38)"; pen.lineWidth = (shore ? 2.4 : 1) / u; pen.stroke(line);
}
pen.strokeStyle = "rgb(255 255 255 / .85)"; pen.lineWidth = 1.7 / u; pen.stroke(rain);
pen.restore();
pen.strokeStyle = "#fff"; pen.lineWidth = 1.8 / u; pen.stroke(isle);
dialRing();
}
function dialRing() {
const q = size / 800, deg = (pos + .5) * 30, green = new Path2D(), pale = new Path2D(), lift = 9 + held * 5;
for (let d = 0; d < 360; d += 2) {
const m = (d - 15 + 360) / 30, a = Math.floor(m) % 12, dry = mix(dryAt[a], dryAt[(a + 1) % 12], ease(m % 1));
const off = Math.abs((d - deg + 540) % 360 - 180), near = Math.exp(-off * off / 160), r0 = 318 - near * 3, r1 = 324 + dry * 17 + near * lift, w = d * Math.PI / 180, sx = Math.sin(w), sy = -Math.cos(w), P = dry > .34 ? green : pale;
P.moveTo(sx * r0, sy * r0); P.lineTo(sx * r1, sy * r1);
}
pen.setTransform(q * dpr, 0, 0, q * dpr, size / 2 * dpr, map.clientHeight / 2 * dpr); pen.lineWidth = 3.6;
pen.strokeStyle = "rgb(255 255 255 / .42)"; pen.stroke(pale); pen.strokeStyle = "#82c246"; pen.stroke(green);
}
function show(i) {
if (i === now) return; const way = i > now ? 1 : -1, list = sky.suits[i]; now = i;
count.textContent = `${i + 1} of 12`; month.textContent = sky.months[i][0]; tip.textContent = sky.months[i][1];
fit.innerHTML = list.length === sky.tours.length ? `<a href="#tours">All six tours</a> stay mostly dry this month.` : list.length ? `Mostly dry this month: ${list.map((k) => `<a href="${sky.tours[k][1]}">${sky.tours[k][0]}</a>`).join(" and ")}` : `<a href="#plan">Ask us how to plan around the rain</a>`;
for (const r of table.rows) [...r.cells].forEach((c, k) => c.classList.toggle("this-month", k === i + 1));
spots.forEach((g, k) => { g.classList.toggle("dry", sky.rain[k][i] < sky.dry); values[k].textContent = sky.rain[k][i] + " mm"; });
dial.forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-pressed", k === i); });
const rush = performance.now() - shownAt < 260; shownAt = performance.now();
if (motion && !rush) for (const el of [month, tip, fit]) el.animate([{ opacity: 0, transform: `translateY(${way * 18}px)` }, { opacity: 1, transform: "none" }], { duration: 460, easing: "cubic-bezier(.16,.8,.24,1)" });
}
const wheel = $(".hit", ring), row = $(".dial", s.el), MONTH = 1 / 12;
let aim = MONTH / 2, shown = aim, turn = null, moved = false, rolling = 0, mine = false, rest;
const place = () => { const p = ((shown % 1) + 1) % 1; pos = p * 12 - .5; hand.style.transform = `rotate(${(p * 360).toFixed(2)}deg)`; show(Math.floor(p * 12) % 12); };
const head = (to) => {
aim = to;
const monthIndex = ((Math.floor(to * 12) % 12) + 12) % 12;
s.el.dispatchEvent(new CustomEvent("travelmonth", { detail: sky.months[monthIndex][0], bubbles: true }));
if (motion) { busyTill = performance.now() + 900; wake(); } else { shown = aim; place(); paint(0, 0); }
};
const centre = (p) => (Math.floor(p * 12) + .5) / 12;
const pick = (i) => { const to = (i + .5) / 12; head(to + Math.round(aim - to)); };
const from = (ev) => { const r = map.getBoundingClientRect(), x = ev.clientX - r.left - r.width / 2, y = ev.clientY - r.top - r.height / 2; return { a: Math.atan2(x, -y) / (2 * Math.PI), far: Math.hypot(x, y) / r.width, r }; };
const grab = (ev) => { if (ev.button) return; moved = false; turn = { id: ev.pointerId, el: ev.currentTarget, a: from(ev).a, x: ev.clientX, y: ev.clientY, v: 0, t: ev.timeStamp }; };
const drag = (ev) => {
if (!turn || ev.pointerId !== turn.id) return;
if (!moved) { if (Math.hypot(ev.clientX - turn.x, ev.clientY - turn.y) < 5) return; moved = true; held = 1; turn.el.setPointerCapture(ev.pointerId); s.el.toggleAttribute("data-turning", true); }
const { a, far } = from(ev), dt = Math.max(1, ev.timeStamp - turn.t);
if (far < .15) { turn.v = 0; return; }
const d = ((a - turn.a + 1.5) % 1) - .5;
turn.a = a; turn.v = Math.abs(d) > .12 ? 0 : mix(turn.v, d / dt, .4); turn.t = ev.timeStamp; head(aim + d);
};
const release = (ev) => {
if (!turn || ev.pointerId !== turn.id) return; const { v, t } = turn; turn = null; held = 0; s.el.removeAttribute("data-turning");
if (!moved) return; setTimeout(() => { moved = false; });
head(centre(aim + (ev.timeStamp - t < 80 ? clamp(v * 220, -.2, .2) : 0)));
};
for (const el of [wheel, $(".grip", ring), ...dial]) { el.addEventListener("pointerdown", grab); el.addEventListener("pointermove", drag); el.addEventListener("pointerup", release); el.addEventListener("pointercancel", release); el.addEventListener("dragstart", (ev) => ev.preventDefault()); }
row.addEventListener("click", (ev) => { if (moved) { ev.stopPropagation(); ev.preventDefault(); } }, true);
dial.forEach((b, i) => b.addEventListener("click", () => pick(i)));
$$(".step button", s.el).forEach((b, i) => b.addEventListener("click", () => head(centre(aim + (i ? MONTH : -MONTH)))));
addEventListener("wheel", (ev) => { if (!s.el.contains(ev.target)) { rolling = ev.timeStamp; mine = false; } }, { passive: true });
s.el.addEventListener("wheel", (ev) => {
const fresh = ev.timeStamp - rolling > 180; rolling = ev.timeStamp;
if (fresh) mine = false;
if (ev.ctrlKey || figures.open || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
const year = Math.floor(aim), first = year + MONTH / 2, last = year + 1 - MONTH / 2, down = ev.deltaY > 0;
if (fresh) { const { far, r } = from(ev); mine = far <= .5 && r.top > -r.height * .2 && r.bottom < innerHeight + r.height * .2 && (down ? aim < last - .001 : aim > first + .001); }
if (!mine) return;
ev.preventDefault(); if (turn) return;
const px = ev.deltaY * (ev.deltaMode === 1 ? 33 : ev.deltaMode === 2 ? 400 : 1), notch = Math.abs(px) >= 80;
head(clamp(aim + (notch ? Math.sign(px) * Math.max(1, Math.round(Math.abs(px) / 120)) : px / 130) * MONTH, first, last));
clearTimeout(rest); rest = setTimeout(() => { if (!turn) head(clamp(centre(aim + (down ? 1 : -1) * MONTH * .2), first, last)); }, 170);
}, { passive: false });
map.addEventListener("pointermove", (ev) => {
if (ev.pointerType !== "mouse") return;
const r = map.getBoundingClientRect(), x = (ev.clientX - r.left - ox) / u, y = (ev.clientY - r.top - oy) / u, on = land(x, y);
probe.toggleAttribute("data-on", on); if (on) { probe.textContent = `About ${Math.max(5, Math.round(guess(weigh(x, y), now) / 5) * 5)} mm`; put(probe, ev.clientX - r.left, ev.clientY - r.top); }
});
map.addEventListener("pointerleave", () => probe.removeAttribute("data-on"));
return {
measure() {
const w = map.clientWidth, h = map.clientHeight;
size = w;
u = w * (W < 700 ? .63 : .686) / 501; ox = w / 2 - 330 * u; oy = h / 2 - 287 * u;
frames.forEach((f) => f.setAttribute("viewBox", [-ox / u, -oy / u, w / u, h / u].map((n) => n.toFixed(2)).join(" "))); map.style.setProperty("--u", u.toFixed(4));
dpr = Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.75); const cw = Math.round(w * dpr), ch = Math.round(h * dpr);
if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
plant(u < .8 ? 15 : 12); place(); paint(0, 0);
},
each(y, k, t, dt) {
if (!motion) return false;
const gap = aim - shown;
if (gap) { const step = gap * (1 - Math.exp(-dt / 85)), most = dt * .0021; shown = Math.abs(gap) < .0004 ? aim : shown + clamp(step, -most, most); place(); busyTill = t + 500; }
odd = !odd; if (t < busyTill) paint(t, Math.min(dt, 50)); else if (odd) paint(t, Math.min(dt * 2, 60)); return true;
},
};
});
scene("ella", (s) => {
if (!motion) return {};
const frame = $(".frame", s.el), img = $("img", s.el), giants = $$(".giant", s.el), stop = $(".stop", s.el);
return {
draw(p, e) {
const g = ease(seg(p, .02, .46)), narrow = W / H < .85, x = mix((narrow ? .15 : .335) * W, 0, g), y = mix((narrow ? .2 : .17) * H, 0, g);
frame.style.clipPath = `inset(${y.toFixed(1)}px ${x.toFixed(1)}px round ${mix(40, 0, g).toFixed(1)}px)`;
const o = 1 - seg(p, .34, .5);
giants.forEach((t) => { put(t, 0, (1 - e) * H * .16 - seg(p, .24, .54) * H * .34); fade(t, o); });
put(img, 0, (1 - e) * H * -.08 + (p - .5) * H * -.05, mix(1.34, 1.12, clamp(p)));
const c = seg(p, .46, .6);
frame.style.setProperty("--dim", c.toFixed(3));
fade(stop, c); put(stop, 0, (1 - ease(c)) * 80 - seg(p, .6, 1) * 30);
},
};
});
scene("rock", (s) => {
if (!motion) return {};
const film = $(".flight", s.el), still = $(".poster img", s.el), one = $(".one", s.el), two = $(".two", s.el), saving = navigator.connection?.saveData;
let at = 0, speed = 0, lastY = -1e6, here = false;
film.addEventListener("playing", () => film.toggleAttribute("data-on", true));
const go = () => { if (here && film.src) film.play().catch(() => {}); else film.pause(); };
new IntersectionObserver((seen) => { here = seen.at(-1).isIntersecting; go(); }).observe(s.stage);
function show() {
const p = at, z = 1 + .2 * ease(p);
put(film, 0, 0, z); put(still, 0, 0, z);
const a = seg(p, .01, .11) * (1 - seg(p, .5, .57)), b = seg(p, .59, .69);
fade(one, a); put(one, 0, (1 - ease(seg(p, .01, .13))) * 50 - ease(seg(p, .5, .58)) * 50);
fade(two, b); put(two, 0, (1 - ease(b)) * 50);
}
return {
measure() { show(); },
near() { if (!saving) { film.src = `img/film/sigiriya${W / H < .72 ? "-s" : ""}.mp4`; film.preload = "auto"; go(); } },
each(y, k, t, dt) {
const filled = y >= s.top; if (filled !== s.stage.hasAttribute("data-in")) s.stage.toggleAttribute("data-in", filled);
if (!filled) s.stage.style.setProperty("--w", ((y - s.top) * .16).toFixed(1) + "px");
const goal = clamp((y - s.top) / Math.max(1, s.size - H)), before = at;
if (y + H <= s.top || y >= s.top + s.size || Math.abs(y - lastY) > H * 1.2) { at = goal; speed = 0; }
else {
const step = (dt > 64 ? 16 : dt) / 1000, pull = 9, gap = at - goal, c = (speed + pull * gap) * step, fall = Math.exp(-pull * step);
at = goal + (gap + c) * fall; speed = (speed - pull * c) * fall;
if (Math.abs(at - goal) < .0002 && Math.abs(speed) < .002) { at = goal; speed = 0; }
}
lastY = y; if (at !== before) show(); return at !== goal;
},
};
});
scene("route", (s) => {
const pics = $$(".now-pics img", s.el), [back, next] = $$(".step button", s.el), count = $(".step span", s.el);
const chart = $(".chart", s.el), days = JSON.parse(chart.dataset.days), pan = $(".pan", s.el), hill = $(".hill", s.el), grow = $(".grow", s.el), dot = $(".dot", s.el), drop = $(".plumb", s.el), row = $(".ticks", s.el);
const peak = $(".peak", s.el), ticks = $$(".tick", s.el);
const day = $(".day b", s.el), to = $(".to", s.el), note = $(".now .note", s.el), ride = $(".ride", s.el);
let pw = 0, ph = 0, cw = 0, side = 0;
function measure() {
side = parseFloat(getComputedStyle(chart).paddingLeft);
pw = pan.offsetWidth; ph = pan.offsetHeight; cw = chart.clientWidth - 2 * side;
s.stage.style.setProperty("--sea", Math.round(chart.offsetTop + pan.offsetTop + ph * .9333 + 8) + "px");
}
new ResizeObserver(() => { if (pan.offsetHeight !== ph || pan.offsetWidth !== pw) { measure(); s.at = null; wake(); } }).observe(pan);
let shown = -1;
const y = (x) => {
const i = clamp(Math.floor(x), 0, 10), t = x - i, a = days[i], b = days[i + 1];
return 560 - ((1 + 2 * t) * (1 - t) ** 2 * a[2] + t * (1 - t) ** 2 * a[3] + t * t * (3 - 2 * t) * b[2] + t * t * (t - 1) * b[3]) / 2000 * 480;
};
function show(i) {
if (i === shown) return; shown = i;
count.textContent = `${i + 1} of ${days.length}`; back.disabled = !i; next.disabled = i === days.length - 1;
pics.forEach((el, k) => el.toggleAttribute("data-on", k === days[i][6]));
day.textContent = String(i + 1).padStart(2, "0"); to.textContent = days[i][0]; note.textContent = days[i][1];
s.el.toggleAttribute("data-hills", days[i][2] > 450);
ride.hidden = !days[i][4]; ride.textContent = days[i][4];
$("span", peak).textContent = days[i][5]; $("small", peak).textContent = days[i][7];
if (!motion) { peak.style.left = (i + .5) / days.length * 100 + "%"; peak.style.top = y(i) / 6 + "%"; }
ticks.forEach((t, k) => { t.classList.toggle("on", k === i); if (k === i) t.setAttribute("aria-current","step"); else t.removeAttribute("aria-current"); });
if (motion) for (const el of [to, note]) el.animate([{ opacity: .3, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 350, easing: "cubic-bezier(.16,.8,.24,1)" });
}
const leg = [.04, .93];
const visit = (i) => {
if (!s.flat && motion) return go(s.top + (s.size - H) * mix(...leg, i / 11));
show(i);
if (motion) s.draw(1, 1);
chart.scrollLeft = (i + .5) * pw / days.length - cw / 2;
};
ticks.forEach((t, i) => t.addEventListener("click", () => visit(i)));
back.addEventListener("click", () => visit(Math.max(0, shown - 1))); next.addEventListener("click", () => visit(Math.min(11, shown + 1)));
let from = null;
for (const el of [chart, $(".now", s.el)]) {
el.addEventListener("touchstart", (ev) => { from = [ev.touches[0].clientX, ev.touches[0].clientY]; }, { passive: true });
el.addEventListener("touchend", (ev) => { if (!from || s.flat) return; const x = ev.changedTouches[0].clientX - from[0], y = ev.changedTouches[0].clientY - from[1]; from = null; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) visit(clamp(shown - Math.sign(x), 0, 11)); }, { passive: true });
}
show(0);
return {
measure,
draw(p, e) {
if (s.flat) { p = mix(...leg, shown / 11); e = 1; }
hill.style.transform = `scaleY(${(.06 + .94 * ease(seg(e, .5, 1))).toFixed(4)})`;
const D = seg(p, ...leg) * 11, x = (60 + D * 120) / 1440, move = s.flat ? 0 : -clamp(x * pw - cw * .56, 0, Math.max(0, pw - cw));
row.style.setProperty("--pan-edge", (-move - side).toFixed(2) + "px");
grow.style.clipPath = `inset(-20px ${((1 - x) * 100).toFixed(3)}% -90px -100vw)`; grow.style.opacity = dot.style.opacity = drop.style.opacity = seg(e, .96, 1).toFixed(2);
const top = y(D) / 600 * ph; put(dot, x * pw, top); drop.style.transform = `translate3d(${(x * pw).toFixed(2)}px,${top.toFixed(2)}px,0) scaleY(${Math.max(0, ph * .9333 + 36 - top).toFixed(1)})`; put(pan, move, 0); put(row, move, 0);
put(peak, x * pw, top);
show(Math.round(D));
},
};
});
for (const card of $$(".crew")) {
const stamp = $(".stamp", card), clock = $(".clock", stamp);
const local = new Intl.DateTimeFormat("en-GB", { timeZone:"Asia/Colombo", hour:"2-digit", minute:"2-digit" });
const updateTime = () => {
clock.textContent = local.format(new Date());
stamp.setAttribute("aria-label", "Colombo local time " + clock.textContent);
};
updateTime();
setInterval(updateTime, 15000);
const group = $(".portraits", card), faces = $$(".portrait", group);
const [prev, next] = $$(".controls button", card), n = faces.length;
const name = $("h4", card), role = $("footer p", card);
let current = 0, start = null, swiped = false;
function select(index, direction = 0) {
current = (index + n) % n;
const active = faces[current];
const compact = card.clientWidth <= 600;
faces.forEach((face, i) => {
let offset = (i - current + n) % n;
if (offset > n / 2) offset -= n;
face.style.setProperty("--slot", offset);
face.toggleAttribute("data-near", Math.abs(offset) <= 1);
face.setAttribute("aria-pressed", face === active);
face.tabIndex = compact && face !== active ? -1 : 0;
});
group.style.setProperty("--sun-x", (4 + 92 * (current + .5) / n - 10.5) + "cqw");
if (name.textContent !== active.dataset.name) {
name.textContent = active.dataset.name;
role.textContent = active.dataset.role;
}
if (compact && direction && motion) {
for (const portrait of $$("[data-near]", group)) {
portrait.animate([{ translate: Math.sign(direction) * 100 + "% 0" }, { translate:"0 0" }],
{ duration:380, easing:"cubic-bezier(.18,.8,.2,1)" });
}
}
}
faces.forEach((face, i) => {
face.addEventListener("pointermove", (e) => {
if (e.pointerType === "mouse" && !e.buttons && card.clientWidth > 600 && i !== current) select(i);
});
face.addEventListener("click", (e) => {
if (!swiped || !e.detail) select(i, Number(face.style.getPropertyValue("--slot")));
});
face.addEventListener("focus", () => { if (card.clientWidth > 600) select(i); });
});
prev.addEventListener("click", () => select(current - 1, -1));
next.addEventListener("click", () => select(current + 1, 1));
group.addEventListener("keydown", (e) => {
if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
e.preventDefault();
const dir = e.key === "ArrowRight" ? 1 : -1;
select(current + dir, dir);
faces[current].focus({ preventScroll:true });
});
group.addEventListener("pointerdown", (e) => {
swiped = false;
start = e.isPrimary ? e : null;
if (start) e.target.setPointerCapture(e.pointerId);
});
group.addEventListener("pointercancel", () => { start = null; });
group.addEventListener("pointerup", (e) => {
if (!start || start.pointerId !== e.pointerId) return;
const dx = e.clientX - start.clientX, dy = e.clientY - start.clientY;
start = null;
swiped = Math.abs(dx) > 38 && Math.abs(dx) > 1.4 * Math.abs(dy);
if (swiped) select(current - Math.sign(dx), -Math.sign(dx));
});
select(0);
new ResizeObserver(() => select(current)).observe(card);
}
scene("voices", (s) => {
const box = $(".rv", s.el), quotes = $$("figure", box), pics = $$(".rv-pics img", box), tabs = $$(".rv-tabs button", box), [back, next] = $$(".step button", box), count = $(".step span", box);
let now = 0, from = null;
const show = (i) => {
now = (i + quotes.length) % quotes.length;
for (const set of [quotes, pics]) set.forEach((el, k) => el.toggleAttribute("data-on", k === now));
tabs.forEach((b, k) => b.setAttribute("aria-pressed", k === now)); count.textContent = `${now + 1} of ${quotes.length}`;
};
box.setAttribute("data-live", "");
tabs.forEach((b, i) => b.addEventListener("click", () => show(i)));
back.addEventListener("click", () => show(now - 1)); next.addEventListener("click", () => show(now + 1));
box.addEventListener("touchstart", (ev) => { from = [ev.touches[0].clientX, ev.touches[0].clientY]; }, { passive: true });
box.addEventListener("touchend", (ev) => { if (!from) return; const x = ev.changedTouches[0].clientX - from[0], y = ev.changedTouches[0].clientY - from[1]; from = null; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) show(now - Math.sign(x)); }, { passive: true });
const list = $(".guests", s.el), more = $(".guests-end button", s.el);
list.setAttribute("data-short", ""); more.hidden = false;
more.addEventListener("click", () => {
const first = $$("li", list).find((li) => !li.offsetHeight);
list.removeAttribute("data-short"); more.hidden = true;
if (first) { first.tabIndex = -1; first.focus({ preventScroll: true }); }
});
return {};
});
scene("shore", (s) => {
if (!motion) return {};
const aerial = $(".aerial", s.el); let tall = 1;
return { measure() { tall = aerial.parentElement.offsetHeight; }, draw(p, e, y) { put(aerial, 0, -clamp((y + H - s.top) / (tall + H)) * tall * .078); } };
});
scene("title", (s) => {
if (!motion) return {};
const img = $("img", s.el), on = $(".on", s.el);
return { draw(p, e, y) { const k = clamp(y / H, 0, 1.2); put(img, 0, k * H * .22); put(on, 0, k * H * .1); on.style.opacity = (1 - seg(k, .35, .8)).toFixed(3); } };
});
scene("days", (s) => {
const map = $(".map", s.el), pts = JSON.parse(map.dataset.points);
const done = $(".done", s.el), me = $(".me", s.el), items = $$(".list li", s.el), spots = $$(".spot", s.el);
if (!motion) return {};
const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
const total = len.at(-1) || 1, ends = items.map((_, k) => { let j = 0; pts.forEach((q, i) => { if (q[2] <= k) j = i; }); return len[j]; });
const here = items.map((_, k) => pts.filter((q) => q[2] <= k && q[3] >= 0).at(-1)?.[3]);
done.style.strokeDasharray = `${total} ${total}`;
let mids = [], cur = 0;
return {
measure() { mids = items.map((li) => { const r = li.getBoundingClientRect(); return r.top + scrollY + r.height * .4; }); },
each(y, k) {
const line = y + H * (W < 900 ? .66 : .55); let D = 0;
for (let i = 0; i < mids.length; i++) if (line > mids[i]) D = i + clamp((line - mids[i]) / ((mids[i + 1] ?? mids[i] + 1) - mids[i]));
D = clamp(D, 0, items.length - 1); cur += (D - cur) * k; if (Math.abs(D - cur) < .002) cur = D;
const i = Math.floor(cur), at = mix(ends[i], ends[Math.min(i + 1, ends.length - 1)], ease(cur - i));
let j = 1; while (j < len.length - 1 && len[j] < at) j++;
const t = len[j] === len[j - 1] ? 0 : (at - len[j - 1]) / (len[j] - len[j - 1]);
me.setAttribute("cx", mix(pts[j - 1][0], pts[j][0], clamp(t)).toFixed(1)); me.setAttribute("cy", mix(pts[j - 1][1], pts[j][1], clamp(t)).toFixed(1));
done.style.strokeDashoffset = (total - at).toFixed(1);
items.forEach((li, n) => li.classList.toggle("on", n === Math.round(cur)));
spots.forEach((g, n) => { g.classList.toggle("on", +g.dataset.k <= Math.round(cur)); g.classList.toggle("now", n === here[Math.round(cur)]); });
return cur !== D;
},
};
});
const drifts = motion ? $$("[data-drift]").map((el) => ({ el, img: $("img", el), k: +el.dataset.drift })) : [];
const slides = motion ? $$("[data-slide]").map((el) => ({ el, box: el.parentElement, k: +el.dataset.slide })) : [];
if (motion) {
$$("[data-rise]").forEach((h) => { h.innerHTML = `<span>${h.innerHTML}</span>`; });
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
$$("[data-steps]").forEach((l) => [...l.children].forEach((c, i) => c.style.setProperty("--i", i)));
$$("[data-rise], [data-steps]").forEach((h) => io.observe(h));
}
const reels = motion ? $$("[data-reel]").map((el) => ({ el, back: el.dataset.reel < 0 })) : [];
for (const r of reels) {
const stop = () => { r.held = true; };
r.el.addEventListener("touchmove", stop, { passive: true }); r.el.addEventListener("keydown", (ev) => ev.key.startsWith("Arrow") && stop());
r.el.addEventListener("wheel", (ev) => { if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY) || ev.shiftKey) stop(); }, { passive: true });
let x = null, from = 0;
r.el.addEventListener("pointerdown", (ev) => { if (ev.pointerType !== "mouse" || ev.button) return; stop(); x = ev.clientX; from = r.el.scrollLeft; r.el.setPointerCapture(ev.pointerId); });
r.el.addEventListener("pointermove", (ev) => { if (x !== null) r.el.scrollLeft = from - (ev.clientX - x); });
for (const n of ["pointerup", "pointercancel"]) r.el.addEventListener(n, () => { x = null; });
r.el.addEventListener("dragstart", (ev) => ev.preventDefault());
}
const bar = $(".bar"), nav = $("nav", bar), items = $$("[data-at]", nav), up = $(".up"), form = $(".ask"), path = document.body.dataset.path;
let here = null, bands = [], shownTrack = "", lastY = 0, rising = false, formTop = 1e9, formSize = 0, pageEnd = 1;
let chosen = null, letGo;
const tell = () => items.forEach((i) => (i.dataset.at === (chosen || here) ? i.setAttribute("aria-current", "true") : i.removeAttribute("aria-current")));
const free = () => { clearTimeout(letGo); if (chosen) { chosen = null; tell(); } };
const head = (at) => { chosen = at; tell(); clearTimeout(letGo); letGo = setTimeout(free, 2500); };
items.forEach((i) => i.tagName === "A" && i.addEventListener("click", (ev) => { if (!(ev.ctrlKey || ev.metaKey || ev.shiftKey)) head(i.dataset.at); }));
if (location.hash.length > 1) { const at = document.getElementById(location.hash.slice(1))?.dataset.at; if (at) head(at); }
addEventListener("scrollend", () => { if (chosen) { clearTimeout(letGo); letGo = setTimeout(free, 200); } });
addEventListener("pageshow", (ev) => { if (ev.persisted) free(); });
function chrome(y) {
bar.toggleAttribute("data-slim", y > 60);
const b = bands.find((b) => y + H * .5 >= b.top && y + H * .5 < b.end), at = path === "home" ? (b ? b.el.dataset.at || "" : here ?? "home") : path === "tour" ? "tours" : path === "about" ? "team" : "";
if (at !== here) { here = at; tell(); }
const track = b?.ink || "dark";
if (track !== shownTrack) { shownTrack = track; root.style.setProperty("--track", track === "light" ? "var(--blue)" : "var(--white)"); root.style.setProperty("--thumb", track === "light" ? "rgb(var(--w) / .5)" : "rgb(var(--b) / .4)"); }
const max = pageEnd;
if (Math.abs(y - lastY) > 5) { rising = y < lastY; lastY = y; }
up.toggleAttribute("data-on", y > H * .9 && (W >= 1000 || ((rising || y > max - 60) && !(y + H > formTop + 80 && y < formTop + formSize))));
}
up.addEventListener("click", () => { go(0); $(".mark").focus({ preventScroll: true }); });
const tab = $("button[data-at=tours]", nav), drop = $(".drop"); let wait, openY = 0, openAt = 0, spent = false, due = false;
const isOpen = () => bar.hasAttribute("data-open");
const open = (on) => {
clearTimeout(wait); due = false; if (on === isOpen()) return;
if (on) { openY = scrollY; openAt = performance.now(); }
bar.toggleAttribute("data-open", on); tab.setAttribute("aria-expanded", on);
};
const soon = (on, ms) => { clearTimeout(wait); due = on; wait = setTimeout(() => open(on), ms); };
const mouse = (fn) => (ev) => { if (ev.pointerType === "mouse") fn(ev); };
tab.addEventListener("pointermove", mouse(() => { if (isOpen()) { clearTimeout(wait); } else if (!spent && !due) soon(true, 90); }));
tab.addEventListener("pointerleave", mouse(() => { spent = false; if (isOpen()) soon(false, 180); else { clearTimeout(wait); due = false; } }));
drop.addEventListener("pointerenter", mouse(() => { if (isOpen()) clearTimeout(wait); }));
drop.addEventListener("pointerleave", mouse(() => isOpen() && soon(false, 180)));
tab.addEventListener("click", (ev) => {
const keys = ev.detail === 0;
if (isOpen() && (keys || performance.now() - openAt > 450)) { open(false); spent = !keys; return; }
open(true); if (keys) $("a", drop).focus();
});
tab.addEventListener("keydown", (ev) => { if (ev.key === "ArrowDown") { ev.preventDefault(); open(true); $("a", drop).focus(); } });
drop.addEventListener("focusout", (ev) => { if (ev.relatedTarget && !drop.contains(ev.relatedTarget) && ev.relatedTarget !== tab) open(false); });
drop.addEventListener("click", (ev) => { if (ev.target.closest("a")) open(false); });
addEventListener("keydown", (ev) => { if (ev.key === "Escape" && isOpen()) { const back = drop.contains(document.activeElement); open(false); spent = tab.matches(":hover"); if (back) tab.focus(); } });
addEventListener("pointerdown", (ev) => { if (isOpen() && !bar.contains(ev.target)) open(false); });
addEventListener("blur", () => open(false));
addEventListener("scroll", () => {
if (due) { clearTimeout(wait); due = false; }
if (!isOpen() || Math.abs(scrollY - openY) < 8) return;
if (drop.contains(document.activeElement)) tab.focus({ preventScroll: true });
spent = tab.matches(":hover"); open(false);
}, { passive: true });
function speak(zh) { root.toggleAttribute("data-zh", zh); $$("[data-tongue]").forEach((el) => el.setAttribute("aria-pressed", (el.dataset.tongue === "zh") === zh)); }
$$("[data-tongue]").forEach((el) => el.addEventListener("click", () => speak(el.dataset.tongue === "zh")));
if (/^zh/i.test(navigator.language)) speak(true);
const ruler = document.body.appendChild(Object.assign(document.createElement("i"), { ariaHidden: "true" })); ruler.style.cssText = "position:fixed;top:0;width:0;visibility:hidden;height:calc(100lvh - 100svh)";
let lastTime = 0, awake = false;
function measure() {
W = root.clientWidth; const st = $(".coast .stage"); H = motion && st ? Math.max(innerHeight, st.offsetHeight) : innerHeight; spare = ruler.offsetHeight;
for (const s of scenes) { s.flat = !!s.stage && getComputedStyle(s.stage).position !== "sticky"; s.measure?.(); }
for (const s of scenes) { const r = s.el.getBoundingClientRect(); s.top = r.top + scrollY; s.size = r.height; s.at = null; }
for (const d of drifts) { const r = d.el.getBoundingClientRect(); d.top = r.top + scrollY; d.h = r.height; }
for (const d of reels) { const r = d.el.getBoundingClientRect(); d.top = r.top + scrollY; d.h = r.height; d.far = Math.min(d.el.scrollWidth - d.el.clientWidth, W * .8); }
for (const d of slides) { d.off = W < 1000; if (d.off) d.el.style.transform = ""; const r = d.box.getBoundingClientRect(); d.top = r.top + scrollY; d.h = r.height; }
bands = $$("[data-ink]").map((el) => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY, end: r.bottom + scrollY, ink: el.dataset.ink, el }; });
if (form) { const r = form.getBoundingClientRect(); formTop = r.top + scrollY; formSize = r.height; }
pageEnd = Math.max(1, root.scrollHeight - innerHeight);
wake();
}
function tick(now) {
const dt = lastTime ? Math.min(64, now - lastTime) : 1000, y = Math.max(0, scrollY), k = 1 - Math.exp(-dt / 95); lastTime = now; let busy = false;
for (const s of scenes) {
const p = (y - s.top) / Math.max(1, s.size - H), e = clamp((y + H - s.top) / H), close = y + H * 1.1 > s.top && y < s.top + s.size + H * .1;
if (s.near && y + H * 3 > s.top && y < s.top + s.size + H) { s.near(); s.near = null; }
const P = clamp(p, -.4, 1.4);
if (!close || s.at === null && !s.live) { s.p = P; s.e = e; } else { s.p = Math.abs(P - s.p) < .0002 ? P : mix(s.p, P, k); s.e = Math.abs(e - s.e) < .0005 ? e : mix(s.e, e, k); }
s.live = close;
const key = s.p + "/" + s.e;
if (key !== s.at) { s.at = key; if (motion) s.draw(clamp(s.p), s.e, y); busy = busy || close; }
if (close && s.each?.(y, k, now, dt)) busy = true;
}
for (const d of drifts) if (y + H > d.top && y < d.top + d.h) { const c = clamp((d.top + d.h / 2 - y - H / 2) / H, -1, 1); d.now = d.now === undefined ? c : mix(d.now, c, k); if (Math.abs(d.now - c) > .0004) busy = true; put(d.img, 0, d.now * d.k * -.48 * d.h); }
for (const d of reels) if (!d.held && y + H > d.top && y < d.top + d.h) {
const c = clamp((y + H - d.top) / (H + d.h)); d.now = d.now === undefined ? c : mix(d.now, c, k); if (Math.abs(d.now - c) > .0004) busy = true;
d.el.scrollLeft = (d.back ? 1 - d.now : d.now) * d.far;
}
for (const d of slides) if (!d.off && y + H * 1.3 > d.top && y < d.top + d.h + H * .3) { const c = clamp((d.top + d.h / 2 - y - H / 2) / H, -1, 1); d.now = d.now === undefined ? c : mix(d.now, c, k); if (Math.abs(d.now - c) > .0004) busy = true; put(d.el, 0, d.now * d.k * Math.min(H, 900)); }
chrome(y);
if (busy) requestAnimationFrame(tick); else { awake = false; lastTime = 0; }
}
function wake() { if (!awake) { awake = true; requestAnimationFrame(tick); } }
addEventListener("scroll", wake, { passive: true });
let timer; const later = () => { clearTimeout(timer); timer = setTimeout(measure, 80); };
new ResizeObserver(later).observe(document.body); addEventListener("resize", later); addEventListener("load", measure);
const launch = $(".launch"), loaded = new Promise((done) => { if (document.readyState === "complete") done(); else addEventListener("load", done, { once: true }); });
const arrived = new Promise((done) => {
if (!launch || !root.classList.contains("loading")) { launch?.remove(); return done(); }
const LEAST = 2250, MOST = 3400, hero = $(".first img"), box = $("div", launch), wave = $("em", launch), began = performance.now(), first = $(".l-bead", launch).getAnimations()[0]; let set = 0;
let font = 0, films = null, shown = 0, last = began, hurry = false;
document.fonts.ready.then(() => { font = 1; });
const soon = () => { hurry = true; }, calls = ["wheel", "touchmove", "pointerdown", "keydown"]; calls.forEach((n) => addEventListener(n, soon, { passive: true }));
const part = (v) => (v.error || v.readyState > 3 ? 1 : v.duration && v.buffered.length ? Math.min(.95, v.buffered.end(0) / v.duration) : 0);
const finish = () => { root.classList.remove("loading", "landing"); launch.remove(); done(); };
function land() {
if (hurry) launch.classList.add("now");
calls.forEach((n) => removeEventListener(n, soon)); try { sessionStorage.setItem("arrived", "1"); } catch {}
if (!root.classList.contains("loading")) return finish();
const a = box.getBoundingClientRect(), b = $(".mark img").getBoundingClientRect(), [green, white] = $$("i", launch);
root.classList.add("landing");
const away = [{ transform: "none" }, { transform: "translateY(calc(-100% - 44px))" }], easing = "cubic-bezier(.7, 0, .2, 1)";
box.animate([{ transform: "none" }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width})` }], { duration: 700, easing, fill: "forwards" });
white.animate(away, { duration: 850, delay: 160, easing, fill: "both" });
green.animate(away, { duration: 850, delay: 270, easing, fill: "both" }).finished.then(finish, finish);
}
requestAnimationFrame(function fill(now) {
set ||= first?.startTime ?? now; const t = now - began, seen = hero.complete, dt = Math.min(64, now - last); last = now;
if (!films && (seen || t > 700)) films = prepareFilms();
const real = .35 * seen + .1 * font + .55 * (films ? films.reduce((n, v) => n + part(v), 0) / (films.length || 1) || +!films.length : 0);
const over = hurry || (now - set > LEAST && real > .995) || (t > MOST && seen && now - set > LEAST) || t > 6000;
shown = mix(shown, over ? 1.02 : Math.max(Math.min(real, t / LEAST), .8 * t / (t + 1200)), 1 - Math.exp(-dt / (over ? 70 : 180)));
wave.style.setProperty("--p", `${Math.min(100, shown * 100).toFixed(1)}%`);
if ((over && shown > .995) || !root.classList.contains("loading")) land(); else requestAnimationFrame(fill);
});
});
Promise.all([arrived, loaded]).then(() => {
if (navigator.connection?.saveData) return;
prepareFilms();
const queue = $$("main img[loading=lazy], .drop img[loading=lazy]");
const next = () => {
const i = queue.shift(); if (!i) return; if (i.complete && i.naturalWidth) return next();
i.addEventListener("load", next, { once: true }); i.addEventListener("error", next, { once: true }); i.fetchPriority = "low"; i.loading = "eager";
};
setTimeout(() => { next(); next(); next(); }, 500);
});
function again(i) { const n = +(i.dataset.tries || 0); if (n > 1) return; i.dataset.tries = n + 1; setTimeout(() => { const set = i.srcset, src = i.src; i.srcset = ""; i.src = ""; if (set) i.srcset = set; i.src = src; }, 900 * (n + 1)); }
document.addEventListener("error", (ev) => { if (ev.target instanceof HTMLImageElement && ev.target.getAttribute("src")) again(ev.target); }, true);
$$("img").forEach((i) => { if (i.complete && i.currentSrc && !i.naturalWidth) again(i); });
function go(to) {
const jump = () => scrollTo({ top: to, behavior: "instant" });
if (motion && document.startViewTransition && Math.abs(to - scrollY) > H * 1.5) document.startViewTransition(jump).ready.catch(() => {}); else scrollTo({ top: to, behavior: motion ? "smooth" : "instant" });
}
document.addEventListener("click", (ev) => {
const a = ev.target.closest("a[href*='#']"); if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
const u = new URL(a.href), t = u.pathname === location.pathname && u.hash.length > 1 && document.getElementById(u.hash.slice(1)); if (!t) return;
ev.preventDefault(); const shut = shutMenu(); history.pushState(null, "", u.hash);
go(t.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(t).scrollMarginTop) || 0)); t.tabIndex = -1; shut.then(() => t.focus({ preventScroll: true }));
});
const flyer = $(".flyer");
if (flyer) {
new MutationObserver(() => root.toggleAttribute("data-poster", flyer.open)).observe(flyer, { attributeFilter: ["open"] });
const show = () => { if (!flyer.open) flyer.showModal(); try { sessionStorage.setItem("offer-seen", "1"); } catch {} };
const hide = () => {
if (!flyer.open || flyer.hasAttribute("data-closing")) return; if (!motion) return flyer.close();
flyer.setAttribute("data-closing", ""); setTimeout(() => { flyer.close(); flyer.removeAttribute("data-closing"); }, 260);
};
flyer.addEventListener("cancel", (ev) => { ev.preventDefault(); hide(); });
flyer.addEventListener("click", (ev) => { if (ev.target === flyer) hide(); });
$(".flyer-x", flyer).addEventListener("click", hide);
$$(".btn", flyer).forEach((a) => a.addEventListener("click", () => flyer.close())); // before the page moves to the planner
$(".promo .see").addEventListener("click", show);
const seen = () => { try { return sessionStorage.getItem("offer-seen") === "1"; } catch { return false; } };
const later = () => {
if (flyer.open || seen()) return;
const at = document.activeElement, r = $(".promo").getBoundingClientRect();
if (document.hidden || $("dialog[open], .figures[open], [aria-expanded=true]") || at?.closest?.("form, .bar") || (r.top < H && r.bottom > 0) || form.getBoundingClientRect().top < H) return setTimeout(later, 4000);
show();
};
if (location.hash.length < 2) arrived.then(() => setTimeout(later, 5000));
}
const menu = $(".menu");
$(".burger").addEventListener("click", () => menu.showModal());
$(".close", menu).addEventListener("click", () => shutMenu());
menu.addEventListener("cancel", (ev) => { if (motion) { ev.preventDefault(); shutMenu(); } }); // the Escape key, or Back on a phone
menu.addEventListener("close", () => { menu.removeAttribute("data-closing"); menu.style.removeProperty("--m"); });
let shutting = null;
function shutMenu() {
if (!menu.open) return Promise.resolve();
if (!motion) { menu.close(); return Promise.resolve(); }
return shutting ||= new Promise((done) => {
const end = () => { clearTimeout(late); menu.removeEventListener("animationend", over); shutting = null; menu.close(); done(); };
const over = (ev) => { if (ev.target === menu && ev.animationName === "ebb") end(); }, late = setTimeout(end, 1000);
menu.style.setProperty("--m", getComputedStyle(menu).getPropertyValue("--m")); menu.addEventListener("animationend", over); menu.setAttribute("data-closing", "");
});
}
const closers = [];
form && $$("select", form).forEach((sel) => {
const make = (tag, cls, more = {}) => { const el = document.createElement(tag); el.className = cls; for (const k in more) el.setAttribute(k, more[k]); return el; };
const opts = [...sel.options].slice(1), id = `pick-${sel.name}`; // the first one is only the prompt
const face = make("button", "face", { type: "button", role: "combobox", "aria-haspopup": "listbox", "aria-expanded": "false", "aria-controls": id });
const list = make("div", `picks by-${sel.name}`, { id, role: "listbox", "aria-label": sel.getAttribute("aria-label") });
let into = list, active = -1, typed = "", typedAt = 0;
const rows = opts.map((o, i) => {
if (o.dataset.tour && into === list) {
into = make("div", "ours", { role: "group", "aria-label": "Or one of our tours" });
const head = make("p", "or", { "aria-hidden": "true" }); head.textContent = "Or one of our tours"; into.append(head); list.append(into);
}
const row = make("div", "opt", { role: "option", id: `${id}-${i}` }), b = document.createElement("b");
b.textContent = o.dataset.label || o.text;
row.insertAdjacentHTML("afterbegin", '<svg viewBox="0 0 60 100" aria-hidden="true"><use href="#isle"/></svg>'); row.append(b);
if (o.dataset.note) { const s = document.createElement("small"); s.textContent = o.dataset.note; row.append(s); }
row.addEventListener("pointermove", (ev) => { if (ev.pointerType === "mouse" && isOpen()) { list.removeAttribute("data-keys"); mark(i, false); } });
row.addEventListener("click", () => { if (!isOpen()) return; choose(i); close(); });
into.append(row); return row;
});
const isOpen = () => list.hasAttribute("data-open"), chosen = () => sel.selectedIndex - 1; // -1 until something is chosen
const sync = () => {
face.textContent = sel.options[Math.max(0, sel.selectedIndex)].text; face.toggleAttribute("data-empty", chosen() < 0);
face.setAttribute("aria-label", `${sel.getAttribute("aria-label")}: ${face.textContent}`);
rows.forEach((r, i) => r.setAttribute("aria-selected", i === chosen()));
};
const mark = (i, show = true) => {
active = clamp(i, 0, rows.length - 1);
rows.forEach((r, k) => r.toggleAttribute("data-active", k === active));
face.setAttribute("aria-activedescendant", rows[active].id);
if (show) { // scroll inside the list only, never the page
const r = rows[active].getBoundingClientRect(), l = list.getBoundingClientRect();
if (r.top < l.top + 10) list.scrollTop -= l.top + 10 - r.top; else if (r.bottom > l.bottom - 10) list.scrollTop += r.bottom - l.bottom + 10;
}
};
const choose = (i) => { if (i < 0 || i === chosen()) return; sel.selectedIndex = i + 1; sel.dispatchEvent(new Event("change", { bubbles: true })); };
const place = () => {
const f = form.getBoundingClientRect(), b = face.getBoundingClientRect(), gap = 10, edge = W < 700 ? 14 : 20;
const top = Math.max(0, bar.getBoundingClientRect().bottom) + gap, below = innerHeight - b.bottom - gap * 2, above = b.top - gap - top;
list.style.maxHeight = "none";
const need = list.scrollHeight + 4, over = need > below && above > below;
list.toggleAttribute("data-over", over);
list.style.maxHeight = Math.max(180, Math.min(need, over ? above : below)) + "px";
list.style.left = clamp(b.left - f.left - 14, edge, Math.max(edge, f.width - list.offsetWidth - edge)) + "px";
list.style.top = (over ? b.top - f.top - gap - list.offsetHeight : b.bottom - f.top + gap) + "px";
};
const open = () => { closers.forEach((c) => c()); place(); list.setAttribute("data-open", ""); face.setAttribute("aria-expanded", "true");
if (chosen() < 0) { active = -1; rows.forEach((r) => r.removeAttribute("data-active")); list.scrollTop = 0; } else mark(chosen());
};
const close = () => { list.removeAttribute("data-open"); list.removeAttribute("data-keys"); face.setAttribute("aria-expanded", "false"); face.removeAttribute("aria-activedescendant"); };
closers.push(close);
list.addEventListener("pointerdown", (ev) => { if (ev.pointerType === "mouse") ev.preventDefault(); });
face.addEventListener("click", () => isOpen() ? close() : open());
face.addEventListener("blur", (ev) => { if (!list.contains(ev.relatedTarget)) setTimeout(() => document.activeElement !== face && close(), 150); });
face.addEventListener("keydown", (ev) => {
list.setAttribute("data-keys", ""); // the keyboard's place in the list gets a clear outline
const k = ev.key, cols = getComputedStyle(list).gridTemplateColumns.split(" ").length;
if (k === "Tab") { if (isOpen()) { choose(active); close(); } return; }
if (k === "Escape") { if (isOpen()) { ev.preventDefault(); close(); } return; }
if (k.length === 1 && k !== " " && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
ev.preventDefault(); if (!isOpen()) open();
typed = ev.timeStamp - typedAt > 700 ? k.toLowerCase() : typed + k.toLowerCase(); typedAt = ev.timeStamp;
const from = Math.max(0, typed.length === 1 ? active + 1 : active), hit = opts.map((_, i) => (from + i) % opts.length).find((i) => $("b", rows[i]).textContent.toLowerCase().replace(/^(any|the|a) /, (m) => typed.startsWith(m[0]) && m[0] === typed[0] ? m : "").startsWith(typed));
if (hit !== undefined) mark(hit); return;
}
if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End", "Enter", " "].includes(k)) return;
if (cols === 1 && (k === "ArrowLeft" || k === "ArrowRight")) return;
ev.preventDefault();
if (!isOpen()) return open();
if (k === "Enter" || k === " ") { choose(active); return close(); }
if (k === "Home") mark(0); else if (k === "End") mark(rows.length - 1);
else if (k === "ArrowLeft") mark(active - 1); else if (k === "ArrowRight") mark(active + 1);
else if (k === "ArrowDown") mark(active < 1 ? active + 1 : active + cols < rows.length ? active + cols : active);
else mark(active - cols < 1 ? 0 : active - cols);
});
sel.addEventListener("change", sync); addEventListener("pageshow", sync);
addEventListener("resize", () => isOpen() && place());
const deal = opts.findIndex((o) => o.dataset.tour === "offer");
if (deal > -1) $$(".promo .btn, .flyer .btn").forEach((a) => a.addEventListener("click", () => choose(deal)));
if (sel.name === "month") {
const key = "tripSriLanka.month";
let manual = false;
const remember = () => {
try { sessionStorage.setItem(key, JSON.stringify({ month: sel.value, manual })); } catch {}
};
const restore = () => {
try {
const saved = JSON.parse(sessionStorage.getItem(key));
if (saved && opts.some(o => o.value === saved.month)) {
manual = saved.manual;
sel.value = saved.month;
sync();
}
} catch {}
};
restore();
addEventListener("pageshow", restore);
sel.addEventListener("change", () => { manual = true; remember(); });
document.addEventListener("travelmonth", ({ detail }) => {
if (manual || sel.value === detail) return;
sel.value = detail;
sync();
remember();
});
}
const tour = opts.findIndex((o) => o.value === form.dataset.from);
if (form.dataset.from && (tour > -1 || sel.name === "length")) {
if (!sel.value) choose(tour > -1 ? tour : 0);
if (tour > -1) $(".title .btn")?.addEventListener("click", () => choose(tour));
}
sel.hidden = true; sel.after(face); form.append(list); sync();
});
document.addEventListener("pointerdown", (ev) => { if (!ev.target.closest(".face, .picks")) closers.forEach((c) => c()); });
form?.addEventListener("submit", (ev) => {
ev.preventDefault();
const [month, length, see, name] = ["month", "length", "see", "name"].map((n) => form.elements.namedItem(n).value.trim()), { from } = form.dataset;
const wish = `I would like to travel ${month ? `in ${month}` : "to Sri Lanka"}${length ? ` for ${length}` : ""}${see ? `, and I would love to see ${see}` : ""}.${!see && from ? ` I was looking at ${from}.` : ""}`;
const text = `Hello Trip Sri Lanka,\n\n${wish}${name ? `\n\n${name}` : ""}`;
if (ev.submitter?.value === "email") location.href = `mailto:${form.dataset.mail}?subject=${encodeURIComponent("A trip to Sri Lanka")}&body=${encodeURIComponent(text)}`;
else window.open(`${form.dataset.wa}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
});
measure();
if (location.hash.length > 1) { const t = document.getElementById(location.hash.slice(1)); if (t) addEventListener("load", () => requestAnimationFrame(() => t.scrollIntoView())); }