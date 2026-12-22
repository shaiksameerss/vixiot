/* VIXIOT AI chatbot. Common questions are answered instantly from products.js.
   Everything else goes to the Azure FastAPI backend. */
(() => {
  const API = "https://vixiot-chatbot-api-unique-b2h5cze7hshpffas.centralindia-01.azurewebsites.net";
  const el = id => document.getElementById("vixiot-chat-" + id);
  const win = el("window"), input = el("input"), send = el("send"), box = el("messages");

  /* ---------- instant answers: whole-question matches only ---------- */
  const price = p => p.price == null ? "price on request" : "₹" + p.price.toLocaleString("en-IN");
  const phone = SHOP.whatsapp ? "WhatsApp us on +" + SHOP.whatsapp : "Use the contact form on this page";
  const list = () => PRODUCTS.map(p => `${p.name}: ${price(p)}`).join("\n");
  const QUICK = ["Prices", "Which switch do I need?", "How do I order?", "Installation"];
  const FAST = [
    [/^(hi+|hello|hey|namaste|good (morning|afternoon|evening))( there)?$/, () => "Hello! Ask me about our smart switches and fan controller, or tap a question below."],
    [/^(thanks?|thank you|ok|okay)( so much| very much)?$/, () => "You're welcome!"],
    [/^((what are |show |tell me )?(me )?(the |your )?(prices?|price list|rates?)( please)?|how much (is it|are they|do they cost))$/, () => list() + "\n\nDelivery is confirmed on WhatsApp."],
    [/^((what|which) (products?|switches) do you (have|sell|offer)|(show |list )?(me )?(your |all )?products?|what do you sell)$/, () => "We have:\n" + list()],
    [/^(which|what) (switch|module|product) (do i need|should i buy|is best for me)$/, () => "Count the lights or appliances on one board: that is the number of channels you need. A ceiling fan that needs speed control takes a Fan Controller. The room planner on this page works it out for you."],
    [/^(how (do|can|to) (i |we )?(order|buy)( it| this| one)?|order|buy)$/, () => "Add products to your cart, fill in your delivery details, then send the order to us on WhatsApp. We confirm stock, delivery and payment there."],
    [/^(installation|how (do|can|to) (i |we )?install( it| this| the switch)?)$/, () => "Switchboards carry 230 V, so please have a licensed electrician fit it with the main supply off. Not sure it fits your board? " + phone + "."],
    [/^(contact|contact (number|details|you)|phone number|whatsapp( number)?|how (do|can) i contact you)$/, () => phone + "."]
  ];
  const norm = s => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
  const instant = q => FAST.find(([re]) => re.test(norm(q)))?.[1]();

  /* ---------- remember AI answers during this visit ---------- */
  let seen = {};
  try { seen = JSON.parse(sessionStorage.getItem("vixiot.chat")) || {}; } catch { /* storage blocked */ }
  const remember = (q, a) => { seen[norm(q)] = a; try { sessionStorage.setItem("vixiot.chat", JSON.stringify(seen)); } catch { /* storage blocked */ } };

  /* ---------- wake the server before the customer asks ---------- */
  let woken = 0;
  const wake = () => { if (Date.now() - woken > 300000) { woken = Date.now(); fetch(API + "/").catch(() => { woken = 0; }); } };
  setTimeout(wake, 1200);

  const style = document.createElement("style");
  style.textContent = ".vx-quick{display:flex;flex-wrap:wrap;gap:8px}.vx-quick button{border:1px solid var(--line);background:none;color:inherit;border-radius:8px;min-height:44px;padding:0 12px;font-size:15px}.vx-dots i{display:inline-block;width:8px;height:8px;margin-right:5px;border-radius:50%;background:currentColor;animation:vxd 1s infinite}.vx-dots i:nth-child(2){animation-delay:.15s}.vx-dots i:nth-child(3){animation-delay:.3s}@keyframes vxd{50%{opacity:.25}}";
  document.head.append(style);
  const quick = document.createElement("div");
  quick.className = "vx-quick";
  QUICK.forEach(t => { const b = document.createElement("button"); b.textContent = t; b.onclick = () => ask(t); quick.append(b); });
  box.append(quick);

  const show = v => { win.style.display = v ? "flex" : "none"; if (v) wake(); (v ? input : el("toggle")).focus(); };
  el("toggle").onclick = () => show(win.style.display !== "flex");
  el("close").onclick = () => show(false);
  win.addEventListener("keydown", e => { if (e.key === "Escape") show(false); });

  function add(text, who) {
    const m = document.createElement("div");
    m.className = `vixiot-${who}-message`; m.textContent = text;
    box.append(m); box.scrollTop = box.scrollHeight; return m;
  }
  async function ask(text) {
    const q = (text || input.value).trim(); if (!q || send.disabled) return;
    add(q, "user"); if (!text) input.value = "";
    const ready = instant(q) || (Object.hasOwn(seen, norm(q)) && seen[norm(q)]);
    if (ready) return add(ready, "bot");
    send.disabled = true;
    const wait = add("", "bot"); wait.innerHTML = '<span class="vx-dots" aria-label="Writing an answer"><i></i><i></i><i></i></span>';
    const slow = setTimeout(() => { wait.textContent = "Starting the assistant. The first answer can take a little longer."; }, 6000);
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 90000);
    try {
      const r = await fetch(API + "/chat", { method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ message: q }) });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const a = (await r.json()).answer;
      if (a) remember(q, a);
      clearTimeout(slow); wait.textContent = a || "I don't have an answer for that. " + phone + ".";
    } catch (e) {
      console.error("Chatbot:", e); clearTimeout(slow); wait.textContent = "The assistant is not available right now. " + phone + ".";
    } finally { clearTimeout(t); clearTimeout(slow); send.disabled = false; box.scrollTop = box.scrollHeight; }
  }
  send.onclick = () => ask();
  input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); ask(); } });
})();
