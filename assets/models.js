/* Simulation models. Every coefficient is explained on the page next to the model that uses it. */
(function(){
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* 1. Stablecoin reserve run (daily, 30 days)
     Stocks: T tokens outstanding, L liquid reserves, I less liquid reserves.
     Price p = min(1, (L + I*(1 - h_eff*q)) / T), where q = max(fire-sale pressure, doubt about the less liquid assets).
     Redemption rate r = base + shock*0.5^(t-1) + k*(1-tau)*(discount) + 0.02*k*(1-tau)*(drain of liquid buffer). */
  function stablecoinRun(p){
    const days = 30;
    const A0 = 100 * (1 + p.cushion);
    let T = 100, L = A0 * p.liquid, I = A0 * (1 - p.liquid);
    const L0 = L;
    let price = 1;
    const out = { day: [0], price: [1], tokens: [T], liquid: [L], illiquid: [I], redeem: [0] };
    for (let t = 1; t <= days; t++){
      const backstop = p.backstopDay > 0 && t >= p.backstopDay;
      const hEff = backstop ? Math.min(p.haircut, 0.02) : p.haircut;
      const doubt = backstop ? 0 : p.doubt;
      const gap = 1 - price;
      const drain = 1 - L / Math.max(L0, 1e-9);
      let r = 0.002 + p.shock * Math.pow(0.5, t - 1) + p.panic * (1 - p.transparency) * gap + 0.02 * p.panic * (1 - p.transparency) * Math.max(0, drain - 0.3);
      if (backstop) r = 0.002 + 0.3 * p.panic * (1 - p.transparency) * gap;
      r = clamp(r, 0, 0.5);
      const R = r * T;
      const fromL = Math.min(L, R);
      L -= fromL;
      let rem = R - fromL, paid = fromL;
      if (rem > 0 && I > 0){
        const need = rem / (1 - hEff);
        if (need <= I){ I -= need; paid += rem; }
        else { paid += I * (1 - hEff); I = 0; }
      }
      T = Math.max(0, T - paid);
      const q = Math.max(1 - L / Math.max(L0, 1e-9), doubt);
      price = T > 0.01 ? clamp((L + I * (1 - hEff * q)) / T, 0, 1) : (L + I > 0 ? 1 : 0);
      out.day.push(t); out.price.push(price); out.tokens.push(T); out.liquid.push(L); out.illiquid.push(I); out.redeem.push(R);
    }
    const minP = Math.min(...out.price);
    out.minPrice = minP;
    out.minDay = out.price.indexOf(minP);
    out.finalPrice = out.price[out.price.length - 1];
    out.redeemedShare = 1 - out.tokens[out.tokens.length - 1] / 100;
    out.verdict = minP >= 0.995 ? "held" : minP >= 0.97 ? "wobbled" : "broke";
    return out;
  }

  /* 2. Remittance cost by channel. All fees are user-editable. */
  function remittance(amount, ch, opts){
    const rows = ch.map(c => {
      const parts = c.fees.map(f => ({ name: f.name, cost: (f.fixed || 0) + amount * (f.pct || 0) / 100, kind: f.kind || "fee" }));
      const counted = parts.filter(x => x.kind !== "tds" || opts.countTDS);
      const total = counted.reduce((a, x) => a + x.cost, 0);
      return { name: c.name, color: c.color, parts, total, pct: total / amount * 100, received: amount - total };
    });
    return rows;
  }

  /* 3. Currency substitution (dollarisation) model, quarterly for 10 years.
     Net pull N = 1.0*dep + 0.5*infl - 0.8*realRate + 4*access + 6*stress - 5*enforce - 3*localAlt
     Ceiling S* = 0.6 * (1 - exp(-max(N,0)/40))
     Bass diffusion toward S*: ds = (p + q*s/S*) * (S* - s) * dt   with p = 0.03, q = 0.38 per year
     Slow unwinding when S* < s: ds = -delta*(s - S*)*dt, delta = 0.2 per year (hysteresis) */
  const DOLLAR_W = { dep: 1.0, infl: 0.5, rr: 0.8, access: 4, stress: 6, enforce: 5, localAlt: 3 };
  function netPull(p){
    return DOLLAR_W.dep * p.dep + DOLLAR_W.infl * p.infl - DOLLAR_W.rr * p.rr + DOLLAR_W.access * p.access + DOLLAR_W.stress * p.stress - DOLLAR_W.enforce * p.enforce - DOLLAR_W.localAlt * p.localAlt;
  }
  function dollarisation(p){
    const dt = 0.25, steps = 40, bp = 0.03, bq = 0.38, delta = 0.2;
    const N = netPull(p);
    const Sstar = 0.6 * (1 - Math.exp(-Math.max(N, 0) / 40));
    let s = p.s0;
    const out = { q: [0], s: [s], trans: [1 - s], drain: [0], N, Sstar };
    for (let k = 1; k <= steps; k++){
      let ds;
      if (Sstar > s) ds = (bp + bq * s / Math.max(Sstar, 1e-9)) * (Sstar - s) * dt;
      else ds = -delta * (s - Sstar) * dt;
      s = clamp(s + ds, 0, 0.95);
      out.q.push(k); out.s.push(s); out.trans.push(1 - s);
      out.drain.push(Math.max(0, (s - p.s0)) * p.depToRes * p.cbShare * 100);
    }
    const s10 = out.s[out.s.length - 1];
    out.s10 = s10;
    out.drain10 = out.drain[out.drain.length - 1];
    out.path = s10 < 0.01 ? "contained" : s10 < 0.10 ? "creeping" : "entrenched";
    return out;
  }

  /* 4. Retail CBDC and bank deposits, quarterly for 3 years.
     Desired CBDC share c* = min(cap, max(0, 0.02 + 0.04*gap + 0.06*conv + 0.25*crisis_t))
     Adjustment: c_t = c_{t-1} + 0.4*(c* - c_{t-1})
     Lending index = (1 - c) + lendBack*c
     Funding-cost rise (bp) = 150*c*(1 - lendBack) + 50*c*lendBack */
  function cbdc(p){
    const steps = 12;
    let c = 0;
    const out = { q: [0], c: [0], dep: [1], lend: [1], cost: [0] };
    for (let t = 1; t <= steps; t++){
      const crisisT = p.crisis > 0 && t >= 5 ? p.crisis * Math.pow(0.55, t - 5) : 0;
      const desired = Math.min(p.cap, Math.max(0, 0.02 + 0.04 * p.gap + 0.06 * p.conv + 0.25 * crisisT));
      c = c + 0.4 * (desired - c);
      c = clamp(c, 0, 1);
      out.q.push(t); out.c.push(c); out.dep.push(1 - c);
      out.lend.push((1 - c) + p.lendBack * c);
      out.cost.push(150 * c * (1 - p.lendBack) + 50 * c * p.lendBack);
    }
    out.peak = Math.max(...out.c);
    out.minLend = Math.min(...out.lend);
    out.peakCost = Math.max(...out.cost);
    return out;
  }

  /* 5. Becker's economics of crime applied to laundering through crypto.
     Detection on traceable routes: 1 - (1 - 0.5*travel)*(1 - 0.4*analytics)
     Detection on untraceable routes (mixers, unhosted wallets): 0.15*analytics
     p = [(1-u)*traceable + u*untraceable] * (0.5 + 0.5*coop)
     Expected value = gain - p*penalty*gain - 0.10*gain (cost of laundering) */
  function becker(p){
    const traceable = 1 - (1 - 0.5 * p.travel) * (1 - 0.4 * p.analytics);
    const untr = 0.15 * p.analytics;
    const pd = ((1 - p.unhosted) * traceable + p.unhosted * untr) * (0.5 + 0.5 * p.coop);
    const ev = 100 - pd * p.penalty * 100 - 10;
    return { pd, ev, breakEvenPenalty: pd > 0 ? 0.9 / pd : Infinity };
  }

  /* 6. Scenario explorer to 2030: linear scores turned into weights with a softmax (temperature 0.8). */
  const SCEN = [
    { id: "A", name: "Dollar tokens spread", base: 0.5, w: [0.9, 0.2, -0.3, -0.3, -0.6, -0.2], color: "#6e7d99" },
    { id: "B", name: "Rival rails, split system", base: -0.4, w: [0.1, 0.8, 0.9, -0.2, 0.1, -0.1], color: "#b56b82" },
    { id: "C", name: "Linked public rails", base: 0.5, w: [-0.3, -0.1, -0.1, 1.0, 0.4, 0.6], color: "#4f8f8b" },
    { id: "D", name: "Slow patchwork", base: 0.7, w: [-0.2, 0.0, -0.2, -0.4, 0.3, -0.3], color: "#c49a5c" }
  ];
  const DRIVERS = ["US push for dollar stablecoins", "Use of sanctions and payment controls", "Chinese push for e-CNY and mBridge abroad", "Progress on linking fast-payment systems and tokenised deposits", "Trust shocks (large hacks, depegs)", "South Asian openness and coordination"];
  function scenarios(x){
    const scores = SCEN.map(s => s.base + s.w.reduce((a, w, i) => a + w * x[i], 0));
    const ex = scores.map(v => Math.exp(v / 0.8));
    const sum = ex.reduce((a, b) => a + b, 0);
    return SCEN.map((s, i) => ({ ...s, score: scores[i], prob: ex[i] / sum }));
  }

  /* 7. Policy builder scores (0 to 100). */
  function policy(p){
    const ban = p.stance === 0, watch = p.stance === 1, lic = p.stance === 2;
    const offshore = clamp(0.2 + 0.5 * p.tds + (ban ? 0.25 : 0) - (lic ? 0.15 : 0) - 0.1 * p.travel - (p.region ? 0.05 : 0), 0.02, 0.95);
    const dollarCoins = p.stable === 1 || p.stable === 2;
    const localCoins = p.stable === 2;
    const visibility = 100 * (1 - offshore) * (0.5 + 0.5 * p.travel);
    const protection = clamp(10 + (lic ? 35 : watch ? 10 : 0) + 35 * (1 - offshore) + 20 * p.travel, 0, 100);
    const aml = 100 * (1 - (1 - 0.55 * p.travel) * (1 - 0.35 * (1 - offshore)) * (1 - (p.region ? 0.2 : 0)));
    const capital = clamp(100 - 55 * offshore - (dollarCoins ? 18 : 0) + 12 * p.travel + (p.region ? 5 : 0), 0, 100);
    const sovereignty = clamp(85 - (dollarCoins ? 25 : 0) - 25 * offshore + 15 * p.cbdc + (localCoins ? 10 : 0), 0, 100);
    const innovation = clamp(25 + (lic ? 35 : watch ? 12 : 0) - 30 * p.tds + (localCoins ? 15 : 0) + 10 * p.cbdc - (ban ? 15 : 0), 0, 100);
    return { offshore, scores: [visibility, protection, aml, capital, sovereignty, innovation] };
  }
  const POLICY_AXES = ["Visibility to regulators", "Consumer protection", "Anti-money laundering", "Capital-control integrity", "Monetary sovereignty", "Innovation and jobs"];

  window.Models = { stablecoinRun, remittance, dollarisation, netPull, DOLLAR_W, cbdc, becker, scenarios, SCEN, DRIVERS, policy, POLICY_AXES, clamp };
})();
