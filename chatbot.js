/* VIXIOT AI chatbot, using your existing Azure FastAPI backend */
(() => {
  const BACKEND_URL = "https://vixiot-chatbot-api-unique-b2h5cze7hshpffas.centralindia-01.azurewebsites.net/chat";
  const el = id => document.getElementById("vixiot-chat-" + id);
  const win = el("window"), input = el("input"), send = el("send"), box = el("messages");
  const show = v => { win.style.display = v ? "flex" : "none"; (v ? input : el("toggle")).focus(); };
  el("toggle").onclick = () => show(win.style.display !== "flex");
  el("close").onclick = () => show(false);
  win.addEventListener("keydown", e => { if (e.key === "Escape") show(false); });
  function add(text, who) {
    const m = document.createElement("div");
    m.className = `vixiot-${who}-message`; m.textContent = text;
    box.append(m); box.scrollTop = box.scrollHeight; return m;
  }
  async function ask() {
    const q = input.value.trim(); if (!q || send.disabled) return;
    add(q, "user"); input.value = ""; send.disabled = true;
    const wait = add("Thinking...", "bot"), stop = new AbortController(), t = setTimeout(() => stop.abort(), 45000);
    try {
      const r = await fetch(BACKEND_URL, { method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ message: q }) });
      if (!r.ok) throw new Error("HTTP " + r.status);
      wait.textContent = (await r.json()).answer || "I don't have an answer for that. Please use the contact form.";
    } catch (e) {
      console.error("Chatbot:", e); wait.textContent = "The assistant is not available right now. Please use the contact form on this page.";
    } finally { clearTimeout(t); send.disabled = false; box.scrollTop = box.scrollHeight; }
  }
  send.onclick = ask;
  input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); ask(); } });
})();
