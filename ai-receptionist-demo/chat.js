// Webidebi AI Receptionist: website chat widget (demo build).
// Free mode answers from the FAQ list; AI mode (config.backend set) sends questions to the Worker.
(function () {
  const C = window.WAA_CONFIG;
  const LS_B = "waa_bookings", LS_L = "waa_leads";
  const $ = (s, r = document) => r.querySelector(s);
  const norm = s => s.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, " ");
  const load = k => JSON.parse(localStorage.getItem(k) || "[]");
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  // ---------- UI ----------
  const root = document.createElement("div");
  root.id = "waa";
  root.innerHTML = `
    <button id="waa-open" aria-label="Chat kholein">💬 <span>Chat with us</span></button>
    <section id="waa-box" hidden role="dialog" aria-label="${C.botName}">
      <header><div><b>${C.botName}</b><small>AI assistant · usually replies instantly</small></div>
        <button id="waa-close" aria-label="Band karein">✕</button></header>
      <div id="waa-log" aria-live="polite"></div>
      <div id="waa-quick"></div>
      <form id="waa-form"><input id="waa-in" autocomplete="off" placeholder="Apna sawaal likhiye..." aria-label="Message">
        <button aria-label="Bhejein">➤</button></form>
      <footer>Powered by Webidebi · ${C.demo ? "DEMO, fictional clinic" : ""}</footer>
    </section>`;
  document.body.appendChild(root);
  const log = $("#waa-log"), box = $("#waa-box"), quick = $("#waa-quick"), input = $("#waa-in");

  function add(text, who) {
    const d = document.createElement("div");
    d.className = "waa-msg " + who;
    d.textContent = text;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    history.push({ role: who === "me" ? "user" : "assistant", content: text });
  }
  function bot(text, buttons) {
    const t = document.createElement("div"); t.className = "waa-msg bot typing"; t.textContent = "...";
    log.appendChild(t); log.scrollTop = log.scrollHeight;
    setTimeout(() => { t.remove(); add(text, "bot"); setQuick(buttons); }, 450);
  }
  function setQuick(buttons) {
    quick.innerHTML = "";
    (buttons || []).forEach(b => {
      const x = document.createElement("button"); x.type = "button"; x.textContent = b;
      x.onclick = () => handle(b); quick.appendChild(x);
    });
  }
  const MAIN = ["Appointment book karein", "Timings", "Rates", "Location", "Team se baat"];

  // ---------- state ----------
  const history = [];
  let flow = null; // booking flow {step, name, phone, date, slot}
  let opened = false;

  $("#waa-open").onclick = () => {
    box.hidden = false; $("#waa-open").hidden = true; input.focus();
    if (!opened) {
      opened = true;
      bot(`Namaste! 🙏 Main ${C.business} ka AI assistant hoon (insaan nahi, ek AI). Main timings, rates, location bata sakta hoon aur appointment book kar sakta hoon. Medical salah sirf doctor dete hain.\n\nBooking ke liye aapka naam aur number sirf appointment ke liye save hoga; delete karwana ho to bata dijiye.`, MAIN);
    }
  };
  $("#waa-close").onclick = () => { box.hidden = true; $("#waa-open").hidden = false; };
  $("#waa-form").onsubmit = e => { e.preventDefault(); const v = input.value.trim(); if (v) { input.value = ""; handle(v); } };

  // ---------- brain ----------
  const has = (t, keys) => keys.some(k => (" " + t + " ").includes(" " + k) || t.includes(k + " ") || t === k);
  const BOOK = ["book","appointment","apointment","slot","milna","milega","visit","aana","booking"];
  const HUMAN = ["team se baat","human","insaan","staff","receptionist","manager","complaint","shikayat","bakwas","bekar","worst","gussa","refund"];
  const DELETE = ["delete","hata do","mita do","remove my"];

  function handle(text) {
    add(text, "me"); setQuick([]);
    const t = norm(text);
    if (flow) return bookingStep(text, t);
    if (has(t, DELETE)) return deleteData();
    if (has(t, HUMAN)) return handover(text);
    if (has(t, C.medicalKeys)) return bot(C.medicalReply, ["Appointment book karein", "Team se baat"]);
    if (has(t, BOOK)) return startBooking();
    if (C.backend) return askAI(text);
    // free FAQ mode: best keyword match
    let best = null, score = 0;
    for (const f of C.faqs) {
      const s = f.keys.filter(k => t.includes(k)).length;
      if (s > score) { score = s; best = f; }
    }
    if (best) return bot(best.a, MAIN);
    if (/^(hi|hello|hii|namaste|hey|helo)\b/.test(t)) return bot("Namaste! Bataiye, main kaise madad karoon?", MAIN);
    if (/(thank|dhanyavad|shukriya|thanks)/.test(t)) return bot("Aapka swagat hai! 😊 Kuch aur poochna ho to bataiye.", MAIN);
    return handover(text, true);
  }

  async function askAI(text) {
    try {
      const r = await fetch(C.backend, { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-12) }) });
      const j = await r.json();
      if (j.handover) return handover(text, true);
      bot(j.reply || C.handoverText, MAIN);
    } catch (e) { handover(text, true); }
  }

  function handover(text, unsure) {
    saveLead({ need: text, type: "handover" });
    bot((unsure ? "Is sawaal ka pakka jawab mere paas nahi hai. " : "") + C.handoverText, ["Appointment book karein"]);
  }
  function deleteData() {
    bot("Theek hai. Apna phone number likhiye, us number ka saara data hata diya jayega.", []);
    flow = { step: "delete" };
  }

  // ---------- booking flow ----------
  function dayOptions() {
    const out = [], names = ["Aaj", "Kal", "Parso"];
    for (let i = 0; i < 3; i++) {
      const d = new Date(); d.setDate(d.getDate() + i);
      out.push(`${names[i]} (${d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })})`);
    }
    return out;
  }
  function startBooking() { flow = { step: "name" }; bot("Zaroor! Appointment kis naam se book karoon?", []); }
  function freeSlots(date) {
    const d = new Date(date + "T00:00");
    const all = d.getDay() === 0 ? C.sundaySlots : C.slots;
    const taken = load(LS_B).filter(b => b.date === date).map(b => b.slot);
    const now = new Date(), isToday = date === iso(now);
    return all.filter(s => !taken.includes(s) && (!isToday || +s.slice(0, 2) > now.getHours()));
  }
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function parseDay(t) {
    const i = t.startsWith("aaj") || t.includes("today") ? 0 : t.startsWith("kal") || t.includes("tomorrow") ? 1 : t.startsWith("parso") ? 2 : -1;
    if (i < 0) return null;
    const d = new Date(); d.setDate(d.getDate() + i); return iso(d);
  }
  function bookingStep(raw, t) {
    if (/^(cancel|ruko|stop|rehne do|nahi)$/.test(t.trim())) { flow = null; return bot("Theek hai, booking cancel kar di. Aur kuch?", MAIN); }
    if (flow.step === "delete") {
      const p = raw.replace(/\D/g, "").slice(-10);
      save(LS_B, load(LS_B).filter(b => b.phone !== p)); save(LS_L, load(LS_L).filter(l => l.phone !== p));
      flow = null; return bot("Ho gaya. Is number ka data hata diya gaya hai.", MAIN);
    }
    if (flow.step === "name") {
      if (raw.trim().length < 2) return bot("Please apna naam likhiye.", []);
      flow.name = raw.trim().slice(0, 40); flow.step = "phone";
      return bot(`Dhanyavaad ${flow.name} ji. Aapka 10 digit mobile number?`, []);
    }
    if (flow.step === "phone") {
      const p = raw.replace(/\D/g, "").slice(-10);
      if (!/^[6-9]\d{9}$/.test(p)) return bot("Number sahi nahi laga. 10 digit mobile number likhiye (jaise 98xxxxxxxx).", []);
      flow.phone = p; flow.step = "date";
      return bot("Kis din aana chahenge?", dayOptions());
    }
    if (flow.step === "date") {
      const date = parseDay(t);
      if (!date) return bot("Aaj, Kal ya Parso mein se chuniye (ya front desk ko call karke aage ki date lijiye).", dayOptions());
      const s = freeSlots(date);
      if (!s.length) return bot("Us din koi slot khali nahi hai. Doosra din chuniye.", dayOptions());
      flow.date = date; flow.step = "slot";
      return bot("Ye slots khali hain:", s);
    }
    if (flow.step === "slot") {
      const m = raw.match(/(\d{1,2})(?::(\d{2}))?/);
      let slot = m ? `${m[1].padStart(2, "0")}:${m[2] || "00"}` : "";
      if (m && +m[1] < 9) slot = `${String(+m[1] + 12)}:${m[2] || "00"}`; // "5 baje" = 17:00
      const s = freeSlots(flow.date);
      if (!s.includes(slot)) return bot("Ye slot available nahi hai. Neeche se chuniye:", s);
      flow.slot = slot; flow.step = "confirm";
      return bot(`Confirm karein:\n👤 ${flow.name}\n📞 ${flow.phone}\n📅 ${fmt(flow.date)}, ${slot}\n🦷 Check-up / consultation`, ["Haan, confirm", "Cancel"]);
    }
    if (flow.step === "confirm") {
      if (/\bnahi\b|cancel|\bno\b/.test(t) || !/\b(haan|han|ha|yes|confirm|ok|theek)\b/.test(t)) { flow = null; return bot("Booking cancel kar di. Aur kuch madad?", MAIN); }
      const b = { id: Date.now(), name: flow.name, phone: flow.phone, date: flow.date, slot: flow.slot, created: new Date().toISOString(), source: "Website chat" };
      const all = load(LS_B); all.push(b); save(LS_B, all);
      saveLead({ name: b.name, phone: b.phone, need: "Appointment " + fmt(b.date) + " " + b.slot, type: "booking" });
      flow = null;
      return bot(`✅ Appointment book ho gaya! ${fmt(b.date)}, ${b.slot} baje.\nAapko WhatsApp par confirmation aur 2 ghante pehle reminder milega (live version mein).\nKuch aur?`, MAIN);
    }
  }
  const fmt = d => new Date(d + "T00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  function saveLead(l) {
    const all = load(LS_L); all.push({ time: new Date().toISOString(), name: l.name || "", phone: l.phone || "", need: l.need, type: l.type });
    save(LS_L, all);
  }
})();
