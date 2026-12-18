// Webidebi AI Agents demo hub. All flows are simulations with fictional businesses.
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
let clock = 10 * 60 + 2;
const tm = () => { const h = Math.floor(clock / 60) % 24, m = clock % 60; clock += 1; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`; };

function phone(id, name, sub, input = false) {
  return `<div class="phone" id="${id}"><div class="bar"><div class="av">${esc(name[0])}</div><div><b>${esc(name)}</b><small>${esc(sub)}</small></div></div>
  <div class="log"></div><div class="qk"></div>${input ? `<form class="in-bar"><input placeholder="Message"><button>➤</button></form>` : ""}</div>`;
}
function msg(ph, who, text, time) {
  const log = $(".log", ph), d = document.createElement("div");
  d.className = "m " + who; d.innerHTML = esc(text) + (who === "sys" ? "" : `<span class="tm">${time || tm()}</span>`);
  log.appendChild(d); log.scrollTop = log.scrollHeight;
}
async function play(ph, steps) {
  $(".log", ph).innerHTML = ""; $(".qk", ph).innerHTML = "";
  for (const s of steps) {
    if (s.time) clock = s.time;
    await sleep(s.wait ?? (s.who === "in" ? 1300 : 900));
    msg(ph, s.who, s.text);
  }
}

const tabs = [
  { id: "web", label: "1. Website chat", html: () => `
    <div><h2>Website AI Receptionist</h2><div class="who">For: clinics, salons, coaching, gyms, any business with a website</div>
    <ul><li>Chat bubble on the client's website, works 24x7</li><li>Answers only from the owner's approved FAQ (timings, rates, location)</li>
    <li>Books appointments, captures every lead</li><li>Medical/legal/money questions: no advice, offers a booking instead</li><li>Unsure? Hands over to staff</li></ul>
    <a class="btn" href="../ai-receptionist-demo/" target="_blank">Open full-screen demo</a>
    <a class="btn ghost" href="../ai-receptionist-demo/owner.html" target="_blank">Owner's booking list</a>
    <p class="note">Try typing: "sunday ko khula hai?", "RCT kitne ka hai", "appointment chahiye"</p></div>
    <iframe src="../ai-receptionist-demo/index.html" class="phone" style="background:#fff" title="Website chat demo"></iframe>` },
  { id: "wa", label: "2. WhatsApp receptionist", html: () => `
    <div><h2>WhatsApp AI Receptionist</h2><div class="who">Same brain as the website chat, on the business's official WhatsApp number</div>
    <ul><li>Customer messages the business on WhatsApp, gets an instant reply, even at 11 PM</li><li>Books the slot, sends confirmation and a reminder</li>
    <li>No website needed for this agent</li><li>Runs on the client's own WhatsApp Business API number (verified by Meta)</li></ul>
    <button class="btn" id="wa-play">▶ Play demo</button><p class="note">Sample: Glow Salon (fictional)</p></div>
    ${phone("ph-wa", "Glow Salon", "Business account · AI assistant")}`,
    init: () => $("#wa-play").onclick = () => play($("#ph-wa"), [
      { who: "out", text: "Hi, kal haircut aur hair spa ka slot hai? Kitne ka padega?", time: 23 * 60 + 4, wait: 300 },
      { who: "in", text: "Namaste! 🙏 Main Glow Salon ka AI assistant hoon.\nHaircut: Rs 400 · Hair spa: Rs 1,200 · Dono saath: Rs 1,450\nKal ke khali slots: 11 AM, 2 PM, 5 PM. Kaunsa book karoon?" },
      { who: "out", text: "5 PM" },
      { who: "in", text: "Aapka naam?" }, { who: "out", text: "Priya" },
      { who: "in", text: "✅ Booked! Priya ji, kal 5:00 PM, Haircut + Hair spa.\nAddress: 2nd floor, City Mall (demo). Aapko 2 ghante pehle reminder aayega. Cancel karna ho to bas 'cancel' likhiye." },
      { who: "sys", text: "📲 Owner ko gaya: New booking: Priya, kal 5 PM, Haircut + Spa" },
      { who: "in", text: "⏰ Reminder: Priya ji, aaj 5:00 PM aapka appointment hai Glow Salon mein. Aa rahi hain? Reply: Haan / Reschedule", time: 15 * 60, wait: 2200 },
      { who: "out", text: "Haan" }, { who: "in", text: "Great, milte hain! 😊" }]) },
  { id: "lead", label: "3. Lead follow-up", html: () => `
    <div><h2>Lead Follow-up Agent</h2><div class="who">For: real estate, coaching, gyms, car dealers, anyone running Facebook/Google ads</div>
    <ul><li>New lead from Facebook ad form, website form or IndiaMART: WhatsApp reply in under 1 minute</li><li>Asks 3-4 questions (budget, area, timeline) and scores the lead</li>
    <li>Books a site visit / demo class</li><li>Sends the owner only hot leads, with all details</li><li>No reply? Polite follow-up next day (max 2, then stops)</li></ul>
    <div class="card"><b>Try it: fill this like a Facebook ad form</b>
    <label>Name</label><input id="ld-name" value="Amit">
    <label>Looking for</label><select id="ld-type"><option>2 BHK flat</option><option>3 BHK flat</option><option>Plot</option></select>
    <label>Budget</label><select id="ld-bud"><option>50-70 lakh</option><option>70 lakh - 1 crore</option><option>1 crore+</option></select>
    <button class="btn" id="ld-go">Submit lead ▶</button></div><p class="note">Sample: Dream Homes Realty (fictional)</p></div>
    ${phone("ph-lead", "Dream Homes Realty", "Business account · AI assistant")}`,
    init: () => $("#ld-go").onclick = () => {
      const n = $("#ld-name").value.trim().slice(0, 30) || "Amit", t = $("#ld-type").value, b = $("#ld-bud").value;
      play($("#ph-lead"), [
        { who: "sys", text: `📥 10:02 am: New lead from Facebook ad: ${n}, ${t}, ${b}`, time: 10 * 60 + 2, wait: 200 },
        { who: "in", text: `Namaste ${n} ji! 🙏 Dream Homes Realty ka AI assistant. Aapne ${t} (${b}) ke liye enquiry ki thi.\nKis area mein dekh rahe hain?` },
        { who: "out", text: "Sector 50 ke aas paas" },
        { who: "in", text: "Kab tak shift hona hai? 1) 3 mahine mein 2) 6 mahine 3) Abhi sirf dekh rahe hain" },
        { who: "out", text: "1" },
        { who: "in", text: `Badhiya! Sector 50 mein aapke budget mein 3 projects hain. Site visit ke liye Saturday 11 AM ya Sunday 4 PM, kaunsa theek hai?` },
        { who: "out", text: "Sunday 4 PM" },
        { who: "in", text: "✅ Site visit booked: Sunday 4 PM. Hamare advisor Rohit (demo) aapko location bhejenge. Kuch aur poochna ho to yahin likhiye." },
        { who: "sys", text: `🔥 Owner ko gaya: HOT lead: ${n}, ${t}, ${b}, Sector 50, 3 mahine mein, visit Sun 4 PM` },
        { who: "sys", text: "(Agar customer reply na kare: agle din 10 AM ek follow-up, phir band. Spam nahi.)", wait: 1500 }]);
    } },
  { id: "rev", label: "4. Google reviews", html: () => `
    <div><h2>Google Review Agent</h2><div class="who">For: any local business that wants more Google reviews</div>
    <ul><li>After each visit, asks every customer for a review on WhatsApp (Google's rule: ask everyone)</li><li>Unhappy customer? Owner gets alerted to fix it</li>
    <li>Drafts polite replies to new Google reviews; owner approves with one tap</li></ul>
    <button class="btn" id="rv-play">▶ Play demo</button>
    <div class="card"><b>New Google review ⭐⭐⭐</b><p>"Treatment was good but I had to wait 40 minutes." · Neha K.</p>
    <b>AI draft reply:</b><p id="rv-draft">Thank you Neha ji for your feedback. We are sorry about the wait. We have added more slots in the evening so this does not happen again. Hope to see you soon. · Smile Care team</p>
    <button class="btn" id="rv-ok">✔ Approve & post</button><button class="btn ghost" id="rv-ed">Edit</button><span id="rv-st"></span></div></div>
    ${phone("ph-rev", "Smile Care Dental", "Business account · AI assistant")}`,
    init: () => {
      $("#rv-play").onclick = () => play($("#ph-rev"), [
        { who: "in", text: "Namaste Rahul ji, aaj Smile Care aane ke liye dhanyavaad 🙏\nAgar 1 minute ho to apna experience Google par share karenge? Isse doosre logon ko madad milti hai:\n👉 g.page/smilecare-demo/review", time: 18 * 60 + 30, wait: 300 },
        { who: "out", text: "Sure, done 👍" }, { who: "in", text: "Bahut shukriya! 😊" },
        { who: "sys", text: "📊 Owner report: Is hafte 42 customers ko link gaya, 17 nayi reviews (demo)" }]);
      $("#rv-ok").onclick = () => $("#rv-st").textContent = " ✅ Posted on Google (demo)";
      $("#rv-ed").onclick = () => { const d = $("#rv-draft"); d.contentEditable = true; d.focus(); d.style.outline = "2px solid #0e7c86"; };
    } },
  { id: "rem", label: "5. Reminders", html: () => `
    <div><h2>Reminder & Recall Agent</h2><div class="who">For: clinics, salons, gyms, coaching (fees), service businesses</div>
    <ul><li>Appointment reminders: fewer no-shows</li><li>Recall: "6 mahine ho gaye, check-up karwa lein?" brings old customers back</li>
    <li>Fee / membership renewal reminders, politely</li><li>Only to customers who agreed; "STOP" always works</li></ul>
    <div class="card"><b>Today's reminders (from the owner's Google Sheet)</b><table>
    <tr><th>Customer</th><th>Type</th><th>When</th></tr><tr><td>Sunita</td><td><span class="tag">Appointment</span></td><td>Today 4 PM</td></tr>
    <tr><td>Vikas</td><td><span class="tag">6-month recall</span></td><td>Last visit Jun 2026</td></tr>
    <tr><td>Rohan (student)</td><td><span class="tag">Fee due</span></td><td>Dec fee, 5 days left</td></tr></table>
    <button class="btn" id="rm-go">▶ Send today's reminders</button></div></div>
    ${phone("ph-rem", "Customer's WhatsApp", "3 different customers (demo)")}`,
    init: () => $("#rm-go").onclick = () => play($("#ph-rem"), [
      { who: "in", text: "⏰ Sunita ji, aaj 4:00 PM Smile Care mein aapka appointment hai. Aa rahi hain? Reply: Haan / Reschedule", time: 9 * 60, wait: 300 },
      { who: "out", text: "Haan" },
      { who: "sys", text: "— next customer —" },
      { who: "in", text: "Namaste Vikas ji 🙏 Aapke last check-up ko 6 mahine ho gaye. Regular check-up se daant healthy rehte hain. Slot book karoon? Reply: Haan / Baad mein\n(Messages band karne ke liye STOP likhein)" },
      { who: "out", text: "Haan, Saturday" }, { who: "in", text: "✅ Saturday 11 AM book kar diya." },
      { who: "sys", text: "— next customer —" },
      { who: "in", text: "Namaste! Rohan ki December ki fees (Rs 3,500) 23 Dec tak due hai. UPI: brightcoaching@upi (demo). Payment ho gaya ho to is message ko ignore karein. 🙏" },
      { who: "sys", text: "📊 Owner report: 3 reminders sent, 2 confirmed, 1 booking" }]) },
  { id: "own", label: "6. Owner dashboard", html: () => `
    <div><h2>Owner's view: pick only the agents you need</h2><div class="who">Every agent is a module. Start with one, add more later.</div>
    <div class="card" id="mods"></div>
    <div class="card"><b>This week (demo numbers)</b><div class="stats" style="margin-top:10px">
    <div><b>186</b>Chats answered</div><div><b>41</b>Bookings</div><div><b>23</b>Hot leads</div><div><b>17</b>New reviews</div><div><b>9</b>Handed to staff</div></div></div>
    <p class="note">The owner sees everything in a simple Google Sheet and gets one WhatsApp summary every evening. No new app to learn.</p></div>
    ${phone("ph-own", "Webidebi Daily Report", "To: owner")}`,
    init: () => {
      const mods = [["Website chat", 1], ["WhatsApp receptionist", 1], ["Lead follow-up", 0], ["Google reviews", 1], ["Reminders & recall", 1], ["Daily owner report", 1]];
      $("#mods").innerHTML = "<b>Agents switched on</b>" + mods.map(([m, on], i) => `<div class="mod"><span>${m}</span><label class="sw"><input type="checkbox" data-i="${i}" ${on ? "checked" : ""}><span></span></label></div>`).join("");
      const report = () => { const on = [...document.querySelectorAll("#mods input")].filter(x => x.checked).map(x => mods[x.dataset.i][0]);
        const L = []; if (on.includes("Website chat") || on.includes("WhatsApp receptionist")) L.push("💬 32 chats answered, 6 bookings");
        if (on.includes("Lead follow-up")) L.push("🔥 4 hot leads (details in sheet)");
        if (on.includes("Google reviews")) L.push("⭐ 3 new reviews, 1 reply waiting for your OK");
        if (on.includes("Reminders & recall")) L.push("⏰ 5 reminders sent, 0 no-shows");
        L.push("🙋 2 chats need your team: Neha (bill query), Arun (complaint)");
        $(".log", $("#ph-own")).innerHTML = ""; clock = 20 * 60;
        msg($("#ph-own"), "in", on.includes("Daily owner report") ? "📋 Aaj ka summary, Smile Care (demo):\n\n" + L.join("\n") + "\n\nFull list: Google Sheet link" : "(Daily report switched off)"); };
      $("#mods").onchange = report; report();
    } }
];
$("#tabs").innerHTML = tabs.map((t, i) => `<button data-i="${i}" class="${i ? "" : "on"}">${t.label}</button>`).join("");
$("#panes").innerHTML = tabs.map((t, i) => `<section class="pane ${i ? "" : "on"}" id="p-${t.id}">${t.html()}</section>`).join("");
tabs.forEach(t => t.init && t.init());
$("#tabs").onclick = e => { const b = e.target.closest("button"); if (!b) return;
  document.querySelectorAll("#tabs button,.pane").forEach(x => x.classList.remove("on"));
  b.classList.add("on"); document.querySelectorAll(".pane")[b.dataset.i].classList.add("on"); };
const h = location.hash.slice(1), k = tabs.findIndex(t => t.id === h); if (k > 0) document.querySelectorAll("#tabs button")[k].click();
