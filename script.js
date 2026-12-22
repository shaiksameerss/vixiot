"use strict";
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt() + ";");
const byId = id => PRODUCTS.find(p => p.id === id);
const rupees = n => "₹" + n.toLocaleString("en-IN");
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
};
function toast(t) { $("#toast").textContent = t; clearTimeout(toast.t); toast.t = setTimeout(() => $("#toast").textContent = "", 2600); }

/* ---------- product drawings, used until a photo is set in products.js ---------- */
function drawing(p) {
  const n = p.channels, w = n === 1 ? 96 : 160, h = n === 4 ? 150 : 110, x = 160 - w / 2, y = 128 - h / 2;
  const cols = n === 1 ? 1 : 2, rows = n === 4 ? 2 : 1;
  let keys = "";
  if (p.type === "fan") keys = `<circle cx="160" cy="128" r="38" fill="#0b3f9c"/><path d="M160 128V98" stroke="#fff" stroke-width="6" stroke-linecap="round"/>` + [-60, -30, 0, 30, 60].map(a => `<circle cx="${160 + 48 * Math.sin(a * Math.PI / 180)}" cy="${128 - 48 * Math.cos(a * Math.PI / 180)}" r="3" fill="#d9431c"/>`).join("");
  else for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const kw = (w - 12) / cols, kh = (h - 12) / rows, kx = x + 6 + c * kw, ky = y + 6 + r * kh;
    keys += `<rect x="${kx + 3}" y="${ky + 3}" width="${kw - 6}" height="${kh - 6}" rx="6" fill="#0b3f9c"/><circle cx="${kx + kw / 2}" cy="${ky + kh / 2}" r="8" fill="none" stroke="#fff" stroke-width="3"/><circle cx="${kx + kw / 2}" cy="${ky + kh - 12}" r="2.5" fill="#ff8a66"/>`;
  }
  const X = p.type === "fan" ? 92 : x, Y = p.type === "fan" ? 64 : y, W = p.type === "fan" ? 136 : w, H = p.type === "fan" ? 128 : h;
  return `<svg viewBox="0 0 320 256" aria-hidden="true"><rect width="320" height="256" fill="#dfe9ff"/><path d="M${X + 12} ${Y + H}h${W - 4}l46 46H${X + 66}z" fill="#c3d4f7"/><rect x="${X + 5}" y="${Y + 6}" width="${W}" height="${H}" rx="14" fill="#9fb8ea"/><rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="14" fill="#fff"/>${keys}</svg>`;
}
const pic = p => p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" data-pic="${p.id}">` : drawing(p);
document.addEventListener("error", e => { const id = e.target.dataset?.pic; if (id) e.target.outerHTML = drawing(byId(id)); }, true);
const priceText = p => p.price == null ? "Price on request" : rupees(p.price);

/* ---------- catalogue ---------- */
let filter = "all";
function drawList() {
  const q = $("#q").value.trim().toLowerCase();
  const L = PRODUCTS.filter(p => (filter === "all" || p.type === filter) && q.split(/\s+/).every(w => (p.name + " " + p.short + " " + p.use + " " + p.type).toLowerCase().includes(w)));
  $("#list").innerHTML = L.map(p => `<article class="prod"><button class="pic" data-view="${p.id}" aria-label="Details for ${esc(p.name)}">${pic(p)}</button><div class="t"><h3>${esc(p.name)}</h3><p>${esc(p.short)}</p><span class="price">${priceText(p)}</span><div class="acts"><button class="btn" data-add="${p.id}" ${p.stock ? "" : "disabled"}>${p.stock ? "Add to cart" : "Out of stock"}</button><button class="btn line" data-view="${p.id}">Details</button></div></div></article>`).join("");
  $("#none").hidden = L.length > 0;
}
function view(id) {
  const p = byId(id);
  $("#itemBody").innerHTML = `<div class="pic">${pic(p)}</div><div><h2>${esc(p.name)}</h2><p>${esc(p.short)}</p><dl><dt>${p.type === "fan" ? "Controls" : "Channels"}</dt><dd>${p.type === "fan" ? "1 fan, speed" : p.channels}</dd><dt>Connects by</dt><dd>Wi-Fi</dd><dt>Voice</dt><dd>Alexa, Google Assistant</dd><dt>Good for</dt><dd>${esc(p.use)}</dd><dt>Price</dt><dd>${priceText(p)}</dd></dl><div class="acts"><button class="btn" data-add="${p.id}" ${p.stock ? "" : "disabled"}>${p.stock ? "Add to cart" : "Out of stock"}</button><button class="btn line" data-close>Close</button></div></div>`;
  $("#item").showModal();
}

/* ---------- cart ---------- */
let cart = Object.fromEntries(Object.entries(store.get("vixiot.cart", {})).filter(([id, n]) => byId(id) && Number.isInteger(n) && n > 0 && n < 1000));
const items = () => Object.entries(cart).map(([id, n]) => ({ p: byId(id), n }));
function setQty(id, n) { if (n > 0) cart[id] = Math.min(n, 999); else delete cart[id]; store.set("vixiot.cart", cart); drawCart(); }
function totals() { const L = items(); return { sum: L.reduce((a, x) => a + (x.p.price ?? 0) * x.n, 0), ask: L.some(x => x.p.price == null) }; }
function totalText() { const t = totals(); return t.ask ? (t.sum ? rupees(t.sum) + " plus items to be priced" : "We confirm the price") : rupees(t.sum); }
function drawCart() {
  const L = items(); $("#cartCount").textContent = L.reduce((a, x) => a + x.n, 0);
  const keep = Object.fromEntries($$("#order [name]").map(e => [e.name, e.value])), saved = store.get("vixiot.buyer", {}), v = k => esc(keep[k] ?? saved[k] ?? "");
  $("#cartBody").innerHTML = !L.length ? `<p>Nothing here yet.</p><button class="btn" data-close>Browse products</button>` :
    L.map(({ p, n }) => `<div class="line-i"><div><b>${esc(p.name)}</b><br><small>${priceText(p)}</small></div><div class="qty"><button data-q="${p.id},${n - 1}" aria-label="One less ${esc(p.name)}">−</button><b>${n}</b><button data-q="${p.id},${n + 1}" aria-label="One more ${esc(p.name)}">+</button></div></div>`).join("") +
    `<div class="tot"><span>Total</span><span>${totalText()}</span></div><p><small>Delivery is confirmed on WhatsApp.</small></p>
    <form id="order" novalidate><h3>Deliver to</h3><label>Name<input id="on" name="name" autocomplete="name" value="${v("name")}"></label><label>Mobile number<input id="op" name="phone" type="tel" inputmode="numeric" autocomplete="tel" value="${v("phone")}"></label><label>Address<textarea id="oa" name="addr" rows="2" autocomplete="street-address">${v("addr")}</textarea></label><div class="two"><label>City<input id="oc" name="city" autocomplete="address-level2" value="${v("city")}"></label><label>PIN code<input id="oz" name="pin" inputmode="numeric" maxlength="6" autocomplete="postal-code" value="${v("pin")}"></label></div><p class="err" role="alert"></p><button class="btn">Prepare order</button></form>`;
}
const mobile = s => { const d = s.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""); return /^[6-9]\d{9}$/.test(d) ? d : ""; };

/* ---------- hand over by WhatsApp, email or copy ---------- */
function handOver(title, text, pay) {
  const wa = SHOP.whatsapp.replace(/\D/g, ""), A = [];
  if (wa) A.push(`<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent(text)}">Send on WhatsApp</a>`);
  if (SHOP.email) A.push(`<a class="btn line" href="mailto:${encodeURIComponent(SHOP.email)}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text)}">Send by email</a>`);
  if (pay && SHOP.payLink) A.push(`<a class="btn line" target="_blank" rel="noopener" href="${esc(SHOP.payLink)}">Pay online</a>`);
  A.push(`<button class="btn line" id="copy">Copy text</button>`);
  $("#msgText").textContent = text;
  $("#sendNote").textContent = wa || SHOP.email ? "Nothing has been sent yet. Choose how to send it to us." : "Nothing has been sent. Online ordering is being set up; copy this and keep it.";
  $("#sendActs").innerHTML = A.join("");
  $("#copy").onclick = () => navigator.clipboard.writeText(text).then(() => toast("Copied"), () => toast("Select the text and copy it"));
  $$("dialog[open]").forEach(d => d.close()); $("#send").showModal();
}

/* ---------- room planner ---------- */
let rooms = store.get("vixiot.rooms", null);
if (!Array.isArray(rooms) || !rooms.length) rooms = [{ n: "Hall", l: 4, f: 1 }, { n: "Bedroom", l: 3, f: 1 }];
function plan() {
  const need = {}, add = (id, k = 1) => { if (k > 0) need[id] = (need[id] || 0) + k; };
  rooms.forEach(r => { // fewest modules per room; three points take a 4 with one spare
    add("sw4", Math.floor(r.l / 4)); const x = r.l % 4; if (x) add(["", "sw1", "sw2", "sw4"][x]); add("fan", r.f);
  });
  return need;
}
function drawNeed() {
  store.set("vixiot.rooms", rooms); const E = Object.entries(plan());
  $("#need").innerHTML = E.map(([id, n]) => `<li><span>${esc(byId(id).name)}</span><b>${n}</b></li>`).join("") || "<li>Add a light or fan to start</li>";
  $("#planAdd").disabled = !E.length;
}
function drawRooms() {
  $("#rooms").innerHTML = rooms.map((r, i) => `<div class="rm"><label>Room<input id="rn${i}" data-r="${i},n" maxlength="30" value="${esc(r.n)}"></label><label>Light points<input id="rl${i}" data-r="${i},l" type="number" min="0" max="40" value="${r.l}"></label><label>Fans<input id="rf${i}" data-r="${i},f" type="number" min="0" max="10" value="${r.f}"></label><button data-rx="${i}" aria-label="Remove ${esc(r.n)}">Remove</button></div>`).join("");
  drawNeed();
}

/* ---------- savings ---------- */
function calc() {
  const g = (id, m) => Math.min(Math.max(+$(id).value || 0, 0), m), m = g("#cw", 5000) / 1000 * g("#ch", 24) * 30 * g("#cr", 100);
  $("#cout").textContent = rupees(Math.round(m)) + " a month"; $("#cyear").textContent = "About " + rupees(Math.round(m * 12)) + " a year. An estimate from your numbers, not a promise.";
}

/* ---------- events ---------- */
document.addEventListener("click", e => {
  if (e.target.tagName === "DIALOG") return e.target.close();
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.add) { setQty(d.add, (cart[d.add] || 0) + 1); toast(byId(d.add).name + " added"); if ($("#item").open) $("#item").close(); }
  else if (d.view) view(d.view);
  else if (d.q) { const [id, n] = d.q.split(","); setQty(id, +n); }
  else if ("close" in d) b.closest("dialog").close();
  else if (d.f) { filter = d.f; $$(".chips button").forEach(x => x.setAttribute("aria-pressed", x === b)); drawList(); }
  else if (d.rx) { rooms.splice(+d.rx, 1); drawRooms(); }
});
$("#cartOpen").onclick = () => $("#cart").showModal();
$("#q").oninput = drawList;
$("#addRoom").onclick = () => { rooms.push({ n: "Room " + (rooms.length + 1), l: 2, f: 1 }); drawRooms(); };
$("#rooms").oninput = e => { const [i, k] = e.target.dataset.r.split(","); rooms[i][k] = k === "n" ? e.target.value : Math.min(Math.max(parseInt(e.target.value) || 0, 0), k === "l" ? 40 : 10); drawNeed(); };
$("#planAdd").onclick = () => { Object.entries(plan()).forEach(([id, n]) => setQty(id, (cart[id] || 0) + n)); $("#cart").showModal(); };
$("#calc").oninput = calc; $("#calc").onsubmit = e => e.preventDefault();
document.addEventListener("submit", e => {
  const f = e.target, id = f.id; if (id !== "order" && id !== "enq") return; e.preventDefault();
  const o = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()])), err = $(".err", f), ph = mobile(o.phone);
  const bad = !o.name ? "Enter your name." : !ph ? "Enter a 10-digit Indian mobile number." : id === "order" && !o.addr ? "Enter your address." : id === "order" && !o.city ? "Enter your city." : id === "order" && !/^[1-9]\d{5}$/.test(o.pin) ? "Enter a 6-digit PIN code." : "";
  err.textContent = bad; if (bad) return;
  if (id === "enq") return handOver("VIXIOT enquiry", `VIXIOT enquiry: ${o.topic}\n\n${o.msg}\n\n${o.name}\n${ph}`);
  store.set("vixiot.buyer", o);
  handOver("VIXIOT order", `VIXIOT order\n\n${items().map(({ p, n }) => `${n} x ${p.name}${p.price == null ? "" : ", " + rupees(p.price * n)}`).join("\n")}\nTotal: ${totalText()}\n\nDeliver to:\n${o.name}\n${o.addr}\n${o.city} ${o.pin}\n${ph}`, !totals().ask);
});

/* ---------- live switch in the hero ---------- */
const on = [1, 1, 0, 0];
const panel = () => on.forEach((v, i) => { $$("#panel button")[i].setAttribute("aria-pressed", !!v); $("#room").classList.toggle("a" + (i + 1), !!v); });
$("#panel").innerHTML = ["Ceiling light", "Fan", "Floor lamp", "TV"].map(n => `<button><i></i>${n}</button>`).join("");
$$("#panel button").forEach((b, i) => b.onclick = () => { on[i] ^= 1; panel(); });

const wa = SHOP.whatsapp.replace(/\D/g, "");
$("#direct").innerHTML = [wa && `<a style="color:#fff" href="https://wa.me/${wa}">WhatsApp +${wa}</a>`, SHOP.email && `<a style="color:#fff" href="mailto:${esc(SHOP.email)}">${esc(SHOP.email)}</a>`].filter(Boolean).join("<br>");
panel(); drawList(); drawCart(); drawRooms(); calc();
