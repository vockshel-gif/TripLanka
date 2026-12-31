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
const reel = $(".herofilm", s.el), clips = $$("video", reel), shade = $(".shade", s.el), turns = $$(".turn", s.el), films = turns.map((t) => $("video", t)), veil = $(".veil", s.el);
const hello = $(".hello", s.el), say = $(".say", s.el), [hills, sea] = say.children, after = $(".after", s.el);
if (!motion) { s.stage.after(say); return {}; }
const MELT = 1.2, asked = new Set(), shown = new Set(), warm = new Set(), saving = navigator.connection?.saveData; let here = false, lead = true, now = 0, old = null, late, go = false;
const load = (v) => {
if (asked.has(v)) return; asked.add(v); const from = v.dataset.film + (W < 700 ? "-s" : ""); if (films.includes(v)) v.poster = from + ".webp";
if (saving) return; v.preload = "auto"; v.src = from + ".mp4";
if (clips.indexOf(v) > 0) { warm.add(v); v.play().catch(() => {}).then(() => { warm.delete(v); if (clips[now] !== v) { v.pause(); v.currentTime = 0; } }); }
};
const roll = () => {
if (saving) return;
const on = (v, yes) => (yes && here && (go || v !== clips[0]) ? v.paused && !v.ended && v.play().catch(() => {}) : warm.has(v) || v.pause());
clips.forEach((v, i) => on(v, lead && (i === now || v === old))); films.forEach((v) => on(v, shown.has(v))); pass();
};
const pass = () => {
const v = clips[now], n = (now + 1) % clips.length, next = clips[n];
if (!lead || old || n === now || !(v.ended || v.duration - v.currentTime < MELT)) return;
if (next.readyState < 3) { load(next); if (here && next.paused) next.play().catch(() => {}); return; }
old = v; now = n; clips.forEach((c) => { c.style.zIndex = c === next ? 2 : c === old ? 1 : 0; }); next.toggleAttribute("data-on", true); roll();
clearTimeout(late); late = setTimeout(() => { const v = old; old = null; v.pause(); v.toggleAttribute("data-on", false); v.currentTime = 0; load(clips[(now + 1) % clips.length]); }, MELT * 1000 + 100);
};
clips.forEach((v) => ["timeupdate", "ended", "canplay"].forEach((n) => v.addEventListener(n, pass)));
prepareFilms = () => {
const queue = [...clips.slice(0, 2), films[0]];
const next = () => {
const v = queue.shift(); if (!v) return; load(v); roll();
const calls = ["progress", "canplaythrough", "suspend", "timeupdate"];
const check = (ev) => {
const all = v.buffered.length && v.buffered.end(v.buffered.length - 1) > v.duration - .3;
if (!all && !(ev?.type === "suspend" && v.readyState > 3)) return;
calls.forEach((n) => v.removeEventListener(n, check)); next();
};
calls.forEach((n) => v.addEventListener(n, check)); check();
};
if (saving) { load(clips[0]); return []; }
const start = () => { if (!go) { go = true; roll(); } }; ["canplaythrough", "suspend"].forEach((n) => clips[0].addEventListener(n, start, { once: true })); setTimeout(start, 9000);
next(); return [clips[0]];
};
new IntersectionObserver((seen) => { here = seen.at(-1).isIntersecting; roll(); }).observe(s.stage);
return {
draw(p) {
const melt = [ease(seg(p, .12, .36)), ease(seg(p, .56, .78))], first = melt[0] < 1; let change = first !== lead; lead = first;
fade(shade, 1 - seg(p, .06, .24)); fade(hello, 1 - seg(p, .04, .19)); put(hello, 0, -ease(seg(p, 0, .24)) * H * .14); put(reel, 0, 0, 1 + .07 * ease(seg(p, 0, .4)));
turns.forEach((t, i) => {
const on = melt[i] > 0 && !(i === 0 && melt[1] === 1), v = films[i]; fade(t, melt[i]); put(v, 0, 0, 1.1 - .1 * seg(p, [.12, .56][i], [.8, 1][i]));
if (on !== shown.has(v)) { if (on) { shown.add(v); load(v); if (films[i + 1]) load(films[i + 1]); } else shown.delete(v); change = true; }
});
if (change) roll();
veil.style.opacity = seg(p, .14, .3).toFixed(3);
const show = (el, a, z, a2 = 2, z2 = 3) => { const o = seg(p, a, z), gone = seg(p, a2, z2); fade(el, o * (1 - gone)); put(el, 0, (1 - ease(o)) * 40 - ease(gone) * 50); };
show(hills, .24, .35, .56, .65); show(sea, .67, .78);
const a = seg(p, .75, .85); after.style.opacity = a.toFixed(3); put(after, 0, (1 - ease(a)) * 24);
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
scene("voices", (s) => {
const box = $(".rv", s.el), quotes = $$(".rv-quotes figure", box), [back, next] = $$(".step button", box), count = $(".step span", box);
let now = 0, from = null;
const show = (i) => {
now = (i + quotes.length) % quotes.length;
quotes.forEach((el, k) => el.toggleAttribute("data-on", k === now)); count.textContent = `${now + 1} of ${quotes.length}`;
};
box.setAttribute("data-live", "");
back.addEventListener("click", () => show(now - 1)); next.addEventListener("click", () => show(now + 1));
box.addEventListener("touchstart", (ev) => { from = [ev.touches[0].clientX, ev.touches[0].clientY]; }, { passive: true });
box.addEventListener("touchend", (ev) => { if (!from) return; const x = ev.changedTouches[0].clientX - from[0], y = ev.changedTouches[0].clientY - from[1]; from = null; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) show(now - Math.sign(x)); }, { passive: true });
const list = $(".guests", s.el), more = $(".guests-end button", s.el);
list.setAttribute("data-short", ""); more.hidden = false;
more.addEventListener("click", () => {
list.removeAttribute("data-short"); more.hidden = true;
const first = $("li", list), r = list.getBoundingClientRect(); first.tabIndex = -1; first.focus({ preventScroll: true });
if (r.top < 90) go(r.top + scrollY - 100);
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
if (document.hidden || $("dialog[open], [aria-expanded=true]") || at?.closest?.("form, .bar") || (r.top < H && r.bottom > 0) || form.getBoundingClientRect().top < H) return setTimeout(later, 4000);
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
const restore = () => { try { const m = JSON.parse(sessionStorage.getItem(key))?.month; if (m && opts.some((o) => o.value === m)) { sel.value = m; sync(); } } catch {} };
restore(); addEventListener("pageshow", restore);
sel.addEventListener("change", () => { try { sessionStorage.setItem(key, JSON.stringify({ month: sel.value })); } catch {} });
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