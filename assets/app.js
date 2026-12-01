/* Digital Money, Explained — page logic */
(function(){
"use strict";
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const D = window.DATA, C = window.Charts, M = window.Models;
const pct = (v, d = 0) => (v * 100).toFixed(d) + "%";
const num = (v, d = 1) => Number(v).toFixed(d);
const link = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
const COL = { rose: "#b56b82", teal: "#4f8f8b", gold: "#c49a5c", slate: "#6e7d99", plum: "#8d77a6", green: "#5d9a6e", amber: "#c98b45", red: "#c0705f", muted: "#a8a29a" };
const STATE = {}; // results shared with the pathways tab

/* ---------- slider helper ---------- */
function slider(parent, o){
  const wrap = document.createElement("div");
  wrap.className = "ctrl";
  wrap.innerHTML = `<label for="${o.id}">${o.label} <span class="val" id="${o.id}-v"></span></label>
    <input type="range" id="${o.id}" min="${o.min}" max="${o.max}" step="${o.step}" value="${o.value}">
    ${o.hint ? `<div class="hint">${o.hint}</div>` : ""}`;
  parent.appendChild(wrap);
  const inp = wrap.querySelector("input"), v = wrap.querySelector(".val");
  const show = () => { v.textContent = o.fmt ? o.fmt(+inp.value) : inp.value; };
  inp.addEventListener("input", () => { show(); o.onInput && o.onInput(+inp.value); });
  show();
  return { get: () => +inp.value, set: x => { inp.value = x; show(); }, el: inp };
}
function presetRow(parent, presets, onPick){
  parent.innerHTML = "";
  presets.forEach((p, i) => {
    const b = document.createElement("button");
    b.className = "btn" + (i === 0 ? " on" : "");
    b.textContent = p.name;
    b.addEventListener("click", () => { $$( "#" + parent.id + " .btn").forEach(x => x.classList.remove("on")); b.classList.add("on"); onPick(p); });
    parent.appendChild(b);
  });
}
function clearPresetHighlight(id){ $$("#" + id + " .btn").forEach(x => x.classList.remove("on")); }

/* ---------- tabs ---------- */
const rendered = {};
function openTab(name){
  $$(".tabs button").forEach(b => b.classList.toggle("active", b.dataset.tab === name));
  $$(".tab").forEach(t => t.classList.toggle("active", t.id === "tab-" + name));
  if (history.replaceState) history.replaceState(null, "", "#" + name);
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (!rendered[name] && RENDER[name]){ RENDER[name](); rendered[name] = true; }
  if (name === "path") renderPath();
}
$$(".tabs button").forEach(b => b.addEventListener("click", () => openTab(b.dataset.tab)));
document.addEventListener("click", e => { const g = e.target.closest("[data-goto]"); if (g) openTab(g.dataset.goto); });

/* =========================================================
   01 START
   ========================================================= */
function renderStart(){
  const tiles = [
    { v: "$289 bn", l: "Stablecoins in circulation", s: `16 Nov 2026, ${link("https://stablecoininsider.org/stablecoin-supply-snapshot-2026-11-16/", "DefiLlama")}`, c: COL.rose },
    { v: "56.7%", l: "Dollar share of world FX reserves", s: `Q2 2026, down from about 70% in 2000. ${link("https://data.imf.org/en/news/imf-data-brief-september-30", "IMF COFER")}`, c: COL.slate },
    { v: "$154 bn", l: "Illicit crypto flows in 2025", s: `84% in stablecoins. ${link("https://www.theblock.co/post/384753/crypto-crime-150-billion-usd-2025-state-actors-scale-onchain-chainalysis", "Chainalysis")}`, c: COL.red },
    { v: "$43.5 bn", l: "India's personal transfer receipts, Jan-Mar 2026", s: `Up from $33.9 bn a year earlier. ${link("https://rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=62890", "RBI")}`, c: COL.teal }
  ];
  $("#stat-tiles").innerHTML = tiles.map(t => `<div class="stat" style="--accent:${t.c}"><div class="v">${t.v}</div><div class="l">${t.l}</div><div class="s">${t.s}</div></div>`).join("");

  const types = [
    { k: "upi", t: "Bank deposit via UPI", s: "The reference point", c: COL.slate, ico: "₹",
      issuer: "A commercial bank", ledger: "The bank's own database", stable: "Yes, it is rupees", ex: "Any UPI payment",
      d: "Your bank balance is a claim on your bank, protected up to ₹5 lakh by deposit insurance. UPI moves these balances between banks in seconds, and the RBI settles the banks with each other. Every digital currency below differs from this in who stands behind it, and in who keeps the records." },
    { k: "crypto", t: "Cryptocurrency", s: "Bitcoin, ether", c: COL.gold, ico: "₿",
      issuer: "No issuer; network rules create new units", ledger: "Public blockchain", stable: "No, the price moves freely", ex: "Bitcoin, ether",
      d: "No company or government stands behind bitcoin. Its value depends entirely on what buyers will pay, which is why its price fell from above $126,000 in October 2025 to about $65,000 in mid-November 2026. Most holders treat it as a speculative store of value, and few use it to pay for things." },
    { k: "stable", t: "Stablecoin", s: "USDT, USDC", c: COL.rose, ico: "$",
      issuer: "A private company", ledger: "Public blockchain", stable: "Pegged, usually to the US dollar", ex: "USDT (Tether), USDC (Circle)",
      d: "A private company promises that one token is worth one US dollar and backs that promise with reserves. Stablecoins move on public blockchains, so anyone with a phone can hold dollars without a US bank account. That is what makes them both useful and a concern for central banks in emerging economies." },
    { k: "rcbdc", t: "Retail CBDC", s: "e-rupee, e-CNY", c: COL.teal, ico: "e₹",
      issuer: "The central bank, for the public", ledger: "Ledger run by or for the central bank", stable: "Yes, it is the national currency", ex: "Retail e-rupee, China's e-CNY",
      d: "A digital banknote. It is a direct claim on the central bank, so it carries no risk that a bank fails. Because it is the national currency, it does nothing by itself to reduce dependence on the dollar at home. Its effects come from design choices such as interest, holding limits and privacy." },
    { k: "wcbdc", t: "Wholesale CBDC and tokenised deposits", s: "mBridge, deposit tokens", c: COL.plum, ico: "⇄",
      issuer: "Central banks (wholesale CBDC) or commercial banks (deposit tokens)", ledger: "Permissioned ledgers", stable: "Yes", ex: "Wholesale e-rupee, mBridge, JPMorgan's Kinexys",
      d: "These are for banks and large institutions settling big payments. They matter most for cross-border payments, where several central banks can settle directly on a shared platform without correspondent banks. Who governs such a platform, and who can be suspended from it, becomes a geopolitical question." }
  ];
  $("#types").innerHTML = types.map((t, i) => `<div class="type${i === 2 ? " on" : ""}" data-k="${t.k}"><div class="ico" style="background:${t.c}22;color:${t.c};font-weight:700">${t.ico}</div><div class="ttl">${t.t}</div><div class="sub">${t.s}</div></div>`).join("");
  const show = k => {
    const t = types.find(x => x.k === k);
    $$(".type").forEach(x => x.classList.toggle("on", x.dataset.k === k));
    $("#type-detail").innerHTML = `<div class="grid g2"><div><h3>${t.t}</h3><p>${t.d}</p></div><table class="tbl"><tr><th>Who issues it</th><td>${t.issuer}</td></tr><tr><th>Where it is recorded</th><td>${t.ledger}</td></tr><tr><th>Stable value?</th><td>${t.stable}</td></tr><tr><th>Examples</th><td>${t.ex}</td></tr></table></div>`;
  };
  $$(".type").forEach(x => x.addEventListener("click", () => show(x.dataset.k)));
  show("stable");

  // journey diagram
  const steps = [
    ["Create", "Mining, minting or issuing", "basics"], ["Record", "Blocks and consensus", "basics"], ["Hold", "Wallets and custody", "basics"],
    ["Price and trade", "Exchanges and markets", "risk"], ["Pay", "Payments and remittances", "pay"], ["Save", "Digital dollars in savings", "dollar"], ["Respond", "Regulation, CBDC, diplomacy", "south"]
  ];
  const W = 1180, H = 150, bw = 148, gap = (W - 40 - bw * steps.length) / (steps.length - 1);
  let svg = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto"><defs><marker id="jarr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c9b6bd"/></marker></defs>`;
  steps.forEach((s, i) => {
    const x = 20 + i * (bw + gap), y = 30;
    const fill = i < 3 ? "#fcfaf7" : i < 6 ? "#fbf3f6" : "#f4f9f8";
    svg += `<g style="cursor:pointer" data-goto="${s[2]}"><rect x="${x}" y="${y}" width="${bw}" height="70" rx="10" fill="${fill}" stroke="#e3d9dc"/><text x="${x + bw / 2}" y="${y + 30}" text-anchor="middle" font-size="14" font-weight="600" fill="#30343f" font-family="Source Serif 4, Georgia, serif">${s[0]}</text><text x="${x + bw / 2}" y="${y + 50}" text-anchor="middle" font-size="11" fill="#7a7f8c">${s[1]}</text></g>`;
    if (i < steps.length - 1) svg += `<line x1="${x + bw + 4}" y1="${y + 35}" x2="${x + bw + gap - 4}" y2="${y + 35}" stroke="#c9b6bd" stroke-width="1.5" marker-end="url(#jarr)"/>`;
  });
  svg += `<text x="20" y="128" font-size="11" fill="#7a7f8c">Microeconomic questions dominate the early stages, macro and monetary questions the later ones. The "Policy by stage" tab goes through every stage with all three lenses.</text></svg>`;
  $("#journey").innerHTML = svg;
}

/* =========================================================
   02 BASICS
   ========================================================= */
function renderBasics(){
  const blocks = [
    { data: "Asha pays Ravi 50 USDT", nonce: 0 },
    { data: "Ravi pays Meena 20 USDT", nonce: 0 },
    { data: "Meena pays Kumar 5 USDT", nonce: 0 }
  ];
  const diff = () => +$("#bc-diff").value;
  const hashOf = (i, prev) => C.sha256(`${i + 1}|${blocks[i].nonce}|${blocks[i].data}|${prev}`);
  function mineSync(i, prev){
    const z = "0".repeat(diff());
    let n = 0;
    while (n < 3000000){ const h = C.sha256(`${i + 1}|${n}|${blocks[i].data}|${prev}`); if (h.startsWith(z)){ blocks[i].nonce = n; return; } n++; }
  }
  function initChain(){ let prev = "0".repeat(64); blocks.forEach((b, i) => { mineSync(i, prev); prev = hashOf(i, prev); }); }
  function draw(){
    const z = "0".repeat(diff());
    let prev = "0".repeat(64), broken = -1;
    const html = blocks.map((b, i) => {
      const h = hashOf(i, prev);
      const ok = h.startsWith(z) && broken < 0;
      if (!h.startsWith(z) && broken < 0) broken = i;
      const valid = broken < 0 || broken > i ? true : false;
      const out = `<div class="block ${valid ? "" : "bad"}" data-i="${i}">
        <div class="bh"><b>Block ${i + 1}</b><span class="pill ${valid ? "green" : "red"}">${valid ? "valid" : "invalid"}</span></div>
        <div class="field">Data</div><textarea rows="2" data-i="${i}">${b.data}</textarea>
        <div class="field">Nonce (the number miners search for)</div><input type="number" value="${b.nonce}" data-n="${i}">
        <div class="field">Previous block's hash</div><div class="hash">${prev.slice(0, 32)}…</div>
        <div class="field">This block's hash</div><div class="hash own">${h.replace(/^(0+)/, '<span class="z">$1</span>')}</div>
        <div class="btn-row" style="margin-top:8px"><button class="btn" data-mine="${i}">Mine</button></div>
        ${i < 2 ? '<div class="arrow"></div>' : ""}</div>`;
      prev = h;
      return out;
    }).join("");
    $("#chainlab").innerHTML = html;
    $$("#chainlab textarea").forEach(t => t.addEventListener("input", () => { blocks[+t.dataset.i].data = t.value; drawKeepFocus(t); }));
    $$("#chainlab input[data-n]").forEach(t => t.addEventListener("change", () => { blocks[+t.dataset.n].nonce = +t.value || 0; draw(); }));
    $$("#chainlab [data-mine]").forEach(b => b.addEventListener("click", () => mine(+b.dataset.mine)));
    const msg = $("#bc-msg");
    if (broken < 0){ msg.className = "verdict good mt"; msg.innerHTML = "All three blocks are valid. Try editing the text in Block 1, then watch the blocks after it."; }
    else { msg.className = "verdict bad mt"; msg.innerHTML = `<b>Block ${broken + 1} is no longer valid</b>, and every block after it fails too, because each block includes the hash of the one before. To make the chain valid again you have to mine block ${broken + 1} again, and then every later block. On Bitcoin, an attacker would need to redo all that work faster than the rest of the network keeps adding blocks. That is what makes the record so difficult to rewrite.`; }
  }
  function drawKeepFocus(t){
    const i = t.dataset.i, pos = t.selectionStart; draw();
    const nt = $(`#chainlab textarea[data-i="${i}"]`); nt.focus(); nt.selectionStart = nt.selectionEnd = pos;
  }
  function mine(i){
    let prev = "0".repeat(64);
    for (let k = 0; k < i; k++) prev = hashOf(k, prev);
    const z = "0".repeat(diff());
    const btn = $(`[data-mine="${i}"]`); btn.textContent = "Mining…"; btn.disabled = true;
    let n = 0;
    const t0 = performance.now();
    function chunk(){
      for (let k = 0; k < 4000; k++, n++){
        const h = C.sha256(`${i + 1}|${n}|${blocks[i].data}|${prev}`);
        if (h.startsWith(z)){ blocks[i].nonce = n; draw(); const ms = Math.round(performance.now() - t0); $("#bc-msg").innerHTML += `<br><span class="small">Block ${i + 1} mined after ${n.toLocaleString()} tries in ${ms} ms.</span>`; return; }
      }
      blocks[i].nonce = n; const inp = $(`input[data-n="${i}"]`); if (inp) inp.value = n;
      setTimeout(chunk, 0);
    }
    chunk();
  }
  $("#bc-diff").addEventListener("change", () => { initChain(); draw(); });
  $("#bc-reset").addEventListener("click", () => { blocks[0].data = "Asha pays Ravi 50 USDT"; blocks[1].data = "Ravi pays Meena 20 USDT"; blocks[2].data = "Meena pays Kumar 5 USDT"; initChain(); draw(); });
  initChain(); draw();

  // life of a payment
  const ps = [
    ["Enter", "You open a wallet app and enter your friend's address and the amount, say 50 USDT."],
    ["Sign", "The app signs the transaction with your private key. The signature proves you own the coins without revealing the key."],
    ["Broadcast", "The app sends the signed transaction to the network, where it waits with other pending transactions."],
    ["Include", "A validator checks your signature and balance and includes the payment in a new block. On Tron or Ethereum this takes seconds."],
    ["Confirm", "Other nodes accept the block. Your friend's balance updates on every copy of the ledger around the world."],
    ["Settle", "Each new block on top makes the payment more difficult to reverse. Exchanges wait for a set number of these confirmations before crediting funds. If your friend wants rupees, the next step is selling USDT on an exchange or to another person, which is where fees, spreads and taxes come in."]
  ];
  $("#pay-steps").innerHTML = ps.map((p, i) => `<div class="step" data-s="${i}"><div class="sn">Step ${i + 1}</div><b>${p[0]}</b></div>`).join("");
  let cur = -1, timer = null;
  const go = i => { cur = i; $$("#pay-steps .step").forEach((s, k) => s.classList.toggle("on", k <= i)); $("#pay-text").innerHTML = `<b>Step ${i + 1}: ${ps[i][0]}.</b> ${ps[i][1]}`; };
  go(0);
  $("#pay-next").addEventListener("click", () => go((cur + 1) % ps.length));
  $("#pay-play").addEventListener("click", () => { clearInterval(timer); go(0); timer = setInterval(() => { if (cur >= ps.length - 1){ clearInterval(timer); return; } go(cur + 1); }, 2200); });
  $$("#pay-steps .step").forEach(s => s.addEventListener("click", () => go(+s.dataset.s)));

  // wallets
  const sits = [
    { k: "phone", t: "You lose your phone", c: ["You reset your password and log in on a new phone. The exchange still holds your coins.", "green"], s: ["If you wrote down your seed phrase, you restore the wallet on a new phone. If you did not, the coins are gone for good. No helpdesk can recover them.", "red"] },
    { k: "hack", t: "The exchange gets hacked", c: ["You depend on the exchange's response. CoinDCX absorbed its $44 million loss in 2025. WazirX users waited over a year after the 2024 theft while a Singapore court approved a restructuring.", "amber"], s: ["Your coins sit in your own wallet, so an exchange hack does not touch them.", "green"] },
    { k: "reg", t: "A regulator asks for records", c: ["The exchange has your KYC details and transaction history and reports to FIU-IND. Regulators can trace your activity.", "teal"], s: ["No firm stands between you and the network. FATF calls these unhosted wallets, and they are the toughest gap in anti-money-laundering rules.", "amber"] },
    { k: "scam", t: "You fall for a scam", c: ["The exchange may spot suspicious transfers and freeze them if you report quickly.", "amber"], s: ["Once you sign a transaction, nobody can reverse it. The only hope is that the stablecoin issuer freezes the thief's address.", "red"] }
  ];
  $("#wallet-seg").innerHTML = sits.map((s, i) => `<button class="${i === 0 ? "on" : ""}" data-w="${s.k}">${s.t}</button>`).join("");
  const showW = k => {
    const s = sits.find(x => x.k === k);
    $$("#wallet-seg button").forEach(b => b.classList.toggle("on", b.dataset.w === k));
    $("#wallet-out").innerHTML = `<div class="verdict ${s.c[1] === "green" ? "good" : s.c[1] === "red" ? "bad" : s.c[1] === "teal" ? "info" : "mid"}"><b>Exchange account (custodial)</b><br>${s.c[0]}</div><div class="verdict ${s.s[1] === "green" ? "good" : s.s[1] === "red" ? "bad" : "mid"}"><b>Own wallet (self-custody)</b><br>${s.s[0]}</div>`;
  };
  $$("#wallet-seg button").forEach(b => b.addEventListener("click", () => showW(b.dataset.w)));
  showW("phone");
}

/* =========================================================
   03 STABLECOINS
   ========================================================= */
function renderStable(){
  C.hbar($("#stable-mini"), { items: D.topStablecoins.items.slice(0, 5).map((d, i) => ({ label: d[0], value: d[1], color: i === 0 ? COL.rose : i === 1 ? COL.slate : COL.muted })), fmt: v => "$" + v.toFixed(1) + " bn", labelW: 120, rowH: 24 });
  const sp = D.stablecoinSupply.points;
  C.line($("#ch-supply"), { labels: sp.map(p => p[0]), series: [{ name: "Supply", color: COL.rose, values: sp.map(p => p[1]), area: true, dots: true }], yMin: 0, yFmt: v => "$" + Math.round(v), height: 220, tipFmt: v => "$" + v + " bn" });
  $("#supply-src").innerHTML = "Points from " + sp.map(p => link(p[3], p[2] + " (" + p[0] + ")")).join("; ") + ".";
  C.hbar($("#ch-chains"), { items: D.chains.items.map((d, i) => ({ label: d[0], value: d[1], color: i < 2 ? COL.teal : "#9cc3bf" })), fmt: v => "$" + v.toFixed(1), labelW: 110 });

  $("#stable-types").innerHTML = `<tr><th>Type</th><th>Holds its value through</th><th>Example</th></tr>
  <tr><td>Fiat-backed</td><td>Cash and short-term government debt</td><td>USDT, USDC, PYUSD</td></tr>
  <tr><td>Crypto-backed</td><td>Extra crypto locked in smart contracts</td><td>Sky's USDS</td></tr>
  <tr><td>Synthetic</td><td>Crypto plus an offsetting short position</td><td>Ethena's USDe</td></tr>
  <tr><td>Algorithmic</td><td>Trading incentives with little reserve</td><td>TerraUSD (collapsed May 2022)</td></tr>
  <tr><td>Commodity-backed</td><td>Gold or other commodities</td><td>XAUT, PAXG</td></tr>`;

  // ---- run lab ----
  const ctr = $("#run-controls");
  const P = {};
  const defs = [
    ["liquid", "Reserves you can pay out today", 0.5, 1, 0.01, 0.85, v => pct(v), "Cash and Treasury bills that can be handed over at full value on the day."],
    ["haircut", "Loss when selling the rest in a hurry", 0, 0.9, 0.01, 0.15, v => pct(v), "The fire-sale discount on less liquid assets, such as bank deposits at a troubled bank or longer bonds."],
    ["cushion", "Issuer's own capital", 0, 0.05, 0.001, 0.005, v => pct(v, 1), "Extra assets above the value of tokens, as a share of tokens."],
    ["shock", "First-day redemptions after bad news", 0, 0.4, 0.01, 0.10, v => pct(v), "Share of tokens returned on day one. This shock fades by half each day."],
    ["panic", "How strongly holders react to a discount", 0, 10, 0.1, 3, v => num(v, 1), "Higher values mean holders rush to redeem as soon as the price slips below $1."],
    ["transparency", "Quality of reserve disclosure", 0, 1, 0.05, 0.5, v => pct(v), "Daily, audited disclosure calms holders. Zero means holders know nothing."],
    ["doubt", "Bad news about the less liquid assets", 0, 1, 0.05, 0.3, v => pct(v), "How much the market already marks down those assets, before any sale."],
    ["backstopDay", "Public backstop arrives on day", 0, 30, 1, 0, v => v === 0 ? "never" : "day " + v, "From this day the issuer can borrow against its assets at a small haircut, as when US authorities guaranteed SVB's deposits in March 2023."]
  ];
  const presetsEl = $("#run-presets");
  defs.forEach(d => { P[d[0]] = slider(ctr, { id: "run-" + d[0], label: d[1], min: d[2], max: d[3], step: d[4], value: d[5], fmt: d[6], hint: d[7], onInput: () => { clearPresetHighlight("run-presets"); runAll(); } }); });
  const presets = [
    { name: "Custom", v: { liquid: .85, haircut: .15, cushion: .005, shock: .10, panic: 3, transparency: .5, doubt: .3, backstopDay: 0 } },
    { name: "Treasury bills only", v: { liquid: 1, haircut: .02, cushion: .005, shock: .15, panic: 3, transparency: .8, doubt: 0, backstopDay: 0 },
      note: "A coin backed only by cash and short-term Treasury bills, as the US GENIUS Act and EU MiCA now require. Even a 15% first-day run passes through without a discount." },
    { name: "USDC, March 2023", v: { liquid: .92, haircut: .90, cushion: .005, shock: .08, panic: 4, transparency: .6, doubt: 1, backstopDay: 3 },
      note: "Circle disclosed that about $3.3 billion of USDC's roughly $40 billion reserves sat at Silicon Valley Bank when it failed. USDC traded as low as about 88 cents over that weekend, then recovered once US authorities guaranteed SVB's deposits. The preset uses a 90% haircut because, over that weekend, holders could not tell how much of the SVB money would come back." },
    { name: "TerraUSD, May 2022", v: { liquid: .05, haircut: .8, cushion: 0, shock: .2, panic: 8, transparency: .2, doubt: 1, backstopDay: 0 },
      note: "TerraUSD held almost no safe reserves and relied on its sister token LUNA. When holders ran, LUNA's value collapsed with it, and tens of billions of dollars disappeared within days." }
  ];
  presetRow(presetsEl, presets, p => { Object.keys(p.v).forEach(k => P[k].set(p.v[k])); runAll(p.note); });
  ctr.insertBefore(presetsEl, ctr.children[1]);

  const sfdHTML = () => `<svg viewBox="0 -14 760 264">
    <defs><marker id="ra" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#6e7d99"/></marker></defs>
    <g class="stock"><rect x="40" y="40" width="160" height="90" rx="6"/><rect class="fill" id="sf-T" x="41" y="129" width="158" height="0" fill="#f5e7ec"/><text class="lbl" x="120" y="62" text-anchor="middle">Tokens outstanding</text><text class="sub" id="sf-Tv" x="120" y="80" text-anchor="middle"></text></g>
    <g class="stock"><rect x="320" y="20" width="160" height="80" rx="6"/><rect class="fill" id="sf-L" x="321" y="99" width="158" height="0" fill="#e3f0ee"/><text class="lbl" x="400" y="42" text-anchor="middle">Liquid reserves</text><text class="sub" id="sf-Lv" x="400" y="60" text-anchor="middle"></text></g>
    <g class="stock"><rect x="320" y="140" width="160" height="80" rx="6"/><rect class="fill" id="sf-I" x="321" y="219" width="158" height="0" fill="#f7eedf"/><text class="lbl" x="400" y="162" text-anchor="middle">Less liquid reserves</text><text class="sub" id="sf-Iv" x="400" y="180" text-anchor="middle"></text></g>
    <path class="flow anim" id="sf-f1" d="M480 60 H620" marker-end="url(#ra)"/><circle class="valve" cx="550" cy="60" r="9"/><text class="sub" x="550" y="44" text-anchor="middle">pay redemptions at $1</text>
    <path class="flow anim" id="sf-f2" d="M480 180 H620" marker-end="url(#ra)"/><circle class="valve" cx="550" cy="180" r="9"/><text class="sub" x="550" y="205" text-anchor="middle">fire sale at a discount</text>
    <text class="lbl" x="690" y="124" text-anchor="middle">Holders</text><text class="sub" x="690" y="140" text-anchor="middle">cash out</text>
    <path class="flow" d="M200 85 C 250 85, 270 60, 318 60" stroke-dasharray="2 3"/>
    <circle class="aux" cx="120" cy="190" r="22"/><text class="lbl" x="120" y="194" text-anchor="middle" font-size="11">Price</text><text class="sub" id="sf-p" x="120" y="232" text-anchor="middle"></text>
    <circle class="aux" cx="230" cy="200" r="20"/><text class="sub" x="230" y="203" text-anchor="middle" fill="#30343f">Panic</text>
    <path class="link" d="M142 190 L210 197"/><path class="link" d="M230 180 C 230 120, 210 110, 200 100" marker-end="url(#ra)"/>
    <text class="sub" x="40" y="0">Redemptions drain tokens and reserves together. A price below $1 feeds panic, and panic feeds redemptions.</text>
  </svg>`;
  $("#run-sfd").innerHTML = sfdHTML();
  C.legend($("#run-legend"), [{ name: "Tokens outstanding", color: COL.rose }, { name: "Liquid reserves", color: COL.teal }, { name: "Less liquid reserves", color: COL.gold }]);

  let res = null, anim = null, lastNote = "";
  function params(){ const o = {}; Object.keys(P).forEach(k => o[k] = P[k].get()); return o; }
  function drawUpTo(d){
    const cut = arr => arr.map((v, i) => i <= d ? v : null);
    const labels = res.day.map(x => "Day " + x);
    C.line($("#run-price"), { labels, series: [{ name: "Price", color: COL.rose, values: cut(res.price), width: 2.4 }], yMin: Math.max(0, Math.min(0.98, Math.floor(res.minPrice * 100) / 100 - 0.01)), yMax: 1.01, yFmt: v => "$" + v.toFixed(2), refLines: [{ y: 1, label: "$1 peg", color: "#a8a29a" }], height: 200, animate: false, markers: P.backstopDay.get() > 0 ? [{ i: P.backstopDay.get(), label: "backstop" }] : [] });
    C.line($("#run-stocks"), { labels, series: [{ name: "Tokens", color: COL.rose, values: cut(res.tokens) }, { name: "Liquid reserves", color: COL.teal, values: cut(res.liquid) }, { name: "Less liquid reserves", color: COL.gold, values: cut(res.illiquid) }], yMin: 0, yMax: 105, yFmt: v => Math.round(v), height: 200, animate: false });
    $("#run-day").textContent = "Day " + d;
    const T = res.tokens[d], L = res.liquid[d], I = res.illiquid[d];
    const setFill = (id, v, max, h, y0) => { const hh = Math.max(0, Math.min(1, v / max)) * h; const r = $(id); r.setAttribute("height", hh); r.setAttribute("y", y0 - hh); };
    setFill("#sf-T", T, 100, 88, 129); setFill("#sf-L", L, 100, 78, 99); setFill("#sf-I", I, 50, 78, 219);
    $("#sf-Tv").textContent = T.toFixed(1); $("#sf-Lv").textContent = L.toFixed(1); $("#sf-Iv").textContent = I.toFixed(1);
    $("#sf-p").textContent = "$" + res.price[d].toFixed(3);
  }
  function runAll(note){
    if (note !== undefined) lastNote = note || "";
    else lastNote = "";
    res = M.stablecoinRun(params());
    STATE.run = res; STATE.runP = params();
    drawUpTo(30);
    $("#run-readout").innerHTML = `<div class="r"><div class="k">Lowest price</div><div class="n">$${res.minPrice.toFixed(3)}</div></div><div class="r"><div class="k">Day of lowest price</div><div class="n">${res.minDay}</div></div><div class="r"><div class="k">Tokens redeemed in 30 days</div><div class="n">${pct(res.redeemedShare)}</div></div><div class="r"><div class="k">Price on day 30</div><div class="n">$${res.finalPrice.toFixed(3)}</div></div>`;
    const v = res.verdict;
    $("#run-verdict").innerHTML = `<div class="verdict ${v === "held" ? "good" : v === "wobbled" ? "mid" : "bad"}"><b>${v === "held" ? "The peg held." : v === "wobbled" ? "The peg wobbled but held within 3 cents." : res.finalPrice >= 0.995 ? "The peg broke, then recovered." : "The peg broke."}</b> ${lastNote}</div>`;
    narrate();
  }
  function narrate(){
    const p = params(), r = res;
    let t = "";
    if (p.liquid >= 0.98) t += `<p>Almost all reserves can be paid out on the day, so every redemption gets exactly $1 and the remaining holders have no reason to worry. This is the logic behind the US GENIUS Act and the EU's MiCA, which require reserves in cash and short-term government debt.</p>`;
    else t += `<p>About ${pct(1 - p.liquid)} of reserves cannot be paid out quickly. Early redeemers get paid from the liquid part at $1. As that part shrinks, the market starts to price in a fire sale of the rest, and the price slips below $1.</p>`;
    if (r.verdict === "broke") t += `<p>Here the slip set off a spiral. A lower price made more holders redeem, which drained the liquid reserves faster and forced sales at a ${pct(p.haircut)} discount. Douglas Diamond and Philip Dybvig showed in ${link("https://doi.org/10.1086/261155", "1983")} that such runs can become self-fulfilling: once holders expect others to run, it pays each of them to run first, even when the issuer would have been solvent if everyone had waited.</p>` + (p.backstopDay > 0 && r.finalPrice >= 0.995 ? `<p>The backstop on day ${p.backstopDay} ended the run. Once the issuer could borrow against its less liquid assets, holders no longer needed to race each other, and the price returned to $1.</p>` : "");
    else if (r.verdict === "wobbled") t += `<p>The price dipped to $${r.minPrice.toFixed(3)} but the run burned out before reserves ran dry. ${p.backstopDay > 0 ? "The backstop on day " + p.backstopDay + " mattered: once the issuer could borrow against its less liquid assets, the market stopped pricing a fire sale and the price returned to $1." : "Good disclosure and a small shock kept panic in check."}</p>`;
    else t += `<p>The run passed without a discount. Holders who redeemed got $1, and the rest saw no reason to follow.</p>`;
    t += `<p><b>What drives the result.</b> Try raising the panic setting while lowering disclosure, and the same reserves that held before will break. Then add a backstop and watch the price recover. Gary Gorton and Jeffery Zhang argue in ${link("https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3888752", "Taming Wildcat Stablecoins")} that private money stays at par only when holders accept it without asking questions, which usually needs public backing or bank-style rules.</p>`;
    t += `<p><b>Why this matters for emerging economies.</b> Families who hold USDT have no deposit insurance and no access to their own central bank as lender of last resort. If a large dollar stablecoin breaks, the losses land on households, and a run on a large issuer would also force sales of US Treasury bills, which affects borrowing costs everywhere. The BIS argues in its ${link("https://www.bis.org/publ/arpdf/ar2025e3.htm", "2025 Annual Economic Report")} that stablecoins fall short of the standards for sound money for exactly these reasons.</p>`;
    $("#run-narr").innerHTML = t;
  }
  $("#run-method").innerHTML = `
    <p>The model follows one stablecoin for 30 days. It tracks three stocks: tokens outstanding (starting at 100), liquid reserves and less liquid reserves. Their starting sizes come from your settings.</p>
    <p><b>Step 1: how many holders redeem today.</b></p>
    <div class="formula">r<sub>t</sub> = 0.002 + shock × 0.5<sup>t−1</sup> + k × (1 − disclosure) × (1 − p<sub>t−1</sub>) + 0.02 × k × (1 − disclosure) × drain</div>
    <p>The first term, 0.2% a day, is normal business. The shock fades by half each day, a simple way to capture news that loses force. The third term is the run itself: the further the price fell below $1 yesterday (1 − p), the more holders redeem today, scaled by panic (k) and damped by disclosure. The last term adds a small effect from watching the liquid buffer drain, active once more than 30% of it is gone.</p>
    <p><b>Step 2: how redemptions get paid.</b> The issuer pays from liquid reserves at $1 first. When those run out, it sells less liquid assets at a discount h, so each dollar paid costs 1/(1 − h) of assets. This first-come, first-served order is the assumption in Diamond and Dybvig's model, and it is what makes running first worth it.</p>
    <p><b>Step 3: the price.</b></p>
    <div class="formula">p<sub>t</sub> = min(1, [L + I × (1 − h × q)] / T)</div>
    <p>The market values each token at what the remaining assets could pay out. Less liquid assets count at full value while the liquid buffer is full, and at fire-sale value as it empties: q is the larger of the share of the liquid buffer already used and the "bad news" setting. A backstop lowers the haircut to 2% and removes the bad-news markdown, because the issuer can borrow against its assets instead of selling them.</p>
    <table class="tbl"><tr><th>Coefficient</th><th>Value</th><th>Why</th></tr>
    <tr><td>Normal daily redemptions</td><td class="num">0.2%</td><td>A quiet background rate; changing it barely affects results.</td></tr>
    <tr><td>Shock decay</td><td class="num">50% a day</td><td>News-driven redemptions in the USDC and Terra episodes peaked within a day or two.</td></tr>
    <tr><td>Backstop haircut</td><td class="num">2%</td><td>Typical of central bank lending against high-quality collateral.</td></tr>
    <tr><td>Daily redemption cap</td><td class="num">50%</td><td>Keeps the model stable; Terra saw the largest share of its supply leave within days.</td></tr></table>
    <p class="small">USDC case: Circle disclosed about $3.3 billion of reserves at Silicon Valley Bank, about 8% of USDC then in circulation, hence 92% liquid. The model is illustrative and is calibrated to reproduce the shape of these episodes, not their exact prices.</p>`;

  // play
  function play(){
    clearInterval(anim);
    let d = 0;
    drawUpTo(0);
    anim = setInterval(() => { d++; drawUpTo(d); if (d >= 30) clearInterval(anim); }, 140);
  }
  $("#run-play").addEventListener("click", play);
  $("#run-stop").addEventListener("click", () => { clearInterval(anim); drawUpTo(30); });
  runAll("");
}

/* =========================================================
   04 PAYMENTS
   ========================================================= */
function renderPay(){
  const ctr = $("#rem-controls");
  ctr.innerHTML = `<h4>Your transfer</h4>`;
  let dest = "tds", countTDS = true;
  const amt = slider(ctr, { id: "rem-amt", label: "Amount sent (US$)", min: 50, max: 2000, step: 10, value: 500, fmt: v => "$" + v, onInput: run });
  const destWrap = document.createElement("div"); destWrap.className = "ctrl";
  destWrap.innerHTML = `<label>Receiving country's tax on selling crypto</label><div class="seg" id="rem-dest"><button class="on" data-d="tds">1% TDS (as in India)</button><button data-d="none">No transaction tax</button></div>`;
  ctr.appendChild(destWrap);
  $$("#rem-dest button").forEach(b => b.addEventListener("click", () => { $$("#rem-dest button").forEach(x => x.classList.remove("on")); b.classList.add("on"); dest = b.dataset.d; run(); }));
  const tg = document.createElement("label"); tg.className = "toggle"; tg.innerHTML = `<input type="checkbox" id="rem-tds" checked> Count the TDS as a cost`;
  ctr.appendChild(tg);
  $("#rem-tds").addEventListener("change", e => { countTDS = e.target.checked; run(); });
  const fees = [
    { name: "Bank wire", color: COL.slate, fees: [{ name: "Fixed fee", fixed: 20 }, { name: "FX margin", pct: 2.5 }] },
    { name: "Digital transfer firm", color: COL.teal, fees: [{ name: "Fixed fee", fixed: 3 }, { name: "FX margin", pct: 1.0 }] },
    { name: "Stablecoin route", color: COL.rose, fees: [{ name: "Buy USDT (on-ramp)", pct: 0.6 }, { name: "Network fee", fixed: 1 }, { name: "Sell USDT for local currency", pct: 0.6 }, { name: "Gap vs official rate", pct: 1.0 }, { name: "TDS on sale", pct: 1.0, kind: "tds" }] },
    { name: "CBDC corridor (pilot)", color: COL.plum, fees: [{ name: "Fixed fee", fixed: 0.5 }, { name: "FX margin", pct: 0.3 }] }
  ];
  const feeBox = document.createElement("div");
  feeBox.innerHTML = `<h4 style="margin-top:14px">Fees by channel</h4><p class="hint small">Edit any number. Fixed fees in US$, the rest as % of the amount.</p>`;
  fees.forEach((ch, i) => {
    const d = document.createElement("div"); d.style.marginBottom = "10px";
    d.innerHTML = `<div style="font-size:12.5px;font-weight:600;color:${ch.color}">${ch.name}</div>` + ch.fees.map((f, j) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:4px"><span class="small">${f.name}</span><input type="number" step="0.1" style="width:72px" data-ch="${i}" data-f="${j}" value="${f.fixed != null ? f.fixed : f.pct}"><span class="small" style="width:20px">${f.fixed != null ? "$" : "%"}</span></div>`).join("");
    feeBox.appendChild(d);
  });
  ctr.appendChild(feeBox);
  $$("#rem-controls input[data-ch]").forEach(inp => inp.addEventListener("input", () => {
    const f = fees[+inp.dataset.ch].fees[+inp.dataset.f];
    if (f.fixed != null) f.fixed = +inp.value || 0; else f.pct = +inp.value || 0;
    run();
  }));
  C.legend($("#rem-legend2"), fees.map(f => ({ name: f.name, color: f.color })));
  C.legend($("#rem-legend"), [{ name: "World Bank global average, $200 (6.49%)", color: COL.gold }, { name: "South Asia average (4.80%)", color: COL.teal }, { name: "UN target (3%)", color: COL.green }]);

  function chans(){
    return fees.map(ch => ({ ...ch, fees: ch.fees.filter(f => !(f.kind === "tds" && dest !== "tds")) }));
  }
  function run(){
    const a = amt.get();
    const rows = M.remittance(a, chans(), { countTDS });
    STATE.remit = { amount: a, dest, rows };
    C.vbar($("#rem-bars"), { labels: rows.map(r => r.name), colors: rows.map(r => r.color), series: [{ name: "Cost", color: COL.rose, values: rows.map(r => +r.pct.toFixed(2)) }], fmt: v => (+v).toFixed(1) + "%", refLines: [{ y: 6.49, label: "global avg", color: COL.gold }, { y: 4.8, label: "South Asia", color: COL.teal }, { y: 3, label: "UN target", color: COL.green }], height: 230 });
    // curve
    const amounts = []; for (let x = 100; x <= 2000; x += 50) amounts.push(x);
    const series = chans().map(ch => ({ name: ch.name, color: ch.color, values: amounts.map(x => +M.remittance(x, [ch], { countTDS })[0].pct.toFixed(2)) }));
    C.line($("#rem-curve"), { labels: amounts.map(x => "$" + x), series: series.map(z => ({ ...z, values: z.values.map(v => Math.min(v, 25)) })), yMin: 0, yMax: 25, tickEvery: 6, yFmt: v => v.toFixed(0) + "%", refLines: [{ y: 3, label: "UN target 3%", color: COL.green }], height: 220, tipFmt: v => v.toFixed(2) + "%" });
    const best = rows.slice().sort((x, y) => x.pct - y.pct)[0];
    const sc = rows.find(r => r.name === "Stablecoin route");
    $("#rem-note").textContent = `Sending $${a}`;
    let t = `<p>For $${a} sent home, the cheapest channel with these fees is the <b>${best.name}</b> at ${best.pct.toFixed(2)}%, so the family receives about $${best.received.toFixed(0)} in value. The stablecoin route costs ${sc.pct.toFixed(2)}%.</p>`;
    t += `<table class="tbl"><tr><th>Channel</th><th>Cost breakdown</th><th class="num">Total</th><th class="num">Received</th></tr>${rows.map(r => `<tr><td style="color:${r.color};font-weight:600">${r.name}</td><td>${r.parts.map(p => `${p.name}: $${p.cost.toFixed(2)}${p.kind === "tds" && !countTDS ? " (not counted)" : ""}`).join("<br>")}</td><td class="num">${r.pct.toFixed(2)}%</td><td class="num">$${r.received.toFixed(2)}</td></tr>`).join("")}</table>`;
    if (dest === "tds") t += `<p>A TDS on selling crypto, such as India's 1%, is a tax deducted at source that the recipient can claim back against tax due when filing a return. For a family that pays little or no income tax, it ties up money for months and many never claim it, which is why the calculator lets you count it as a cost. A tax on gains matters little here, since a stablecoin bought and sold within a day barely changes in value.</p>`;
    else t += `<p>Without a transaction tax the stablecoin route gets cheaper, but in many countries recipients have no licensed exchange to sell on. They use unregulated or offshore platforms and have no consumer protection if something goes wrong.</p>`;
    t += `<p><b>The bigger picture.</b> Remittances support the balance of payments of most receiving countries. When a family converts the money into local currency through a bank, the dollars flow into the formal system and, in part, into central bank reserves. When the money arrives as USDT and the family keeps it, or sells it to another person who wants dollars, those dollars never reach the banking system, and the central bank loses part of a dependable inflow.</p>`;
    $("#rem-narr").innerHTML = t;
  }
  $("#rem-method").innerHTML = `<p>For each channel the calculator adds up fixed fees and percentage charges:</p>
    <div class="formula">cost % = (fixed fees + amount × Σ percentage charges) ÷ amount × 100</div>
    <p>The default values sit within ranges that the World Bank's ${link(D.remitCosts.source.url, "Remittance Prices Worldwide")} survey reports. In early 2025, digital-only transfer firms averaged 3.55% and the global average for $200 was 6.49%. Stablecoin costs come from typical on-ramp fees, Tron network fees of about a dollar, exchange spreads, and the gap between peer-to-peer USDT prices and the official exchange rate, which can go either way. The CBDC corridor shows what pilots such as mBridge aim for. It does not describe a live service for India or Sri Lanka.</p>
    <p>Because fixed fees do not scale, the cost as a percentage falls as the amount rises. The curve shows this clearly: a $20 bank fee is 10% of a $200 transfer but only 1% of a $2,000 one.</p>`;
  run();
}

/* =========================================================
   05 DOLLARISATION LAB
   ========================================================= */
function renderDollar(){
  const ctr = $("#dol-controls");
  const presetsEl = $("#dol-presets");
  const P = {};
  const defs = [
    ["dep", "Expected depreciation of local currency (% a year)", 0, 50, 0.5, 3, v => num(v, 1) + "%", "What people expect to gain each year by holding dollars instead."],
    ["infl", "Inflation gap with the US (points)", 0, 50, 0.5, 2, v => num(v, 1), "Higher local inflation erodes rupee savings."],
    ["rr", "Real interest rate on local deposits (%)", -10, 6, 0.25, 1.5, v => num(v, 2) + "%", "Deposit rate minus inflation: the reward for staying in local currency."],
    ["access", "Ease of buying dollar tokens", 0, 1, 0.05, 0.5, v => pct(v), "Apps, peer-to-peer markets, on-ramps that accept UPI or bank transfers."],
    ["enforce", "Enforcement on exchanges and peer-to-peer trades", 0, 1, 0.05, 0.4, v => pct(v), "Licensing, KYC, travel rule, monitoring of P2P trading."],
    ["stress", "Stress in local banks", 0, 1, 0.05, 0.1, v => pct(v), "Fear of bank failures or deposit freezes."],
    ["localAlt", "Quality of local digital money", 0, 1, 0.05, 0.7, v => pct(v), "How good UPI, e-rupee or local-currency tokens are for savers and senders."],
    ["s0", "Starting share in digital dollars", 0, 0.05, 0.0005, 0.001, v => pct(v, 2), "India's crypto holdings of about $2.1 bn are well under 0.1% of bank deposits."],
    ["depToRes", "Bank deposits as a multiple of FX reserves", 1, 15, 0.25, 3.75, v => num(v, 2) + "×", "India: about 3.75× (₹254 lakh crore deposits vs ₹67.6 lakh crore reserves). Economies with thin reserves can reach 9× or more."],
    ["cbShare", "Share of dollar demand the central bank meets", 0, 1, 0.05, 0.3, v => pct(v), "The rest comes from remittances or existing dollars that never pass through the banking system."]
  ];
  defs.forEach(d => { P[d[0]] = slider(ctr, { id: "dol-" + d[0], label: d[1], min: d[2], max: d[3], step: d[4], value: d[5], fmt: d[6], hint: d[7], onInput: () => { clearPresetHighlight("dol-presets"); run(); } }); });
  const presets = [
    { name: "Low pressure (India today)", v: { dep: 3, infl: 2, rr: 1.5, access: .5, enforce: .4, stress: .1, localAlt: .7, s0: .001, depToRes: 3.75, cbShare: .3 } },
    { name: "Moderate pressure, thin reserves", v: { dep: 6.8, infl: 1, rr: 2, access: .45, enforce: .35, stress: .15, localAlt: .5, s0: .003, depToRes: 9, cbShare: .3 } },
    { name: "Currency crisis", v: { dep: 40, infl: 45, rr: -5, access: .6, enforce: .2, stress: .8, localAlt: .3, s0: .003, depToRes: 9, cbShare: .3 } },
    { name: "Strict controls", v: { dep: 3, infl: 2, rr: 1.5, access: .2, enforce: .9, stress: .1, localAlt: .7, s0: .001, depToRes: 3.75, cbShare: .3 } },
    { name: "Open access, weak local options", v: { dep: 4, infl: 3, rr: .5, access: .9, enforce: .1, stress: .2, localAlt: .3, s0: .001, depToRes: 3.75, cbShare: .4 } }
  ];
  presetRow(presetsEl, presets, p => { Object.keys(p.v).forEach(k => P[k].set(p.v[k])); run(); });
  ctr.insertBefore(presetsEl, ctr.children[1]);

  $("#dol-sfd").innerHTML = `<svg viewBox="0 -4 760 244">
    <defs><marker id="da" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#6e7d99"/></marker><marker id="db" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#a8a29a"/></marker></defs>
    <g class="stock"><rect x="30" y="60" width="190" height="90" rx="6"/><rect class="fill" id="df-L" x="31" y="149" width="188" height="0" fill="#e3f0ee"/><text class="lbl" x="125" y="84" text-anchor="middle">Savings in local currency</text><text class="sub" id="df-Lv" x="125" y="102" text-anchor="middle"></text></g>
    <g class="stock"><rect x="540" y="60" width="190" height="90" rx="6"/><rect class="fill" id="df-D" x="541" y="149" width="188" height="0" fill="#f5e7ec"/><text class="lbl" x="635" y="84" text-anchor="middle">Savings in digital dollars</text><text class="sub" id="df-Dv" x="635" y="102" text-anchor="middle"></text></g>
    <path class="flow anim" id="df-f1" d="M220 90 H538" marker-end="url(#da)"/><circle class="valve" cx="380" cy="90" r="10"/><text class="sub" x="380" y="72" text-anchor="middle">switching (diffusion)</text>
    <path class="flow" d="M540 125 H222" marker-end="url(#da)" stroke-dasharray="4 4"/><circle class="valve" cx="380" cy="125" r="8"/><text class="sub" x="380" y="146" text-anchor="middle">switching back (slow)</text>
    <circle class="aux" cx="250" cy="200" r="24"/><text class="sub" x="250" y="197" text-anchor="middle" fill="#30343f">Net pull</text><text class="sub" id="df-N" x="250" y="210" text-anchor="middle"></text>
    <circle class="aux" cx="380" cy="205" r="24"/><text class="sub" x="380" y="202" text-anchor="middle" fill="#30343f">Ceiling</text><text class="sub" id="df-S" x="380" y="215" text-anchor="middle"></text>
    <circle class="aux" cx="510" cy="200" r="24"/><text class="sub" x="510" y="197" text-anchor="middle" fill="#30343f">Network</text><text class="sub" x="510" y="210" text-anchor="middle">effect</text>
    <path class="link" d="M270 186 L360 192" marker-end="url(#db)"/><path class="link" d="M380 181 L380 102" marker-end="url(#db)"/><path class="link" d="M500 178 L392 100" marker-end="url(#db)"/><path class="link" d="M600 150 C 600 190, 560 200, 534 200" marker-end="url(#db)"/>
    <text class="sub" x="30" y="16">Drivers set a net pull, which sets a ceiling. Adoption spreads faster as more people around you hold dollars.</text>
  </svg>`;

  let res = null, anim = null;
  function params(){ const o = {}; Object.keys(P).forEach(k => o[k] = P[k].get()); return o; }
  function drawUpTo(q){
    const cut = arr => arr.map((v, i) => i <= q ? v : null);
    const labels = res.q.map(k => "Y" + (k / 4).toFixed(k % 4 === 0 ? 0 : 2).replace(/\.00$/, ""));
    const lbl = res.q.map(k => k % 4 === 0 ? "Year " + k / 4 : "Year " + (k / 4).toFixed(2));
    C.line($("#dol-share"), { labels: lbl, series: [{ name: "Digital-dollar share", color: COL.rose, values: cut(res.s.map(v => v * 100)), area: true }, { name: "Ceiling", color: COL.gold, values: res.s.map(() => res.Sstar * 100), dash: "5 4", width: 1.3 }], yMin: 0, yMax: Math.max(1, Math.ceil(Math.max(res.Sstar * 100, ...res.s.map(v => v * 100)) * 1.15)), yFmt: v => v.toFixed(v < 2 ? 1 : 0) + "%", height: 220, animate: false, tickEvery: 4, tipFmt: v => v.toFixed(2) + "%" });
    C.line($("#dol-trans"), { labels: lbl, series: [{ name: "Policy reach", color: COL.teal, values: cut(res.trans.map(v => v * 100)) }], yMin: Math.min(90, Math.floor(Math.min(...res.trans) * 100 / 10) * 10), yMax: 100, yFmt: v => v.toFixed(0) + "%", height: 170, animate: false, tickEvery: 8, tipFmt: v => v.toFixed(1) + "%" });
    C.line($("#dol-drain"), { labels: lbl, series: [{ name: "Reserve drain", color: COL.red, values: cut(res.drain), area: true }], yMin: 0, yFmt: v => v.toFixed(0) + "%", height: 170, animate: false, tickEvery: 8, refLines: [{ y: 10, label: "10% of reserves", color: COL.amber }], tipFmt: v => v.toFixed(1) + "%" });
    const s = res.s[q];
    const setFill = (id, v, h, y0) => { const hh = Math.max(0, Math.min(1, v)) * h; const r = $(id); r.setAttribute("height", hh); r.setAttribute("y", y0 - hh); };
    setFill("#df-L", 1 - s, 88, 149); setFill("#df-D", Math.min(1, s * 4), 88, 149);
    $("#df-Lv").textContent = pct(1 - s, 1); $("#df-Dv").textContent = pct(s, 2);
    $("#dol-year").textContent = lbl[q];
  }
  function run(){
    const p = params();
    res = M.dollarisation(p);
    STATE.dollar = { p, res };
    drawUpTo(40);
    $("#df-N").textContent = res.N.toFixed(1);
    $("#df-S").textContent = pct(res.Sstar, 1);
    $("#dol-readout").innerHTML = `<div class="r"><div class="k">Net pull towards dollars</div><div class="n">${res.N.toFixed(1)}</div></div><div class="r"><div class="k">Ceiling for dollar share</div><div class="n">${pct(res.Sstar, 1)}</div></div><div class="r"><div class="k">Share after 10 years</div><div class="n">${pct(res.s10, 2)}</div></div><div class="r"><div class="k">Reserve drain after 10 years</div><div class="n">${res.drain10.toFixed(1)}%</div></div>`;
    const path = res.path;
    const pathTxt = { contained: ["good", "Contained.", "Digital dollars stay a niche holding. Monetary policy keeps almost all of its reach."], creeping: ["mid", "Creeping dollarisation.", "A slowly growing share of savings moves outside the central bank's reach. Nothing breaks, but the trend is difficult to reverse once it sets in."], entrenched: ["bad", "Entrenched dollarisation.", "A large share of savings is held in dollars. Interest-rate policy loses much of its reach and the central bank faces heavy pressure on reserves."] }[path];
    $("#dol-verdict").innerHTML = `<div class="verdict ${pathTxt[0]}"><b>Pathway: ${pathTxt[1]}</b> ${pathTxt[2]}</div>`;
    narrate(p, res);
  }
  function narrate(p, r){
    const W = M.DOLLAR_W;
    const terms = [
      ["expected depreciation", W.dep * p.dep], ["inflation gap", W.infl * p.infl], ["real deposit rate", -W.rr * p.rr], ["ease of access", W.access * p.access],
      ["bank stress", W.stress * p.stress], ["enforcement", -W.enforce * p.enforce], ["local digital money", -W.localAlt * p.localAlt]
    ].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    const push = terms.filter(t => t[1] > 0).slice(0, 2), pull = terms.filter(t => t[1] < 0).slice(0, 2);
    let t = `<p><b>What drives the result.</b> The strongest forces pushing savers towards dollars here are ${push.map(x => x[0] + " (+" + x[1].toFixed(1) + ")").join(" and ") || "none"}. The strongest forces holding them in local currency are ${pull.map(x => x[0] + " (" + x[1].toFixed(1) + ")").join(" and ") || "none"}. Together they give a net pull of ${r.N.toFixed(1)}, which caps the long-run dollar share at about ${pct(r.Sstar, 1)}.</p>`;
    if (r.N <= 0) t += `<p>With a net pull at or below zero, savers have no reason to switch, and any existing dollar holdings slowly unwind.</p>`;
    else t += `<p>Adoption does not jump to that ceiling at once. It spreads like any new technology: slowly at first, then faster as people see friends and relatives using it, then slowing again near the ceiling. After three years the share stands at ${pct(r.s[12], 2)}; after ten years, ${pct(r.s10, 2)}.</p>`;
    t += `<p><b>What it does to monetary policy.</b> Money held in dollar tokens does not respond to the local policy rate, so the share of household money within the central bank's reach falls to ${pct(1 - r.s10, 1)}. Hélène Rey argues in ${link("https://www.nber.org/papers/w21162", "Dilemma not Trilemma")} that US monetary policy already drives a global financial cycle; dollar stablecoins strengthen that channel, because their demand and backing follow US interest rates. The central bank also cannot act as lender of last resort in dollars it does not issue.</p>`;
    t += `<p><b>What it does to reserves.</b> When the central bank meets ${pct(p.cbShare)} of the extra dollar demand, the cumulative drain reaches ${r.drain10.toFixed(1)}% of today's reserves after ten years. ${r.drain10 > 10 ? "That is large enough to matter for exchange-rate stability, especially in an economy where deposits are many times reserves." : "That is manageable, though it grows quickly if the pull strengthens."} Clemens Graf von Luckner, Carmen Reinhart and Kenneth Rogoff show in ${link("https://www.nber.org/papers/w29337", "Decrypting New Age International Capital Flows")} that crypto already serves as a channel for capital flight in economies with controls.</p>`;
    if (p.dep > 20 || p.stress > 0.5) t += `<p><b>Why crises matter most.</b> Calvo and Végh found that dollarisation rises sharply in crises and then persists. In this model, the share switches back at only 20% of the gap a year once conditions improve, so a single bad year can leave a lasting mark. Try the crisis preset, then lower depreciation back to normal and watch how slowly the share falls.</p>`;
    const recs = [];
    if (p.enforce < 0.5 && p.access > 0.4) recs.push("License and supervise platforms, and watch peer-to-peer USDT markets, since easy access with light enforcement is a large part of the pull.");
    if (p.localAlt < 0.6) recs.push("Improve local digital options for savers and senders, such as cheaper cross-border UPI links or well-regulated local-currency tokens, so households have a convenient alternative.");
    if (p.rr < 1) recs.push("Keep real deposit rates positive and inflation credible. The return on staying in local currency is the strongest lever a central bank controls directly.");
    if (p.stress > 0.3) recs.push("Address bank stress quickly. Fear for deposits is one of the strongest triggers of currency substitution.");
    if (r.drain10 > 10) recs.push("Build reserve buffers and swap lines with partner central banks in advance, since the drain becomes material under these conditions.");
    if (!recs.length) recs.push("Conditions here keep dollarisation contained. The priority is to monitor the peer-to-peer USDT premium over the official exchange rate as an early warning sign.");
    STATE.dollar.recs = recs;
    t += `<p><b>What policymakers can do under these settings:</b></p><ul class="recs">${recs.map(x => `<li>${x}</li>`).join("")}</ul>`;
    $("#dol-narr").innerHTML = t;
    buildMethod(p, r);
  }
  function buildMethod(p, r){
    const W = M.DOLLAR_W;
    const termVals = [W.dep * p.dep, W.infl * p.infl, -W.rr * p.rr, W.access * p.access, W.stress * p.stress, -W.enforce * p.enforce, -W.localAlt * p.localAlt];
    $("#dol-method").innerHTML = `
      <p>The model has one stock that matters, the share of household liquid savings held in digital dollars (s). It moves every quarter for ten years. The structure follows the currency-substitution literature, and the speed of adoption follows research on how new technologies spread.</p>
      <p><b>Step 1: the net pull.</b> Press "Build the formula" to add the terms one at a time, with your current values.</p>
      <div class="btn-row"><button class="btn" id="dol-build">Build the formula</button></div>
      <div class="formula" id="dol-formula">N = <span class="term" data-t="0">1.0 × depreciation</span> + <span class="term" data-t="1">0.5 × inflation gap</span> − <span class="term" data-t="2">0.8 × real rate</span> + <span class="term" data-t="3">4 × access</span> + <span class="term" data-t="4">6 × bank stress</span> − <span class="term" data-t="5">5 × enforcement</span> − <span class="term" data-t="6">3 × local alternative</span></div>
      <div class="formula" id="dol-formula-v" style="font-size:13.5px">N = ${termVals.map(v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2)).join(" ").replace(/^\+/, "")} = <b>${r.N.toFixed(2)}</b></div>
      <table class="tbl"><tr><th>Term</th><th class="num">Weight</th><th>Why this weight</th></tr>
      <tr><td>Expected depreciation</td><td class="num">1.0</td><td>It is the direct return from holding dollars, so one point of expected depreciation adds one point of pull.</td></tr>
      <tr><td>Inflation gap</td><td class="num">0.5</td><td>Part of the inflation gap is already in expected depreciation, so it gets half weight to avoid counting it twice.</td></tr>
      <tr><td>Real deposit rate</td><td class="num">0.8</td><td>The reward for staying in local currency. Slightly under one, because interest income is taxed and dollar tokens carry their own risks.</td></tr>
      <tr><td>Access, stress, enforcement, local alternative</td><td class="num">4, 6, 5, 3</td><td>Scored from 0 to 1. The weights make a full swing in each equal to a 3 to 6 point change in returns. Bank stress gets the largest weight because fear for deposits drove the sharpest episodes of dollarisation. These are judgement calls, set so that the currency-crisis preset produces dollar shares close to those seen in heavily dollarised economies, where foreign-currency deposits have often passed half of all deposits (${link("https://doi.org/10.1111/j.1468-0327.2006.00153.x", "Levy Yeyati, 2006")}).</td></tr></table>
      <p><b>Step 2: the ceiling.</b></p>
      <div class="formula">S* = 0.6 × (1 − e<sup>−N/40</sup>)</div>
      <p>The ceiling rises with the pull but flattens out, and never passes 60%, because some savings always stay local for taxes, wages and daily spending. The scale of 40 sets how quickly the ceiling approaches that limit. Here S* = ${pct(r.Sstar, 2)}.</p>
      <p><b>Step 3: adoption spreads (Bass diffusion).</b></p>
      <div class="formula">Δs = (p + q × s/S*) × (S* − s) × Δt &nbsp;&nbsp; with p = 0.03, q = 0.38 a year</div>
      <p>Frank Bass's ${link("https://doi.org/10.1287/mnsc.15.5.215", "1969 model")} splits adoption into people who start on their own (p) and people who copy others (q). The values 0.03 and 0.38 are the averages that ${link("https://doi.org/10.2307/3172763", "Sultan, Farley and Lehmann (1990)")} found across 213 studies of new products. The copying term is the network effect: the more people already hold dollars, the faster others follow.</p>
      <p><b>Step 4: slow unwinding.</b> If conditions improve and the ceiling falls below the current share, the share moves back at 20% of the gap a year. This captures the persistence that ${link("https://doi.org/10.5089/9781451845884.001", "Calvo and Végh (1992)")} describe.</p>
      <p><b>Step 5: outputs.</b> Policy reach = 1 − s. Reserve drain = (s − s<sub>0</sub>) × (deposits ÷ reserves) × (share met by the central bank). Deposit and reserve figures: India ₹253.77 lakh crore deposits (${link(D.india.depositsSource, "RBI, Dec 2025")}) against reserves of $719.5 billion, or about ₹67.6 lakh crore (${link(D.india.reservesSource, "RBI, Nov 2026")}).</p>`;
    $("#dol-build").addEventListener("click", () => {
      const terms = $$("#dol-formula .term"); terms.forEach(x => x.classList.remove("hl"));
      terms.forEach((x, i) => setTimeout(() => { terms.forEach(y => y.classList.remove("hl")); x.classList.add("hl"); }, i * 900));
      setTimeout(() => terms.forEach(y => y.classList.remove("hl")), terms.length * 900 + 600);
    });
  }
  $("#dol-play").addEventListener("click", () => { clearInterval(anim); let q = 0; drawUpTo(0); anim = setInterval(() => { q++; drawUpTo(q); if (q >= 40) clearInterval(anim); }, 110); });
  $("#dol-stop").addEventListener("click", () => { clearInterval(anim); drawUpTo(40); });
  run();

  // trilemma
  const corners = [
    { k: "fix", t: "Fixed exchange rate", x: 160, y: 30 },
    { k: "cap", t: "Free capital flows", x: 30, y: 250 },
    { k: "mon", t: "Own monetary policy", x: 290, y: 250 }
  ];
  let sel = ["cap", "mon"];
  function drawTri(){
    let s = `<svg viewBox="-60 0 440 290" style="width:100%;max-width:380px">`;
    s += `<polygon points="160,30 30,250 290,250" fill="#fbf3f6" stroke="#e3d0d7" stroke-width="1.5"/>`;
    corners.forEach(c => { s += `<g class="corner ${sel.includes(c.k) ? "on" : ""}" data-k="${c.k}"><circle cx="${c.x}" cy="${c.y}" r="11"/><text x="${c.x}" y="${c.y + (c.y < 100 ? -18 : 28)}" text-anchor="middle">${c.t}</text></g>`; });
    const leak = +$("#tri-leak").value / 100;
    const ix = 160 + (30 - 160) * leak * 0.6, iy = 200 + (250 - 200) * leak * 0.6;
    s += `<circle cx="${ix}" cy="${iy}" r="7" fill="#c49a5c"/><text x="${ix + 12}" y="${iy + 4}" font-size="10.5" fill="#94703b">India today</text></svg>`;
    $("#tri-svg").innerHTML = s;
    $$("#tri-svg .corner").forEach(g => g.addEventListener("click", () => { const k = g.dataset.k; if (sel.includes(k)) return; sel = [sel[1], k]; drawTri(); triText(); }));
  }
  function triText(){
    const has = k => sel.includes(k);
    let t;
    if (has("cap") && has("mon")) t = "<b>Free capital flows and your own monetary policy.</b> The exchange rate has to float. This is roughly the US, the euro area and the UK. India is close to this corner but manages capital flows and smooths the rupee, which keeps some control over both.";
    else if (has("fix") && has("cap")) t = "<b>A fixed exchange rate and free capital flows.</b> Interest rates have to follow the anchor currency, so there is no independent monetary policy. Hong Kong's peg to the US dollar works this way.";
    else t = "<b>A fixed or tightly managed exchange rate and your own monetary policy.</b> Capital flows have to be controlled. China has long operated near this corner, and several countries have relied on tight controls during currency crises.";
    $("#tri-text").innerHTML = `<p>${t}</p><p class="small">Click a corner to swap it in.</p>`;
  }
  function leakText(){
    const l = +$("#tri-leak").value;
    $("#tri-leak-v").textContent = l + "%";
    $("#tri-leak-text").innerHTML = l < 15 ? "Capital controls still work. The country can keep managing its exchange rate and setting its own interest rates." : l < 50 ? "Controls leak. Some money crosses the border through peer-to-peer stablecoin trades, so the country moves towards the free-capital-flows corner whether or not it chose to. The central bank then has to accept more exchange-rate swings or give up some control over interest rates." : "Controls barely hold. In practice the country now has close to free capital flows, and the trilemma forces a choice between a floating exchange rate and its own monetary policy. With this much leakage, the middle path is no longer available.";
    drawTri();
  }
  $("#tri-leak").addEventListener("input", leakText);
  drawTri(); triText(); leakText();
}

/* =========================================================
   06 CBDC LAB
   ========================================================= */
function renderCBDC(){
  C.vbar($("#ch-erupee"), { labels: D.erupee.points.map(p => p[0]), series: [{ name: "₹ crore", color: COL.teal, values: D.erupee.points.map(p => p[1]) }], fmt: v => "₹" + Math.round(v), height: 170 });
  const ctr = $("#cb-controls");
  const P = {};
  const defs = [
    ["gap", "CBDC interest rate minus deposit rate (points)", -4, 1, 0.25, -3, v => num(v, 2), "Zero-interest CBDC against a 3% savings rate gives −3."],
    ["cap", "Holding limit (% of an average household's deposits)", 0, 0.6, 0.01, 0.05, v => pct(v), "The ECB has discussed a limit of around €3,000 per person for a digital euro."],
    ["conv", "Convenience over existing options", 0, 1, 0.05, 0.2, v => pct(v), "Low in India, where UPI already offers free, instant payments."],
    ["crisis", "Bank scare in quarter 5", 0, 1, 0.05, 0, v => pct(v), "Strength of a sudden loss of trust in banks."],
    ["lendBack", "Central bank lends lost deposits back to banks", 0, 1, 0.05, 0, v => pct(v), "Share of lost deposits replaced by central bank funding."]
  ];
  defs.forEach(d => { P[d[0]] = slider(ctr, { id: "cb-" + d[0], label: d[1], min: d[2], max: d[3], step: d[4], value: d[5], fmt: d[6], hint: d[7], onInput: () => { clearPresetHighlight("cb-presets"); run(); } }); });
  const presets = [
    { name: "e-rupee today", v: { gap: -3, cap: .05, conv: .2, crisis: 0, lendBack: 0 } },
    { name: "e-rupee in a bank scare", v: { gap: -3, cap: .05, conv: .2, crisis: 1, lendBack: 0 } },
    { name: "Interest-bearing, no limit", v: { gap: 0, cap: .6, conv: .5, crisis: 1, lendBack: 0 } },
    { name: "Same, with lend-back", v: { gap: 0, cap: .6, conv: .5, crisis: 1, lendBack: .8 } }
  ];
  const pe = $("#cb-presets");
  presetRow(pe, presets, p => { Object.keys(p.v).forEach(k => P[k].set(p.v[k])); run(); });
  ctr.insertBefore(pe, ctr.children[1]);
  let res, anim;
  const params = () => { const o = {}; Object.keys(P).forEach(k => o[k] = P[k].get()); return o; };
  function drawUpTo(q){
    const cut = a => a.map((v, i) => i <= q ? v : null);
    const lbl = res.q.map(k => "Q" + k);
    C.line($("#cb-share"), { labels: lbl, series: [{ name: "CBDC share", color: COL.plum, values: cut(res.c.map(v => v * 100)), area: true }], yMin: 0, yMax: Math.max(5, Math.ceil(res.peak * 100 * 1.25)), yFmt: v => v.toFixed(0) + "%", height: 200, animate: false, bands: P.crisis.get() > 0 ? [{ from: 5, to: 6, label: "bank scare" }] : [], tipFmt: v => v.toFixed(2) + "%" });
    C.line($("#cb-lend"), { labels: lbl, series: [{ name: "Lending capacity", color: COL.teal, values: cut(res.lend.map(v => v * 100)) }], yMin: Math.min(90, Math.floor(res.minLend * 100 / 5) * 5), yMax: 100, yFmt: v => v.toFixed(0), height: 170, animate: false });
    C.line($("#cb-cost"), { labels: lbl, series: [{ name: "Funding cost rise", color: COL.amber, values: cut(res.cost) }], yMin: 0, yMax: Math.max(10, Math.ceil(res.peakCost * 1.2)), yFmt: v => v.toFixed(0), height: 170, animate: false });
  }
  function run(){
    const p = params();
    res = M.cbdc(p);
    STATE.cbdc = { p, res };
    drawUpTo(12);
    $("#cb-readout").innerHTML = `<div class="r"><div class="k">Peak share in CBDC</div><div class="n">${pct(res.peak, 1)}</div></div><div class="r"><div class="k">Lowest lending capacity</div><div class="n">${(res.minLend * 100).toFixed(1)}</div></div><div class="r"><div class="k">Peak funding-cost rise</div><div class="n">${res.peakCost.toFixed(0)} bp</div></div>`;
    let t = "";
    if (res.peak < 0.005) t += `<p><b>Almost nobody moves money into the CBDC.</b> It pays less than a savings account and adds little convenience over existing payment options. This matches India's experience: retail e-rupee in circulation fell 24% in 2025-26 to ₹772 crore, even as transaction numbers grew. A zero-interest CBDC competing with UPI and interest-paying deposits has few takers for savings.</p>`;
    else t += `<p><b>The CBDC draws in ${pct(res.peak, 1)} of household deposits at its peak.</b> ${p.crisis > 0 ? "Most of that arrives during the bank scare, when the safety of central bank money suddenly matters more than interest." : "It does so because it pays close to deposit rates or offers clear convenience."}</p>`;
    if (p.cap < 0.1 && p.crisis > 0) t += `<p>The holding limit does its job in the scare: people cannot move more than ${pct(p.cap)} of a typical household's deposits, so banks lose little funding. This is why the RBI, the ECB and other central banks plan limits on retail CBDC.</p>`;
    if (p.cap >= 0.3 && res.peak > 0.1) t += `<p>Without a meaningful limit, the CBDC becomes a fast exit route from banks. Jesús Fernández-Villaverde and co-authors warn in ${link("https://www.nber.org/papers/w26753", "Central Bank Digital Currency: Central Banking for All?")} that the central bank could end up holding most deposits and, in effect, deciding who gets credit.</p>`;
    if (p.lendBack > 0 && res.peak > 0.05) t += `<p>Lending the deposits back to banks protects lending capacity, which falls only to ${(res.minLend * 100).toFixed(1)}. The cost is that banks now depend on central bank funding, and the central bank takes on the job of deciding which banks get how much.</p>`;
    else if (res.peak > 0.05) t += `<p>Banks lose ${pct(res.peak, 1)} of their deposits and their lending capacity falls to ${(res.minLend * 100).toFixed(1)}. Todd Keister and Daniel Sanches show in ${link("https://doi.org/10.1093/restud/rdac017", "Should Central Banks Issue Digital Currency?")} that this crowding out of deposits is the main cost to weigh against the efficiency gains.</p>`;
    t += `<p><b>Design lessons.</b> A retail CBDC that pays no interest and has a holding limit is safe for banks but attracts few users, as the e-rupee shows. To make it worth using, central banks are turning to specific uses such as welfare payments, programmable subsidies, offline payments and cross-border corridors. Each of those raises its own questions about privacy and who can see transaction data.</p>`;
    $("#cb-narr").innerHTML = t;
  }
  $("#cb-method").innerHTML = `
    <p>The model tracks the share of household deposits that moves into a retail CBDC, quarter by quarter for three years.</p>
    <div class="formula">desired share = min(limit, max(0, 0.02 + 0.04 × rate gap + 0.06 × convenience + 0.25 × scare))</div>
    <div class="formula">share<sub>t</sub> = share<sub>t−1</sub> + 0.4 × (desired − share<sub>t−1</sub>)</div>
    <p>A 2% baseline reflects people who would hold some CBDC for its safety alone. Each point of interest-rate gap shifts demand by 4% of deposits, in line with the modest rate sensitivity of savings deposits. Convenience adds up to 6%. A full bank scare adds 25% while it lasts, and it fades by 45% a quarter. People adjust 40% of the way to the desired share each quarter, because moving savings takes time.</p>
    <div class="formula">lending capacity = (1 − share) + lend-back × share</div>
    <div class="formula">funding-cost rise (bp) = 150 × share × (1 − lend-back) + 50 × share × lend-back</div>
    <p>Banks that lose deposits replace them with market funding at an assumed 150 basis points above deposit costs, or with central bank funding at 50 basis points. These spreads are illustrative. The model is a teaching tool that follows the mechanisms in ${link("https://doi.org/10.1093/restud/rdac017", "Keister and Sanches (2023)")} and ${link("https://www.nber.org/papers/w26753", "Fernández-Villaverde et al. (2020)")}; it is not an estimate for any specific country.</p>`;
  $("#cb-play").addEventListener("click", () => { clearInterval(anim); let q = 0; drawUpTo(0); anim = setInterval(() => { q++; drawUpTo(q); if (q >= 12) clearInterval(anim); }, 260); });
  run();
}

/* =========================================================
   07 POLICY BY STAGE
   ========================================================= */
const STAGES = [
  { t: "Create and issue", d: "Mining, minting, issuing",
    micro: `Who earns the income from creating money? Economists call it seigniorage. A stablecoin issuer earns it the same way a central bank does: it holds interest-bearing Treasury bills and pays holders nothing. The issuer wants to grow supply and hold higher-yielding reserves, while holders want safety. That principal-agent problem explains why the GENIUS Act and MiCA spell out what reserves may contain.`,
    macro: `When households in emerging economies hold USDT, the interest on the backing goes to the issuer, and demand for Treasury bills lowers US borrowing costs. Stablecoin inflows push three-month bill yields down by about 4 basis points within ten days (${link("https://www.bis.org/publ/work1270.htm", "Ahmed and Aldasoro, BIS 2025")}). Holders abroad are, in effect, lending to the US government at zero interest.`,
    mon: `Commercial banks create most money when they lend (${link("https://www.bankofengland.co.uk/quarterly-bulletin/2014/q1/money-creation-in-the-modern-economy", "McLeay, Radia and Thomas, 2014")}). A fully backed stablecoin creates no new credit, which makes it close to "narrow banking". Private money has a mixed record: ${link("https://iea.org.uk/publications/research/denationalisation-of-money-the-argument-refined", "Hayek (1976)")} argued for it, while ${link("https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3888752", "Gorton and Zhang (2021)")} compare stablecoins to the unstable banknotes of the US free-banking era.`,
    read: [["Schilling and Uhlig, Some simple bitcoin economics (2019)", "https://doi.org/10.1016/j.jmoneco.2019.07.002"]] },
  { t: "Record and validate", d: "Blocks and consensus",
    micro: `Miners keep entering until rewards roughly equal costs, so electricity use tracks the value of rewards. ${link("https://www.nber.org/papers/w24717", "Budish (2018)")} shows the network must keep paying miners an amount that grows with the value it protects. ${link("https://doi.org/10.1093/restud/rdab014", "Huberman, Leshno and Moallemi (2021)")} show bitcoin's fee market behaves like a monopoly even though anyone can mine.`,
    macro: `Mining lets a country turn electricity into an asset that can leave its borders, and where power is subsidised, the subsidy leaves with it. Emissions are an externality miners do not pay for, the classic case for a Pigouvian tax or cost-reflective tariffs. The ${link("https://ccaf.io/cbnsi/cbeci", "Cambridge index")} tracks Bitcoin's power use.`,
    mon: `Central banks need a clear moment when a payment becomes final. Public blockchains offer only probabilistic finality, which grows with each block. The ${link("https://www.bis.org/cpmi/publ/d101a.pdf", "CPMI-IOSCO Principles for Financial Market Infrastructures")} set the standard any system carrying large payments must meet.`,
    read: [["Catalini and Gans, Some Simple Economics of the Blockchain (2016)", "https://www.nber.org/papers/w22952"]] },
  { t: "Hold and custody", d: "Wallets, exchanges",
    micro: `Exchanges know far more about their finances than users do. ${link("https://doi.org/10.2307/1879431", "Akerlof's market for lemons")} explains why unsafe firms survive in such markets. FTX in 2022 used customer funds for its own trading. The answers are segregation of client assets, audits, capital rules and proof of reserves.`,
    macro: `Losses from exchange failures land on household wealth. In India, nearly 39 million traders held about $2.1 billion in mid-2026, small for the economy but large for the families affected.`,
    mon: `An exchange balance behaves like an uninsured deposit. ${link("https://doi.org/10.1086/261155", "Diamond and Dybvig (1983)")} show how runs become self-fulfilling. No deposit insurance or lender of last resort stands behind crypto platforms.`,
    read: [["IMF, Elements of Effective Policies for Crypto Assets (2023)", "https://www.imf.org/en/Publications/Policy-Papers/Issues/2023/02/23/Elements-of-Effective-Policies-for-Crypto-Assets-530092"], ["FSB, High-level Recommendations (2023)", "https://www.fsb.org/2023/07/high-level-recommendations-for-the-regulation-supervision-and-oversight-of-crypto-asset-activities-and-markets-final-report/"]] },
  { t: "Price and trade", d: "Exchanges and markets",
    micro: `Crypto exchanges often act as broker, exchange, custodian and lender at once, which invites conflicts of interest. ${link("https://doi.org/10.1111/jofi.12903", "Griffin and Shams (2020)")} found USDT issuance timed to support bitcoin prices in 2017-18.`,
    macro: `${link("https://doi.org/10.1016/j.jfineco.2019.07.001", "Makarov and Schoar (2020)")} found lasting bitcoin price premiums in countries with capital controls. The rupee price of USDT on peer-to-peer platforms works like a parallel exchange rate, and a widening premium signals unmet demand for dollars.`,
    mon: `A transaction tax such as India's 1% TDS reduces liquidity and pushes trading offshore. The more mobile an activity, the more a tax drives it away, which shrinks the base the tax was meant to watch.`,
    read: [] },
  { t: "Pay and send", d: "Payments, remittances",
    micro: `Payments are two-sided markets (${link("https://doi.org/10.1162/154247603322493212", "Rochet and Tirole, 2003")}) with strong network effects (${link("https://www.jstor.org/stable/1814809", "Katz and Shapiro, 1985")}). UPI won the domestic contest; cross-border payments remain open, with average costs of 6.49% for $200 (${link(D.remitCosts.source.url, "World Bank")}).`,
    macro: `Remittances support the balance of payments of most receiving countries. If more arrive as stablecoins that families keep in dollars, fewer dollars reach banks and the central bank.`,
    mon: `Most trade is invoiced in dollars (${link("https://doi.org/10.1257/aer.20171201", "Gopinath et al., 2020")}), and dollar invoicing and banking reinforce each other (${link("https://doi.org/10.1093/qje/qjaa036", "Gopinath and Stein, 2021")}). A faster rail does not change the currency of pricing by itself.`,
    read: [["Kiyotaki and Wright, On Money as a Medium of Exchange (1989)", "https://doi.org/10.1086/261634"]] },
  { t: "Save", d: "Currency substitution",
    micro: `Households weigh interest on local deposits against protection from depreciation. Dollarisation rises with inflation and expected depreciation and persists afterwards (${link("https://doi.org/10.5089/9781451845884.001", "Calvo and Végh, 1992")}).`,
    macro: `Standard Chartered estimated emerging-market stablecoin savings could reach $1.22 trillion by 2028 (${link(D.stdChartered.source, "Reuters")}). Crypto already serves as a channel around capital controls (${link("https://www.nber.org/papers/w29337", "Graf von Luckner, Reinhart and Rogoff, 2021")}).`,
    mon: `The trilemma (${link("https://doi.org/10.2307/139336", "Mundell, 1963")}; ${link("https://doi.org/10.1162/0034653054638300", "Obstfeld, Shambaugh and Taylor, 2005")}) says a country cannot have a fixed rate, free capital flows and its own monetary policy together. Stablecoins weaken controls. ${link("https://www.nber.org/papers/w21162", "Rey (2013)")} shows the US-driven global financial cycle constrains even floating-rate countries.`,
    read: [["BIS Annual Economic Report 2025, ch. III", "https://www.bis.org/publ/arpdf/ar2025e3.htm"], ["Liao and Caramichael, Stablecoins: Growth Potential and Impact on Banking (2022)", "https://www.federalreserve.gov/econres/ifdp/stablecoins-growth-potential-and-impact-on-banking.htm"]] },
  { t: "Design a CBDC", d: "Public digital money",
    micro: `A retail CBDC competes with deposits and UPI. ${link("https://doi.org/10.1093/restud/rdac017", "Keister and Sanches (2023)")} weigh efficiency gains against deposit crowding out.`,
    macro: `In a panic the central bank could end up holding most deposits (${link("https://www.nber.org/papers/w26753", "Fernández-Villaverde et al., 2020")}). A CBDC that foreigners hold reduces other countries' monetary autonomy (${link("https://doi.org/10.1016/j.jmoneco.2022.02.001", "Ferrari Minesso, Mehl and Stracca, 2022")}).`,
    mon: `An interest-bearing CBDC opens a direct channel from policy rates to households. Platforms could create "digital currency areas" that cross borders (${link("https://www.nber.org/papers/w26300", "Brunnermeier, James and Landau, 2019")}).`,
    read: [["BIS and central banks, CBDC foundational principles (2020)", "https://www.bis.org/publ/othp33.htm"], ["Auer, Cornelli and Frost, Rise of the CBDCs (2020)", "https://www.bis.org/publ/work880.htm"], ["Atlantic Council CBDC Tracker", "https://www.atlanticcouncil.org/cbdctracker/"]] },
  { t: "Regulate and enforce", d: "AML, tax, perimeter",
    micro: `${link("https://doi.org/10.1086/259394", "Becker (1968)")}: crime responds to the chance of detection and the penalty. Strict rules push firms to lighter jurisdictions, and ${link("https://doi.org/10.2307/3003160", "Stigler (1971)")} warns regulators can come to serve the industry.`,
    macro: `Weak AML supervision can bring a poor FATF rating, raising borrowing and correspondent banking costs for the whole economy. Offshore trading shrinks the tax base.`,
    mon: `The question of perimeter: whether payment stablecoins fall under payment-system law, in India the Payment and Settlement Systems Act 2007. The FSB principle is "same activity, same risk, same regulation".`,
    read: [["FATF on virtual assets", "https://www.fatf-gafi.org/en/topics/virtual-assets.html"], ["IMF-FSB Synthesis Paper (2023)", "https://www.fsb.org/2023/09/imf-fsb-synthesis-paper-policies-for-crypto-assets/"], ["Basel Committee, Prudential treatment of cryptoasset exposures (2022)", "https://www.bis.org/bcbs/publ/d545.htm"]] },
  { t: "Geopolitics", d: "Control of the rails",
    micro: `Control of network hubs gives power to watch and to exclude (${link("https://doi.org/10.1162/isec_a_00351", "Farrell and Newman, 2019")}). Freezable stablecoins extend that power to individual tokens.`,
    macro: `The 2022 freeze of Russian reserves pushed reserve managers to rethink safety (${link("https://doi.org/10.1257/jep.37.1.31", "Cipriani, Goldberg and La Spada, 2023")}). The dollar's share of reserves stood at 56.7% in Q2 2026.`,
    mon: `US policy promotes private dollar stablecoins; Chinese policy promotes the e-CNY and mBridge; MiCA limits non-euro stablecoins in EU payments. India settles some trade in rupees and links UPI abroad.`,
    read: [["Prasad, The Future of Money (2021)", "https://www.hup.harvard.edu/books/9780674258440"]] }
];
function renderStages(){
  $("#stage-chain").innerHTML = STAGES.map((s, i) => `<div class="node${i === 0 ? " on" : ""}" data-i="${i}"><div class="n">Stage ${i + 1}</div><div class="t">${s.t}</div><div class="d">${s.d}</div></div>`).join("");
  const show = i => {
    const s = STAGES[i];
    $$("#stage-chain .node").forEach((n, k) => n.classList.toggle("on", k === i));
    $("#stage-detail").innerHTML = `<div class="lens">
      <div class="card tint-teal"><h4><i style="background:${COL.teal}"></i>Microeconomics</h4><p class="small" style="color:var(--ink-2);font-size:13px">${s.micro}</p></div>
      <div class="card tint-gold"><h4><i style="background:${COL.gold}"></i>Macroeconomics</h4><p class="small" style="color:var(--ink-2);font-size:13px">${s.macro}</p></div>
      <div class="card tint-rose"><h4><i style="background:${COL.rose}"></i>Monetary policy</h4><p class="small" style="color:var(--ink-2);font-size:13px">${s.mon}</p></div></div>
      ${s.read.length ? `<div class="card mt"><h4>Further reading for this stage</h4><ul class="recs">${s.read.map(r => `<li>${link(r[1], r[0])}</li>`).join("")}</ul></div>` : ""}`;
  };
  $$("#stage-chain .node").forEach(n => n.addEventListener("click", () => show(+n.dataset.i)));
  show(0);
}

/* =========================================================
   08 GEOPOLITICS
   ========================================================= */
function renderGeo(){
  const cp = D.cofer.points;
  C.line($("#ch-cofer"), { labels: cp.map(p => p[0] === 2026.5 ? "2026 Q2" : String(p[0])), series: [{ name: "Dollar share", color: COL.slate, values: cp.map(p => p[1]), area: true }], yMin: 50, yMax: 75, yFmt: v => v.toFixed(0) + "%", height: 190, tickEvery: 5, tipFmt: v => v.toFixed(1) + "%" });
  const actors = [
    { n: "United States", tag: ["rose", "Rule-setter"], aim: "Extend the dollar's reach through private stablecoins.", tools: "GENIUS Act (July 2025), a January 2025 executive order barring a US CBDC, sanctions, the power of US issuers to freeze tokens.", impact: "Dollar stablecoins give households abroad easy access to dollars, which can deepen dollar dependence and expose holders to US enforcement." },
    { n: "China", tag: ["gold", "Rival rail-builder"], aim: "Build settlement channels outside US reach and expand renminbi use.", tools: "e-CNY, refocused on cross-border wholesale settlement in January 2026; mBridge, where the e-CNY makes up about 95% of volume; CIPS.", impact: "Lower dependence on the dollar through these rails could mean new dependence on infrastructure that the People's Bank of China leads." },
    { n: "European Union", tag: ["teal", "Gatekeeper"], aim: "Protect the euro's role and consumer safety at home.", tools: "MiCA, fully in force since 1 July 2026, with 244 licensed service providers; limits on non-euro stablecoins for payments; a planned digital euro.", impact: "Shows a licensing model that other countries can study. USDT is no longer offered on EU-regulated platforms." },
    { n: "Gulf states", tag: ["slate", "Swing participants"], aim: "Diversify settlement options for trade with Asia.", tools: "The UAE runs mBridge with China, Hong Kong and Thailand. Saudi Arabia joined in 2024 and left in September 2026.", impact: "The Gulf is a main source of remittances to South Asia, so Gulf payment choices shape these corridors directly." },
    { n: "Russia and North Korea", tag: ["red", "Evasion users"], aim: "Move money around sanctions.", tools: "A rouble-linked stablecoin, A7A5; North Korean hacking groups behind the Bybit and Binance thefts.", impact: "Drives tougher global AML standards that every country must meet, and raises the stakes of weak supervision." },
    { n: "Multilateral bodies", tag: ["plum", "Standard-setters"], aim: "Set common rules so risk does not move to the weakest jurisdiction.", tools: "FATF standards and the travel rule; FSB recommendations; Basel bank rules; BIS projects such as Nexus, Agorá and Mandala.", impact: "India joined BIS projects Rialto and Mandala. FATF ratings affect borrowing costs for the whole economy." },
    { n: "Large emerging economies (India as example)", tag: ["teal", "Cautious builders"], aim: "Keep monetary control while expanding UPI and rupee use abroad.", tools: "Taxation and AML rules for crypto; the e-rupee; rupee trade settlement through Vostro accounts since 2022; UPI links abroad and Project Nexus.", impact: "Large enough to shape regional rules. The RBI favours a stance leaning towards prohibition, while the finance ministry has preferred tax and supervision." },
    { n: "Smaller, reserve-constrained economies", tag: ["gold", "Most exposed"], aim: "Meet FATF standards and protect scarce reserves.", tools: "New VASP licensing regimes, often driven by FATF reviews; capital controls; IMF programmes.", impact: "Where bank deposits are many times reserves, even a small shift into dollar tokens matters. Standard Chartered's list of 16 vulnerable countries includes Egypt, Pakistan and Turkey." },
    { n: "Private issuers and exchanges", tag: ["rose", "Gatekeepers in practice"], aim: "Grow market share and profit from reserve income.", tools: "Tether and Circle hold about 85% of stablecoin supply; Binance, Coinbase and others run the main exchanges.", impact: "Their freeze decisions, listing choices and security practices affect users everywhere, often under foreign law." }
  ];
  $("#countries").innerHTML = actors.map(a => `<div class="country"><h4>${a.n}<span class="pill ${a.tag[0]}">${a.tag[1]}</span></h4><div class="row"><b>Aim:</b> ${a.aim}</div><div class="row"><b>Tools:</b> ${a.tools}</div><div class="row"><b>For emerging economies:</b> ${a.impact}</div></div>`).join("");

  // scenario explorer
  const ctr = $("#sc-controls");
  const defaults = [1.5, 1, 1, 0.5, 0.5, 0];
  const S = M.DRIVERS.map((d, i) => slider(ctr, { id: "sc-" + i, label: d, min: -2, max: 2, step: 0.1, value: defaults[i], fmt: v => (v > 0 ? "+" : "") + v.toFixed(1), onInput: run }));
  const desc = {
    A: { d: "USDT, USDC and other dollar tokens become the default way to hold and move dollars across emerging markets.", india: "Household access to dollars rises sharply. Central banks face weaker transmission and has to rely on licensing and monitoring to keep visibility. Remittance costs fall, but more of the flow bypasses banks.", watch: "Stablecoin supply, the share held in emerging markets, the peer-to-peer USDT premium in rupees." },
    B: { d: "The payment system splits into a US-led stablecoin bloc and a China-led bloc of CBDC rails such as mBridge.", india: "Emerging economies come under pressure to choose. Using Chinese rails lowers dollar dependence but creates a new dependence. Sanctions risk rises for firms that connect to both.", watch: "mBridge membership and volumes, new sanctions on payment channels, renminbi share of reserves." },
    C: { d: "Fast-payment systems link up across borders, and tokenised bank deposits settle against central bank money, keeping national currencies in place.", india: "The most favourable world for most emerging economies: linked fast-payment systems such as UPI and Project Nexus carry local-currency payments cheaply, and central banks keep control. Smaller countries benefit most if they join regional links early.", watch: "Nexus go-live dates, UPI corridor volumes, Agorá results, remittance costs falling towards 3%." },
    D: { d: "No clear model wins. Rules differ by country, and adoption grows slowly after hacks and failures.", india: "Uncertainty persists. Offshore trading stays large, and regulators keep playing catch-up. Costly for innovation, but buys time to build capacity.", watch: "Repeated large hacks, delays in US market-structure law, the fate of India's discussion paper." }
  };
  function run(){
    const x = S.map(s => s.get());
    const r = M.scenarios(x);
    STATE.scen = r;
    C.hbar($("#sc-bars"), { items: r.map(s => ({ label: s.name, value: +(s.prob * 100).toFixed(1), color: s.color })), fmt: v => v.toFixed(0) + "%", max: 100, labelW: 180 });
    const sorted = r.slice().sort((a, b) => b.prob - a.prob);
    $("#sc-cards").innerHTML = sorted.map((s, i) => `<div class="card" style="border-left:3px solid ${s.color}${i === 0 ? ";background:#fffdfb" : ""}"><h4>${s.name} <span class="pill">${(s.prob * 100).toFixed(0)}%</span></h4><p class="small" style="color:var(--ink-2)">${desc[s.id].d}</p><p class="small" style="color:var(--ink-2)"><b>For emerging economies:</b> ${desc[s.id].india}</p><p class="small"><b>Signs to watch:</b> ${desc[s.id].watch}</p></div>`).join("");
  }
  $("#sc-method").innerHTML = `<p>This is a structured way to think through scenarios, of the kind used in scenario planning. It is not a forecast. Each world gets a score that adds up the forces you set, multiplied by weights that say how much each force favours that world:</p>
    <div class="formula">score<sub>world</sub> = base + Σ weight × force</div>
    <div class="formula">relative weight<sub>world</sub> = e<sup>score/0.8</sup> ÷ Σ e<sup>score/0.8</sup></div>
    <p>The second line, a softmax, turns scores into shares that add up to 100%. The divisor of 0.8 controls how sharply the leading world pulls ahead; a smaller number would make the result more decisive.</p>
    <table class="tbl"><tr><th>Force</th>${M.SCEN.map(s => `<th class="num">${s.name}</th>`).join("")}</tr>
    ${M.DRIVERS.map((d, i) => `<tr><td>${d}</td>${M.SCEN.map(s => `<td class="num">${s.w[i] > 0 ? "+" : ""}${s.w[i]}</td>`).join("")}</tr>`).join("")}
    <tr><td><i>Base</i></td>${M.SCEN.map(s => `<td class="num">${s.base}</td>`).join("")}</tr></table>
    <p class="small">The weights are judgements drawn from the evidence on this site. For example, a stronger US push for dollar stablecoins favours "Dollar tokens spread" most (+0.9), while trust shocks weigh against it (−0.6) because depegs and hacks push users back towards public money. Sanctions and Chinese rail-building favour a split system. Progress on linking fast-payment systems and regional coordination favour linked public rails. The bases set a starting point that reflects late-2026 conditions.</p>`;
  run();
}

/* =========================================================
   09 RISK
   ========================================================= */
function renderRisk(){
  const il = D.illicit2025;
  C.hbar($("#ch-illicit"), { items: [{ label: "Total illicit", value: il.total, color: COL.red }, { label: "To sanctioned entities", value: il.sanctions, color: COL.rose }, { label: "Laundering (measured separately)", value: il.laundering, color: COL.plum }, { label: "Scams (at least)", value: il.scamsLow, color: COL.amber }, { label: "North Korean thefts", value: il.nkTheft, color: COL.slate }], fmt: v => "$" + v + " bn", labelW: 190, rowH: 26 });
  C.hbar($("#ch-hacks"), { items: D.hacks.items.map(h => ({ label: h[0], value: h[1], note: h[2], color: h[0].includes("India") ? COL.teal : h[0].includes("2026") ? COL.rose : COL.slate })), fmt: v => "$" + v.toLocaleString() + " m", labelW: 190 });

  const ctr = $("#bk-controls");
  const P = {
    travel: slider(ctr, { id: "bk-travel", label: "Travel-rule coverage", min: 0, max: 1, step: .05, value: .4, fmt: v => pct(v), hint: "Share of transfers between platforms that carry sender and receiver details.", onInput: run }),
    analytics: slider(ctr, { id: "bk-an", label: "Blockchain analytics quality", min: 0, max: 1, step: .05, value: .5, fmt: v => pct(v), hint: "How well regulators and exchanges can link addresses to people.", onInput: run }),
    unhosted: slider(ctr, { id: "bk-un", label: "Share routed through mixers and unhosted wallets", min: 0, max: 1, step: .05, value: .3, fmt: v => pct(v), hint: "Routes no regulated firm can see.", onInput: run }),
    coop: slider(ctr, { id: "bk-co", label: "Cross-border cooperation", min: 0, max: 1, step: .05, value: .4, fmt: v => pct(v), hint: "Whether authorities in other countries act on requests quickly.", onInput: run }),
    penalty: slider(ctr, { id: "bk-pe", label: "Penalty if caught (× the gain)", min: 0, max: 10, step: .5, value: 3, fmt: v => v + "×", hint: "Fines, confiscation and prison, expressed as a multiple of the amount laundered.", onInput: run })
  };
  function run(){
    const p = {}; Object.keys(P).forEach(k => p[k] = P[k].get());
    const r = M.becker(p);
    STATE.becker = { p, r };
    $("#bk-readout").innerHTML = `<div class="r"><div class="k">Chance of being caught</div><div class="n">${pct(r.pd, 1)}</div></div><div class="r"><div class="k">Expected value per 100 laundered</div><div class="n">${r.ev.toFixed(1)}</div></div><div class="r"><div class="k">Penalty needed to deter</div><div class="n">${isFinite(r.breakEvenPenalty) ? r.breakEvenPenalty.toFixed(1) + "×" : "none works"}</div></div>`;
    C.vbar($("#bk-bars"), { labels: ["Gain", "Expected penalty", "Laundering cost", "Net expected value"], series: [{ name: "Units", color: COL.rose, values: [100, r.pd * p.penalty * 100, 10, Math.max(0, r.ev)] }], fmt: v => (+v).toFixed(0), height: 200 });
    $("#bk-verdict").innerHTML = r.ev > 0 ? `<div class="verdict bad"><b>Laundering pays on average.</b> A rational launderer expects to keep ${r.ev.toFixed(0)} of every 100 units.</div>` : `<div class="verdict good"><b>Laundering does not pay on average.</b> The expected penalty outweighs the gain.</div>`;
    let t = `<p>Gary Becker's ${link("https://doi.org/10.1086/259394", "economic approach to crime")} treats crime as a choice that responds to the chance of being caught and the size of the penalty. Raising the penalty works only if the chance of detection is meaningful: with detection at ${pct(r.pd, 1)}, the penalty would need to be about ${isFinite(r.breakEvenPenalty) ? r.breakEvenPenalty.toFixed(1) : "infinitely many"} times the gain to deter.</p>`;
    t += `<p>Public blockchains raise the chance of detection, because every transaction stays on record. That advantage disappears for money routed through mixers and unhosted wallets, which is why FATF's ${link("https://www.fatf-gafi.org/en/topics/virtual-assets.html", "travel rule")} and analytics matter. Cooperation across borders multiplies everything else: an address identified in India means little if the exchange that cashes it out is based in a country that ignores requests.</p>`;
    t += `<p>Try setting cooperation to 100% and compare it with raising the penalty. For a smaller economy with limited supervisory staff, information-sharing agreements with neighbours and shared analytics capacity often add more to detection than tougher penalties.</p>`;
    $("#bk-narr").innerHTML = t;
  }
  $("#bk-method").innerHTML = `<div class="formula">detection on traceable routes = 1 − (1 − 0.5 × travel rule) × (1 − 0.4 × analytics)</div>
    <div class="formula">detection on mixers and unhosted wallets = 0.15 × analytics</div>
    <div class="formula">p = [(1 − u) × traceable + u × untraceable] × (0.5 + 0.5 × cooperation)</div>
    <div class="formula">expected value = 100 − p × penalty × 100 − 10</div>
    <p>Full travel-rule coverage can at most halve the chance of escape, and strong analytics can cut it by 40%, because both still leave gaps such as false identities and nested accounts. Analytics can still trace some untraceable flows (15% at best), as investigators have done with mixers. Without cooperation, detection halves, since many cash-out points sit abroad. The laundering cost of 10% reflects the fees professional launderers charge. These values are illustrative and follow the logic of Becker (1968).</p>`;
  run();
}

/* =========================================================
   10 INDIA AND SRI LANKA
   ========================================================= */
function renderSouth(){
  $("#stance-table").innerHTML = `<tr><th>Economy</th><th>Stance</th></tr>
    <tr><td>China</td><td>Ban on trading and mining since 2021; e-CNY</td></tr>
    <tr><td>European Union</td><td>License firms under MiCA; ${D.mica.casps} authorised by July 2026</td></tr>
    <tr><td>United States</td><td>Federal stablecoin law (GENIUS Act, 2025); market-structure bill stalled</td></tr>
    <tr><td>Hong Kong</td><td>Licensed stablecoin issuers since August 2025</td></tr>
    <tr><td>India</td><td>Tax and watch: 30% tax, 1% TDS, AML registration</td></tr>
    <tr><td>Several smaller economies</td><td>Building VASP licensing to meet FATF standards</td></tr>`;
  const stats = [
    { v: "39 million", l: "Indians trading crypto, mid-2026", s: `Holding about $2.1 bn. ${link(D.india.tradersSource, "Reuters")}`, c: COL.teal },
    { v: "66% to 70%+", l: "Indian trading done offshore", s: `Model estimate and ${link("https://ambcrypto.com/indias-budget-2026-new-penalties-hit-crypto-reporting-is-a-fresh-crackdown-next/", "industry estimate")}, after the 1% TDS`, c: COL.rose },
    { v: String(D.mica.casps), l: "Crypto firms licensed under MiCA", s: `By 1 July 2026. ${link(D.mica.source, "Ecovis, citing ESMA")}`, c: COL.slate },
    { v: "$173 bn", l: "Stablecoin savings in emerging markets", s: `Standard Chartered estimate, Oct 2025. ${link(D.stdChartered.source, "Reuters")}`, c: COL.gold }
  ];
  $("#south-stats").innerHTML = stats.map(t => `<div class="stat" style="--accent:${t.c}"><div class="v">${t.v}</div><div class="l">${t.l}</div><div class="s">${t.s}</div></div>`).join("");
  const tlI = [
    ["Jul 2026", "Government documents reviewed by Reuters show the RBI again backing a policy \"leaning towards prohibition\" and seeking to bar banks from crypto and private stablecoins."],
    ["May 2026", "RBI reports retail e-rupee circulation fell 24% in 2025-26 and plans cross-border CBDC pilots for 2026-27."],
    ["Apr 2026", "New penalties for crypto reporting lapses take effect under the Income Tax Act 2025: ₹200 a day, ₹50,000 for inaccurate filings."],
    ["Feb 2026", "Budget 2026 keeps the 30% tax and 1% TDS unchanged."],
    ["Jan 2026", "Economic Survey 2025-26 warns stablecoins can disrupt capital flows. FIU-IND updates AML guidelines for crypto firms."],
    ["Dec 2025", "RBI's Financial Stability Report carries a special feature on stablecoins."],
    ["Jul 2025", "CoinDCX loses $44 million to a hack and absorbs the loss."],
    ["Jul 2024", "WazirX loses about $234 million in a hack linked to North Korea."],
    ["Mar 2023", "Crypto service providers come under the Prevention of Money Laundering Act."],
    ["2022", "30% tax on crypto gains from April; 1% TDS from July. RBI launches e-rupee pilots in November and December."],
    ["Mar 2020", "Supreme Court strikes down the RBI's 2018 banking ban."]
  ];
  const tlS = [
    ["Sep 2026", "The US Senate fails to advance the CLARITY Act on market structure, 49-50."],
    ["Jul 2026", "MiCA's transition period ends across the EU; only licensed firms may serve EU clients. USDT leaves EU-regulated platforms."],
    ["Jul 2026", "Sri Lanka's Cabinet names its Securities and Exchange Commission as regulator for virtual asset service providers, one of several smaller economies building such regimes."],
    ["Aug 2025", "Hong Kong's Stablecoins Ordinance takes effect."],
    ["Jul 2025", "The US GENIUS Act becomes law, setting federal rules for stablecoin issuers."],
    ["Jun 2024", "MiCA's stablecoin rules apply in the EU."],
    ["2021", "China bans crypto trading and mining."]
  ];
  $("#tl-india").innerHTML = tlI.map(e => `<div class="ev"><div class="dt">${e[0]}</div><div class="tx">${e[1]}</div></div>`).join("") + `<p class="source-line">${link(D.india.tradersSource, "Reuters")}, ${link("https://www.business-standard.com/budget/news/budget-2026-penalties-non-compliance-crypto-reporting-126020100987_1.html", "Business Standard")}, ${link("https://rbi.org.in/scripts/PublicationReportDetails.aspx?ID=1313", "RBI FSR")}.</p>`;
  $("#tl-sl").innerHTML = tlS.map(e => `<div class="ev"><div class="dt">${e[0]}</div><div class="tx">${e[1]}</div></div>`).join("") + `<p class="source-line">${link("https://www.orrick.com/Insights/2026/10/The-CLARITY-Act-Stalls-in-the-Senate-Whats-Next-for-Digital-Asset-Regulation", "Orrick")}, ${link("https://www.esma.europa.eu/sites/default/files/2026-04/ESMA75-113276571-1679_Statement_on_the_end_of_transitional_periods_under_MiCA.pdf", "ESMA")}, ${link("https://dgi.gov.lk/images/2026/07/Cabinet_Decision_on_27.07.2026_English.pdf", "Cabinet decision")}, ${link("https://www.paulhastings.com/insights/crypto-policy-tracker/senate-continues-negotiations-on-the-clarity-act-genius-act-implementation-continues-one-year-after-enactment-9th-circuit-affirms-block-on-fincen-border-reporting-order-and-dtcc-moves-forward-on", "Paul Hastings")}.</p>`;

  // policy builder
  const ctr = $("#pol-controls");
  let stance = 1, stable = 0, region = 0;
  const segCtl = (label, opts, init, cb, hint) => {
    const w = document.createElement("div"); w.className = "ctrl";
    w.innerHTML = `<label>${label}</label><div class="seg">${opts.map((o, i) => `<button class="${i === init ? "on" : ""}" data-v="${i}">${o}</button>`).join("")}</div>${hint ? `<div class="hint">${hint}</div>` : ""}`;
    ctr.appendChild(w);
    const bs = w.querySelectorAll("button");
    bs.forEach(b => b.addEventListener("click", () => { bs.forEach(x => x.classList.remove("on")); b.classList.add("on"); cb(+b.dataset.v); clearPresetHighlight("pol-presets"); run(); }));
    return { set: v => { bs.forEach(x => x.classList.toggle("on", +x.dataset.v === v)); cb(v); } };
  };
  const sStance = segCtl("Legal stance on crypto", ["Ban", "Tax and watch", "License"], 1, v => stance = v, "India today: tax and watch. The EU licenses; China bans.");
  const tds = slider(ctr, { id: "pol-tds", label: "TDS on each crypto transfer", min: 0, max: 1, step: .05, value: 1, fmt: v => v.toFixed(2) + "%", onInput: () => { clearPresetHighlight("pol-presets"); run(); } });
  const sStable = segCtl("Stablecoins", ["Not allowed", "Licensed dollar coins", "Dollar and local coins"], 0, v => stable = v);
  const travel = slider(ctr, { id: "pol-travel", label: "Travel rule and P2P monitoring", min: 0, max: 1, step: .05, value: .4, fmt: v => pct(v), onInput: () => { clearPresetHighlight("pol-presets"); run(); } });
  const cbdcS = slider(ctr, { id: "pol-cbdc", label: "Push on UPI links and CBDC corridors", min: 0, max: 1, step: .05, value: .4, fmt: v => pct(v), onInput: () => { clearPresetHighlight("pol-presets"); run(); } });
  const sReg = segCtl("Regional information sharing", ["No", "Yes"], 0, v => region = v);
  const pe = $("#pol-presets");
  const presets = [
    { name: "Tax and watch (India today)", v: { stance: 1, tds: 1, stable: 0, travel: .4, cbdc: .4, region: 0 } },
    { name: "Ban", v: { stance: 0, tds: 1, stable: 0, travel: .5, cbdc: .4, region: 0 } },
    { name: "License, low TDS", v: { stance: 2, tds: .1, stable: 1, travel: .7, cbdc: .5, region: 0 } },
    { name: "License, local coins, regional", v: { stance: 2, tds: .1, stable: 2, travel: .8, cbdc: .8, region: 1 } }
  ];
  presetRow(pe, presets, p => { sStance.set(p.v.stance); tds.set(p.v.tds); sStable.set(p.v.stable); travel.set(p.v.travel); cbdcS.set(p.v.cbdc); sReg.set(p.v.region); run(); });
  ctr.insertBefore(pe, ctr.children[1]);
  const base = M.policy({ stance: 1, tds: 1, stable: 0, travel: .4, cbdc: .4, region: 0 });
  function run(){
    const p = { stance, tds: tds.get(), stable, travel: travel.get(), cbdc: cbdcS.get(), region };
    const r = M.policy(p);
    STATE.policy = { p, r };
    C.radar($("#pol-radar"), { axes: M.POLICY_AXES, values: r.scores, compare: base.scores });
    $("#pol-readout").innerHTML = M.POLICY_AXES.map((a, i) => `<div class="r"><div class="k">${a}</div><div class="n">${Math.round(r.scores[i])}</div></div>`).join("");
    $("#pol-verdict").innerHTML = `<div class="verdict info"><b>Estimated share of trading offshore: ${pct(r.offshore)}.</b> At India's current settings the model gives about 66%, close to industry estimates of over 70% (${link("https://ambcrypto.com/indias-budget-2026-new-penalties-hit-crypto-reporting-is-a-fresh-crackdown-next/", "AMBCrypto")}).</div>`;
    const recs = [];
    const [vis, prot, aml, cap, sov, inn] = r.scores;
    if (p.tds > 0.3) recs.push(`<b>Lower the TDS to around 0.1%.</b> It keeps the reporting trail that the tax department wants while removing most of the push offshore. In this model, the TDS alone accounts for about ${Math.round(50 * p.tds)} points of the offshore share.`);
    if (stance !== 2) recs.push(`<b>Move from ${stance === 0 ? "a ban" : "tax-and-watch"} to licensing.</b> Licensing raises consumer protection and visibility at once, because users stay on platforms that regulators can inspect.`);
    if (p.travel < 0.6) recs.push(`<b>Enforce the travel rule and watch peer-to-peer markets.</b> This is the single lever that raises AML strength, visibility and capital-control integrity together.`);
    if (stable === 1) recs.push(`<b>Weigh the sovereignty cost of licensed dollar coins.</b> They improve visibility but reduce monetary sovereignty in this model by 25 points. Pairing them with well-regulated local-currency tokens recovers part of that.`);
    if (!region) recs.push(`<b>Set up regional information sharing with neighbouring supervisors.</b> It strengthens AML and reduces leakage at little cost, and it matters most for smaller supervisors.`);
    if (p.cbdc < 0.5) recs.push(`<b>Push harder on UPI links and CBDC corridors.</b> Cheap, fast local-currency options abroad reduce the pull towards dollar tokens.`);
    if (!recs.length) recs.push("This package scores well across all six goals. The main risk is execution: licensing, monitoring and cross-border cooperation all need supervisory staff and analytics capacity.");
    STATE.policy.recs = recs;
    $("#pol-narr").innerHTML = `<p>Every package involves trade-offs. A ban scores poorly on visibility and innovation because activity moves offshore, where regulators see nothing. Licensing with a low TDS keeps most activity at home, which raises visibility and protection. Allowing dollar stablecoins improves visibility but reduces monetary sovereignty, since households gain an easy route into dollars.</p><p><b>What to change from this starting point:</b></p><ul class="recs">${recs.map(x => `<li>${x}</li>`).join("")}</ul>`;
  }
  $("#pol-method").innerHTML = `<p>The scores follow a chain of reasoning. First the model estimates how much trading moves offshore, since activity regulators cannot see undermines almost every goal:</p>
    <div class="formula">offshore = 0.20 + 0.50 × TDS% + 0.25 × [ban] − 0.15 × [licensing] − 0.10 × monitoring − 0.05 × [information sharing]</div>
    <p>The 20% baseline reflects users who would trade offshore regardless, for access to more tokens and leverage. The TDS coefficient is set so that India's settings give about 66%, near reported estimates of over 70%. A ban adds 25 points because platforms leave and users follow them abroad.</p>
    <table class="tbl"><tr><th>Goal</th><th>How it is scored (0 to 100)</th></tr>
    <tr><td>Visibility</td><td>100 × (1 − offshore) × (0.5 + 0.5 × monitoring)</td></tr>
    <tr><td>Consumer protection</td><td>10 + 35 if licensing (10 if tax-and-watch) + 35 × (1 − offshore) + 20 × monitoring</td></tr>
    <tr><td>Anti-money laundering</td><td>100 × [1 − (1 − 0.55 × monitoring) × (1 − 0.35 × (1 − offshore)) × (1 − 0.2 × sharing)]</td></tr>
    <tr><td>Capital-control integrity</td><td>100 − 55 × offshore − 18 if dollar coins allowed + 12 × monitoring + 5 if sharing</td></tr>
    <tr><td>Monetary sovereignty</td><td>85 − 25 if dollar coins allowed − 25 × offshore + 15 × UPI/CBDC push + 10 if local coins allowed</td></tr>
    <tr><td>Innovation and jobs</td><td>25 + 35 if licensing (12 if tax-and-watch) − 30 × TDS% + 15 if local coins + 10 × UPI/CBDC push − 15 if ban</td></tr></table>
    <p class="small">The weights are judgements that reflect the evidence on this site, such as the offshore shift after India's TDS, the experience of MiCA licensing in the EU and the monetary concerns in the RBI's and BIS's work. Treat the scores as a way to see trade-offs, not as measurements.</p>`;
  run();
}

/* =========================================================
   11 PATHWAYS
   ========================================================= */
function ensureAll(){ ["stable", "pay", "dollar", "cbdc", "geo", "risk", "south"].forEach(n => { if (!rendered[n]){ RENDER[n](); rendered[n] = true; } }); }
function renderPath(){
  ensureAll();
  const d = STATE.dollar, run = STATE.run, cb = STATE.cbdc, sc = STATE.scen, po = STATE.policy, bk = STATE.becker, rm = STATE.remit;
  const top = sc.slice().sort((a, b) => b.prob - a.prob)[0];
  const pathName = { contained: "Contained", creeping: "Creeping dollarisation", entrenched: "Entrenched dollarisation" }[d.res.path];
  const cards = [
    ["Dollarisation lab", pathName, `Digital-dollar share reaches ${pct(d.res.s10, 2)} after ten years; reserve drain ${d.res.drain10.toFixed(1)}%.`, d.res.path === "contained" ? "green" : d.res.path === "creeping" ? "amber" : "red", "dollar"],
    ["Stablecoin run lab", run.verdict === "held" ? "Peg held" : run.verdict === "wobbled" ? "Peg wobbled" : "Peg broke", `Lowest price $${run.minPrice.toFixed(3)}; ${pct(run.redeemedShare)} of tokens redeemed in 30 days.`, run.verdict === "held" ? "green" : run.verdict === "wobbled" ? "amber" : "red", "stable"],
    ["CBDC lab", cb.res.peak < 0.01 ? "Little take-up" : cb.res.peak < 0.1 ? "Moderate shift" : "Large deposit shift", `Peak CBDC share ${pct(cb.res.peak, 1)}; bank lending capacity bottoms at ${(cb.res.minLend * 100).toFixed(1)}.`, cb.res.peak < 0.1 ? "green" : "amber", "cbdc"],
    ["Geopolitics explorer", top.name, `Leading world at ${(top.prob * 100).toFixed(0)}% under your settings.`, "slate", "geo"],
    ["Policy builder", `Offshore share ${pct(po.r.offshore)}`, `Weakest goal: ${M.POLICY_AXES[po.r.scores.indexOf(Math.min(...po.r.scores))].toLowerCase()} (${Math.round(Math.min(...po.r.scores))}/100).`, po.r.offshore > 0.5 ? "amber" : "green", "south"],
    ["Remittances", `Cheapest: ${rm.rows.slice().sort((a, b) => a.pct - b.pct)[0].name}`, `For $${rm.amount} to ${rm.dest}; stablecoin route costs ${rm.rows.find(r => r.name === "Stablecoin route").pct.toFixed(2)}%.`, "teal", "pay"]
  ];
  $("#path-summary").innerHTML = cards.map(c => `<div class="card" style="cursor:pointer" data-goto="${c[4]}"><div class="kicker" style="color:var(--muted)">${c[0]}</div><h3>${c[1]}</h3><p class="small" style="color:var(--ink-2)">${c[2]}</p></div>`).join("");
  const recs = [];
  (d.recs || []).forEach(r => recs.push([r, `From the dollarisation lab, where your settings give a net pull of ${d.res.N.toFixed(1)}.`]));
  if (run.verdict !== "held") recs.push(["Require stablecoins used in the country to hold reserves in cash and short-term government debt, with daily disclosure.", `From the stablecoin lab: with ${pct(1 - STATE.runP.liquid)} of reserves in less liquid assets and your behaviour settings, the peg ${run.verdict === "broke" ? "broke" : "wobbled"}.`]);
  if (cb.res.peak > 0.1) recs.push(["Set a holding limit on any retail CBDC and keep it non-interest-bearing, or prepare a lend-back facility.", `From the CBDC lab: up to ${pct(cb.res.peak, 1)} of deposits moved into the CBDC.`]);
  if (bk.r.ev > 0) recs.push(["Raise the chance of detection before raising penalties: travel-rule coverage, analytics and cross-border cooperation.", `From the laundering lab: detection is only ${pct(bk.r.pd, 1)}, so laundering still pays on average.`]);
  (po.recs || []).slice(0, 3).forEach(r => recs.push([r, "From the policy builder."]));
  if (top.id === "B") recs.push(["Prepare for a split payment system: diversify settlement options without joining any single bloc's platform exclusively, and assess sanctions exposure of each rail.", "From the geopolitics explorer, where a split system leads."]);
  if (top.id === "A") recs.push(["Prepare for wide dollar-token use: license issuers that serve local users, require local legal entities, and monitor the peer-to-peer premium.", "From the geopolitics explorer, where dollar tokens spread."]);
  if (top.id === "C") recs.push(["Invest early in Project Nexus and bilateral UPI links, and bring neighbouring countries' fast-payment systems into the same network.", "From the geopolitics explorer, where linked public rails lead."]);
  $("#path-recs").innerHTML = recs.map(r => `<li>${r[0]}<br><span class="small">${r[1]}</span></li>`).join("");

  const core = [
    ["Tie every claim to an instrument", "A CBDC changes the payment rail and leaves the currency the same. Dollar stablecoins extend the dollar's reach. Bitcoin is a volatile asset. Policies that treat them as one category end up wrong for at least one of them."],
    ["Keep activity where regulators can see it", "Bans and high transaction taxes push trading offshore, where regulators see nothing. Licensing with a low TDS and strong reporting keeps visibility and protects users. India's 1% TDS is the clearest example of a tool that works against its own aim."],
    ["Defend monetary reach with returns and alternatives", "The strongest defence against digital dollarisation is a currency worth holding: positive real deposit rates, credible inflation control and convenient local digital options. Controls help at the margin but leak."],
    ["Build cross-border links that keep national currencies", "UPI links, Project Nexus and well-designed CBDC corridors cut remittance costs without pushing households into dollars. They also reduce reliance on any single foreign platform, whether US-issued tokens or China-led rails."],
    ["Share information across borders", "Detection, more than penalties, deters laundering. Regional information sharing, common travel-rule standards and shared analytics capacity help most for the smaller supervisor."],
    ["Plan for failure", "Require segregated customer assets, local legal entities for platforms serving local users, clear loss-allocation rules after hacks, and reserve rules for stablecoins. The WazirX and Binance episodes show the cost of leaving these questions open."]
  ];
  $("#core-recs").innerHTML = core.map(c => `<div class="card"><h4>${c[0]}</h4><p class="small" style="color:var(--ink-2);font-size:13px">${c[1]}</p></div>`).join("");
}

/* =========================================================
   12 SOURCES
   ========================================================= */
function renderSources(){
  const groups = [
    ["Official data", [
      ["IMF, Currency Composition of Official Foreign Exchange Reserves (COFER), Q2 2026", "https://data.imf.org/en/news/imf-data-brief-september-30"],
      ["BIS, Triennial Central Bank Survey 2025", "https://www.bis.org/statistics/rpfx25.htm"],
      ["World Bank, Remittance Prices Worldwide, Issue 53", D.remitCosts.source.url],
      ["RBI, Balance of Payments Q4 2025-26", "https://rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=62890"],
      ["RBI, Financial Stability Report, December 2025", "https://rbi.org.in/scripts/PublicationReportDetails.aspx?ID=1313"],
            ["Sri Lanka Cabinet decisions, 27 July 2026 (example of a new VASP regime)", "https://dgi.gov.lk/images/2026/07/Cabinet_Decision_on_27.07.2026_English.pdf"],
      ["ESMA, statement on the end of MiCA transitional periods", "https://www.esma.europa.eu/sites/default/files/2026-04/ESMA75-113276571-1679_Statement_on_the_end_of_transitional_periods_under_MiCA.pdf"]
    ]],
    ["Market and crime data", [
      ["DefiLlama stablecoin dashboard", "https://defillama.com/stablecoins"],
      ["Stablecoin supply snapshot, 16 Nov 2026", "https://stablecoininsider.org/stablecoin-supply-snapshot-2026-11-16/"],
      ["Chainalysis 2026 Crypto Crime Report, via The Block", "https://www.theblock.co/post/384753/crypto-crime-150-billion-usd-2025-state-actors-scale-onchain-chainalysis"],
      ["Binance theft recap, Cointelegraph", "https://cointelegraph.com/news/recap-binances-record-63b-hack-unfolded"],
      ["mBridge volumes, The Block citing Reuters", D.mbridge.source],
      ["Cambridge Bitcoin Electricity Consumption Index", "https://ccaf.io/cbnsi/cbeci"],
      ["Atlantic Council CBDC Tracker", "https://www.atlanticcouncil.org/cbdctracker/"],
      ["Standard Chartered estimate of EM deposit outflows, via Reuters", D.stdChartered.source]
    ]],
    ["Theory: money, runs and stablecoins", [
      ["McLeay, Radia and Thomas (2014), Money creation in the modern economy", "https://www.bankofengland.co.uk/quarterly-bulletin/2014/q1/money-creation-in-the-modern-economy"],
      ["Diamond and Dybvig (1983), Bank Runs, Deposit Insurance, and Liquidity", "https://doi.org/10.1086/261155"],
      ["Gorton and Zhang (2021), Taming Wildcat Stablecoins", "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3888752"],
      ["Ahmed and Aldasoro (2025), Stablecoins and safe asset prices, BIS WP 1270", "https://www.bis.org/publ/work1270.htm"],
      ["Liao and Caramichael (2022), Stablecoins: Growth Potential and Impact on Banking", "https://www.federalreserve.gov/econres/ifdp/stablecoins-growth-potential-and-impact-on-banking.htm"],
      ["BIS Annual Economic Report 2025, ch. III", "https://www.bis.org/publ/arpdf/ar2025e3.htm"],
      ["Griffin and Shams (2020), Is Bitcoin Really Untethered?", "https://doi.org/10.1111/jofi.12903"],
      ["Budish (2018), The Economic Limits of Bitcoin and the Blockchain", "https://www.nber.org/papers/w24717"],
      ["Huberman, Leshno and Moallemi (2021), Monopoly Without a Monopolist", "https://doi.org/10.1093/restud/rdab014"],
      ["Schilling and Uhlig (2019), Some simple bitcoin economics", "https://doi.org/10.1016/j.jmoneco.2019.07.002"]
    ]],
    ["Theory: open economy, CBDC and geopolitics", [
      ["Calvo and Végh (1992), Currency Substitution in Developing Countries", "https://doi.org/10.5089/9781451845884.001"],
      ["Levy Yeyati (2006), Financial dollarization", "https://doi.org/10.1111/j.1468-0327.2006.00153.x"],
      ["Mundell (1963), Capital Mobility and Stabilization Policy", "https://doi.org/10.2307/139336"],
      ["Obstfeld, Shambaugh and Taylor (2005), The Trilemma in History", "https://doi.org/10.1162/0034653054638300"],
      ["Rey (2013), Dilemma not Trilemma", "https://www.nber.org/papers/w21162"],
      ["Graf von Luckner, Reinhart and Rogoff (2021), Decrypting New Age International Capital Flows", "https://www.nber.org/papers/w29337"],
      ["Gopinath et al. (2020), Dominant Currency Paradigm", "https://doi.org/10.1257/aer.20171201"],
      ["Keister and Sanches (2023), Should Central Banks Issue Digital Currency?", "https://doi.org/10.1093/restud/rdac017"],
      ["Fernández-Villaverde et al. (2020), Central Bank Digital Currency: Central Banking for All?", "https://www.nber.org/papers/w26753"],
      ["Ferrari Minesso, Mehl and Stracca (2022), CBDC in an Open Economy", "https://doi.org/10.1016/j.jmoneco.2022.02.001"],
      ["Farrell and Newman (2019), Weaponized Interdependence", "https://doi.org/10.1162/isec_a_00351"],
      ["Cipriani, Goldberg and La Spada (2023), Financial Sanctions, SWIFT, and the International Payment System", "https://doi.org/10.1257/jep.37.1.31"]
    ]],
    ["Theory: markets, regulation and adoption", [
      ["Rochet and Tirole (2003), Platform Competition in Two-Sided Markets", "https://doi.org/10.1162/154247603322493212"],
      ["Katz and Shapiro (1985), Network Externalities, Competition, and Compatibility", "https://www.jstor.org/stable/1814809"],
      ["Kiyotaki and Wright (1989), On Money as a Medium of Exchange", "https://doi.org/10.1086/261634"],
      ["Akerlof (1970), The Market for Lemons", "https://doi.org/10.2307/1879431"],
      ["Becker (1968), Crime and Punishment: An Economic Approach", "https://doi.org/10.1086/259394"],
      ["Stigler (1971), The Theory of Economic Regulation", "https://doi.org/10.2307/3003160"],
      ["Makarov and Schoar (2020), Trading and Arbitrage in Cryptocurrency Markets", "https://doi.org/10.1016/j.jfineco.2019.07.001"],
      ["Bass (1969), A New Product Growth Model", "https://doi.org/10.1287/mnsc.15.5.215"],
      ["Sultan, Farley and Lehmann (1990), A Meta-Analysis of Diffusion Models", "https://doi.org/10.2307/3172763"]
    ]],
    ["Policy frameworks", [
      ["IMF, Elements of Effective Policies for Crypto Assets (2023)", "https://www.imf.org/en/Publications/Policy-Papers/Issues/2023/02/23/Elements-of-Effective-Policies-for-Crypto-Assets-530092"],
      ["FSB, High-level Recommendations (2023)", "https://www.fsb.org/2023/07/high-level-recommendations-for-the-regulation-supervision-and-oversight-of-crypto-asset-activities-and-markets-final-report/"],
      ["IMF-FSB Synthesis Paper (2023)", "https://www.fsb.org/2023/09/imf-fsb-synthesis-paper-policies-for-crypto-assets/"],
      ["FATF on virtual assets", "https://www.fatf-gafi.org/en/topics/virtual-assets.html"],
      ["Basel Committee, Prudential treatment of cryptoasset exposures", "https://www.bis.org/bcbs/publ/d545.htm"],
      ["CPMI-IOSCO, Principles for Financial Market Infrastructures", "https://www.bis.org/cpmi/publ/d101a.pdf"],
      ["BIS and central banks, CBDC foundational principles (2020)", "https://www.bis.org/publ/othp33.htm"]
    ]]
  ];
  $("#sources-list").innerHTML = groups.map(g => `<div class="card"><h4>${g[0]}</h4><ul class="recs">${g[1].map(s => `<li>${link(s[1], s[0])}</li>`).join("")}</ul></div>`).join("") +
    `<div class="card tint-gold"><h4>Method notes and caveats</h4><ul class="recs"><li>Crypto market figures move daily. Figures here are snapshots from October and November 2026.</li><li>News reports of on-chain data sometimes differ slightly because aggregators count tokens and chains differently.</li><li>Every model coefficient is listed in the lab that uses it, with the reason for its value. Where a value is a judgement, the lab says so.</li><li>The scenario explorer and policy builder are structured ways of reasoning, not forecasts.</li></ul></div>`;
}

const RENDER = { start: renderStart, basics: renderBasics, stable: renderStable, pay: renderPay, dollar: renderDollar, cbdc: renderCBDC, stages: renderStages, geo: renderGeo, risk: renderRisk, south: renderSouth, path: () => {}, sources: renderSources };

window.addEventListener("hashchange", () => { const h = location.hash.slice(1); if (RENDER[h] && !$("#tab-" + h).classList.contains("active")) openTab(h); });
document.addEventListener("DOMContentLoaded", () => {
  const h = (location.hash || "#start").slice(1);
  openTab(RENDER[h] ? h : "start");
});
})();
