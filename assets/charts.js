/* Small, dependency-free SVG chart helpers and a SHA-256 implementation. */
(function(){
  const NS = "http://www.w3.org/2000/svg";
  const tip = document.createElement("div");
  tip.className = "tip";
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(tip));

  function el(name, attrs, parent){
    const n = document.createElementNS(NS, name);
    for (const k in (attrs||{})) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function showTip(e, html){ tip.innerHTML = html; tip.style.opacity = 1; moveTip(e); }
  function moveTip(e){
    const x = e.clientX + 14, y = e.clientY + 14;
    tip.style.left = Math.min(x, window.innerWidth - 270) + "px";
    tip.style.top = y + "px";
  }
  function hideTip(){ tip.style.opacity = 0; }

  function niceMax(v){
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const n = v / p;
    const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return m * p;
  }

  /* Line chart.
     opts: { series:[{name,color,values:[number], dash, width, area}], labels:[string], yMin, yMax, yFmt, height, refLines:[{y,label,color}], markers:[{i, label}] } */
  function line(container, opts){
    container.innerHTML = "";
    const W = opts.width || Math.max(300, container.clientWidth || 640), H = opts.height || 240;
    const m = { t: 14, r: 16, b: 28, l: 44 };
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": opts.title || "chart" }, container);
    const n = opts.labels.length;
    let yMax = opts.yMax, yMin = opts.yMin != null ? opts.yMin : 0;
    if (yMax == null){
      let mx = -Infinity;
      opts.series.forEach(s => s.values.forEach(v => { if (v != null && v > mx) mx = v; }));
      (opts.refLines||[]).forEach(r => { if (r.y > mx) mx = r.y; });
      yMax = niceMax(mx * 1.05);
    }
    const x = i => m.l + (n <= 1 ? 0 : i * (W - m.l - m.r) / (n - 1));
    const y = v => H - m.b - (v - yMin) / (yMax - yMin) * (H - m.t - m.b);
    const fmt = opts.yFmt || (v => v);
    const g = el("g", { class: "grid" }, svg);
    const ticks = 4;
    const ax = el("g", { class: "axis" }, svg);
    for (let k = 0; k <= ticks; k++){
      const v = yMin + (yMax - yMin) * k / ticks;
      el("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, g);
      const t = el("text", { x: m.l - 6, y: y(v) + 3, "text-anchor": "end" }, ax);
      t.textContent = fmt(v);
    }
    const every = opts.tickEvery || Math.max(1, Math.ceil(n / (opts.maxXTicks || 8)));
    opts.labels.forEach((lb, i) => {
      if (i % every !== 0 && i !== n - 1) return;
      const t = el("text", { x: x(i), y: H - 8, "text-anchor": "middle" }, ax);
      t.textContent = lb;
    });
    (opts.refLines||[]).forEach(r => {
      el("line", { x1: m.l, x2: W - m.r, y1: y(r.y), y2: y(r.y), stroke: r.color || "#c49a5c", "stroke-dasharray": "4 4", "stroke-width": 1 }, svg);
      const t = el("text", { x: W - m.r, y: y(r.y) - 4, "text-anchor": "end", "font-size": "10.5", fill: r.color || "#94703b" }, svg);
      t.textContent = r.label;
    });
    (opts.bands||[]).forEach(b => {
      el("rect", { x: x(b.from), y: m.t, width: Math.max(2, x(b.to) - x(b.from)), height: H - m.t - m.b, fill: b.color || "#f5e7ec", opacity: .55 }, svg);
      if (b.label){ const t = el("text", { x: x(b.from) + 4, y: m.t + 11, "font-size": "10.5", fill: "#9c5870" }, svg); t.textContent = b.label; }
    });
    opts.series.forEach(s => {
      const pts = s.values.map((v, i) => v == null ? null : [x(i), y(v)]).filter(Boolean);
      if (!pts.length) return;
      if (s.area){
        const d = "M" + pts.map(p => p.join(",")).join("L") + `L${pts[pts.length-1][0]},${y(yMin)}L${pts[0][0]},${y(yMin)}Z`;
        el("path", { d, fill: s.color, opacity: .1 }, svg);
      }
      const d = "M" + pts.map(p => p.join(",")).join("L");
      const p = el("path", { d, fill: "none", stroke: s.color, "stroke-width": s.width || 2, "stroke-linejoin": "round", "stroke-linecap": "round" }, svg);
      if (s.dash) p.setAttribute("stroke-dasharray", s.dash);
      if (opts.animate !== false){
        const len = p.getTotalLength ? p.getTotalLength() : 0;
        if (len){ p.style.strokeDasharray = s.dash ? s.dash : len; if (!s.dash){ p.style.strokeDashoffset = len; p.getBoundingClientRect(); p.style.transition = "stroke-dashoffset .9s ease"; p.style.strokeDashoffset = 0; } }
      }
      if (s.dots){ pts.forEach(pt => el("circle", { cx: pt[0], cy: pt[1], r: 3, fill: "#fff", stroke: s.color, "stroke-width": 1.5 }, svg)); }
    });
    (opts.markers||[]).forEach(mk => {
      el("line", { x1: x(mk.i), x2: x(mk.i), y1: m.t, y2: H - m.b, stroke: "#b56b82", "stroke-dasharray": "2 3" }, svg);
      const t = el("text", { x: x(mk.i) + 4, y: m.t + 10, "font-size": "10.5", fill: "#9c5870" }, svg); t.textContent = mk.label;
    });
    // hover
    const hover = el("rect", { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, fill: "transparent" }, svg);
    const guide = el("line", { y1: m.t, y2: H - m.b, stroke: "#b8b2aa", "stroke-width": 1, opacity: 0 }, svg);
    hover.addEventListener("mousemove", e => {
      const r = svg.getBoundingClientRect();
      const px = (e.clientX - r.left) * W / r.width;
      const i = Math.max(0, Math.min(n - 1, Math.round((px - m.l) / ((W - m.l - m.r) / Math.max(1, n - 1)))));
      guide.setAttribute("x1", x(i)); guide.setAttribute("x2", x(i)); guide.setAttribute("opacity", 1);
      const rows = opts.series.map(s => s.values[i] == null ? "" : `<div><span style="color:${s.color}">●</span> ${s.name}: <b>${(opts.tipFmt||fmt)(s.values[i])}</b></div>`).join("");
      showTip(e, `<div style="opacity:.8">${opts.labels[i]}</div>${rows}`);
    });
    hover.addEventListener("mouseleave", () => { hideTip(); guide.setAttribute("opacity", 0); });
    return svg;
  }

  /* Horizontal bar chart. opts: { items:[{label,value,color,note}], fmt, height, max } */
  function hbar(container, opts){
    container.innerHTML = "";
    const W = opts.width || Math.max(300, container.clientWidth || 640), rowH = opts.rowH || 26, m = { t: 6, r: 70, b: 6, l: opts.labelW || 170 };
    const H = m.t + m.b + rowH * opts.items.length;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img" }, container);
    const max = opts.max || niceMax(Math.max(...opts.items.map(d => d.value)));
    const fmt = opts.fmt || (v => v);
    opts.items.forEach((d, i) => {
      const y0 = m.t + i * rowH;
      const t = el("text", { x: m.l - 8, y: y0 + rowH / 2 + 4, "text-anchor": "end", "font-size": "11.5", fill: "#4a4f5c" }, svg);
      t.textContent = d.label;
      el("rect", { x: m.l, y: y0 + 5, width: W - m.l - m.r, height: rowH - 10, rx: 4, fill: "#f2ede6" }, svg);
      const w = Math.max(2, (d.value / max) * (W - m.l - m.r));
      const b = el("rect", { x: m.l, y: y0 + 5, width: 0, height: rowH - 10, rx: 4, fill: d.color || "#b56b82" }, svg);
      requestAnimationFrame(() => { b.style.transition = "width .8s ease"; b.setAttribute("width", w); });
      const v = el("text", { x: m.l + w + 6, y: y0 + rowH / 2 + 4, "font-size": "11.5", fill: "#30343f", "font-weight": "600" }, svg);
      v.textContent = fmt(d.value);
      const hit = el("rect", { x: 0, y: y0, width: W, height: rowH, fill: "transparent" }, svg);
      hit.addEventListener("mousemove", e => showTip(e, `<b>${d.label}</b><br>${fmt(d.value)}${d.note ? "<br><span style='opacity:.8'>" + d.note + "</span>" : ""}`));
      hit.addEventListener("mouseleave", hideTip);
    });
    return svg;
  }

  /* Vertical bars, optional stacking. opts: { labels, series:[{name,color,values}], stacked, fmt, height } */
  function vbar(container, opts){
    container.innerHTML = "";
    const W = opts.width || Math.max(300, container.clientWidth || 640), H = opts.height || 230, m = { t: 14, r: 12, b: 30, l: 44 };
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img" }, container);
    const n = opts.labels.length;
    const totals = opts.labels.map((_, i) => opts.stacked ? opts.series.reduce((a, s) => a + Math.max(0, s.values[i] || 0), 0) : Math.max(...opts.series.map(s => s.values[i] || 0)));
    let max = opts.max || niceMax(Math.max(...totals, ...(opts.refLines||[]).map(r => r.y)) * 1.05);
    const y = v => H - m.b - v / max * (H - m.t - m.b);
    const fmt = opts.fmt || (v => v);
    const g = el("g", { class: "grid" }, svg), ax = el("g", { class: "axis" }, svg);
    for (let k = 0; k <= 4; k++){
      const v = max * k / 4;
      el("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, g);
      const t = el("text", { x: m.l - 6, y: y(v) + 3, "text-anchor": "end" }, ax); t.textContent = fmt(v);
    }
    const band = (W - m.l - m.r) / n;
    const bw = opts.stacked ? band * .55 : band * .7 / opts.series.length;
    opts.labels.forEach((lb, i) => {
      const cx = m.l + band * i + band / 2;
      const t = el("text", { x: cx, y: H - 10, "text-anchor": "middle" }, ax); t.textContent = lb;
      let acc = 0;
      opts.series.forEach((s, j) => {
        const v = Math.max(0, s.values[i] || 0);
        let x0, y0, h;
        if (opts.stacked){ x0 = cx - bw / 2; y0 = y(acc + v); h = y(acc) - y(acc + v); acc += v; }
        else { x0 = cx - (bw * opts.series.length) / 2 + j * bw; y0 = y(v); h = y(0) - y(v); }
        const r = el("rect", { x: x0, y: y(0), width: bw - 2, height: 0, rx: 3, fill: (opts.colors && opts.series.length === 1) ? opts.colors[i] : s.color }, svg);
        requestAnimationFrame(() => { r.style.transition = "all .7s ease"; r.setAttribute("y", y0); r.setAttribute("height", Math.max(0, h)); });
        r.addEventListener("mousemove", e => showTip(e, `<b>${lb}</b><br>${s.name}: ${fmt(s.values[i])}`));
        r.addEventListener("mouseleave", hideTip);
      });
    });
    (opts.refLines||[]).forEach(r => {
      el("line", { x1: m.l, x2: W - m.r, y1: y(r.y), y2: y(r.y), stroke: r.color || "#c49a5c", "stroke-dasharray": "4 4" }, svg);
      const t = el("text", { x: W - m.r, y: y(r.y) - 4, "text-anchor": "end", "font-size": "10.5", fill: r.color || "#94703b" }, svg); t.textContent = r.label;
    });
    return svg;
  }

  /* Radar chart. opts: { axes:[string], values:[0..100], compare:[0..100] } */
  function radar(container, opts){
    container.innerHTML = "";
    const W = opts.width || 420, H = opts.height || 340, cx = W / 2, cy = H / 2 + 6, R = Math.min(W, H) / 2 - 52;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img" }, container);
    const n = opts.axes.length;
    const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * v / 100, cy + Math.sin(a) * R * v / 100]; };
    [25, 50, 75, 100].forEach(l => {
      el("polygon", { points: opts.axes.map((_, i) => pt(i, l).join(",")).join(" "), fill: "none", stroke: "#ebe5dd" }, svg);
    });
    opts.axes.forEach((a, i) => {
      const [x2, y2] = pt(i, 100);
      el("line", { x1: cx, y1: cy, x2, y2, stroke: "#ebe5dd" }, svg);
      const [lx, ly] = pt(i, 122);
      const t = el("text", { x: lx, y: ly + 4, "text-anchor": Math.abs(lx - cx) < 10 ? "middle" : lx > cx ? "start" : "end", "font-size": "11", fill: "#4a4f5c" }, svg);
      t.textContent = a;
    });
    if (opts.compare){
      el("polygon", { points: opts.compare.map((v, i) => pt(i, v).join(",")).join(" "), fill: "#6e7d99", "fill-opacity": .08, stroke: "#6e7d99", "stroke-dasharray": "4 3", "stroke-width": 1.2 }, svg);
    }
    const poly = el("polygon", { points: opts.values.map((v, i) => pt(i, v).join(",")).join(" "), fill: "#b56b82", "fill-opacity": .18, stroke: "#b56b82", "stroke-width": 2 }, svg);
    opts.values.forEach((v, i) => {
      const [x, y] = pt(i, v);
      const c = el("circle", { cx: x, cy: y, r: 4, fill: "#fff", stroke: "#b56b82", "stroke-width": 2 }, svg);
      c.addEventListener("mousemove", e => showTip(e, `<b>${opts.axes[i]}</b>: ${Math.round(v)} / 100`));
      c.addEventListener("mouseleave", hideTip);
    });
    return svg;
  }

  /* Donut. opts: { items:[{label,value,color}], center } */
  function donut(container, opts){
    container.innerHTML = "";
    const W = opts.width || 260, H = opts.height || 220, cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 10, r = R * .62;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img" }, container);
    const tot = opts.items.reduce((a, d) => a + d.value, 0);
    let a0 = -Math.PI / 2;
    opts.items.forEach(d => {
      const a1 = a0 + d.value / tot * Math.PI * 2;
      const large = a1 - a0 > Math.PI ? 1 : 0;
      const p = [[cx + R * Math.cos(a0), cy + R * Math.sin(a0)], [cx + R * Math.cos(a1), cy + R * Math.sin(a1)], [cx + r * Math.cos(a1), cy + r * Math.sin(a1)], [cx + r * Math.cos(a0), cy + r * Math.sin(a0)]];
      const path = el("path", { d: `M${p[0]}A${R},${R} 0 ${large} 1 ${p[1]}L${p[2]}A${r},${r} 0 ${large} 0 ${p[3]}Z`, fill: d.color, stroke: "#fff", "stroke-width": 2 }, svg);
      path.addEventListener("mousemove", e => showTip(e, `<b>${d.label}</b><br>${d.value} (${Math.round(d.value / tot * 100)}%)`));
      path.addEventListener("mouseleave", hideTip);
      a0 = a1;
    });
    if (opts.center){
      const t = el("text", { x: cx, y: cy - 2, "text-anchor": "middle", "font-size": "17", "font-weight": "600", fill: "#30343f", "font-family": "Source Serif 4, Georgia, serif" }, svg); t.textContent = opts.center[0];
      const t2 = el("text", { x: cx, y: cy + 15, "text-anchor": "middle", "font-size": "10.5", fill: "#7a7f8c" }, svg); t2.textContent = opts.center[1];
    }
    return svg;
  }

  function legend(container, items){
    container.innerHTML = items.map(i => `<span><i style="background:${i.color}"></i>${i.name}</span>`).join("");
  }

  /* SHA-256 (adapted from the public-domain implementation by Geraint Luff) */
  function sha256(str){
    const ascii = unescape(encodeURIComponent(str));
    function rr(v, a){ return (v >>> a) | (v << (32 - a)); }
    const mp = Math.pow, maxWord = mp(2, 32);
    let result = "", words = [], asciiBitLength = ascii.length * 8;
    let hash = sha256.h = sha256.h || [], k = sha256.k = sha256.k || [], primeCounter = k.length;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++){
      if (!isComposite[candidate]){
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mp(candidate, .5) * maxWord) | 0;
        k[primeCounter++] = (mp(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    let s = ascii + "\x80";
    while (s.length % 64 - 56) s += "\x00";
    for (let i = 0; i < s.length; i++){
      const j = s.charCodeAt(i);
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = ((asciiBitLength / maxWord) | 0);
    words[words.length] = (asciiBitLength);
    hash = hash.slice(0, 8);
    for (let j = 0; j < words.length;){
      const w = words.slice(j, j += 16), oldHash = hash;
      hash = hash.slice(0, 8);
      for (let i = 0; i < 64; i++){
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
          (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        const temp2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++){
      for (let j = 3; j + 1; j--){
        const b = (hash[i] >> (j * 8)) & 255;
        result += ((b < 16) ? 0 : "") + b.toString(16);
      }
    }
    return result;
  }

  window.Charts = { line, hbar, vbar, radar, donut, legend, el, showTip, hideTip, sha256 };
})();
