/* NOV Asistan — sitenin her sayfasında duran yapay zeka sohbet penceresi.
   Sayfaya eklemek için: <script src="/asistan/widget.js" defer></script>
   Tam sayfa için sayfada <div id="nov-asistan-tam"></div> olması yeterli. */
(() => {
  if (window.__novAsistan) return;
  window.__novAsistan = true;

  const API = window.NOV_ASISTAN_API || localStorage.getItem("nov-asistan-api") || "https://nov-asistan.yamanmedya00.workers.dev";
  const WA = "905331400419";
  const KOK = (document.currentScript && document.currentScript.src.replace(/widget\.js.*$/, "")) || "/asistan/";
  const tamKap = document.getElementById("nov-asistan-tam");
  const TAM = !!tamKap;
  const SK = "nov-asistan-v1";

  const durum = Object.assign({ mesajlar: [], acik: false, selamlandi: false, sesli: false }, oku());
  function oku() { try { return JSON.parse(sessionStorage.getItem(SK)) || {}; } catch { return {}; } }
  function kaydet() { try { sessionStorage.setItem(SK, JSON.stringify({ ...durum, mesajlar: durum.mesajlar.slice(-30) })); } catch {} }
  let sesKapali = localStorage.getItem("nov-asistan-sessiz") === "1";

  const ONERILER = ["Müzik klibi nasıl yaptırırım?", "Paketler ve fiyatlar", "Süreç nasıl işliyor?", "Örnek çalışmalarınızı görebilir miyim?"];

  // ───────────── stil ─────────────
  const CSS = `
  :host { all: initial; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  .kok { font-family: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif; color: #fff; -webkit-font-smoothing: antialiased; }
  button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; }
  a { color: inherit; }

  /* orb */
  .orb { position: relative; width: 44px; height: 44px; border-radius: 50%; flex: none; display: grid; place-items: center; isolation: isolate; }
  .orb::before { content: ""; position: absolute; inset: -2px; border-radius: 50%; z-index: -2;
    background: conic-gradient(from 0deg, #fff, #5b5b66, #fff 35%, #1c1c22 55%, #d9d9e3 75%, #fff);
    animation: don 4s linear infinite; filter: blur(.3px); }
  .orb::after { content: ""; position: absolute; inset: 2px; border-radius: 50%; z-index: -1;
    background: radial-gradient(circle at 35% 30%, #2b2b33, #050507 70%); }
  .orb i { width: 34%; height: 34%; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #fff, #bfc2cc 60%, #7d808c);
    box-shadow: 0 0 14px rgba(255,255,255,.7), 0 0 30px rgba(255,255,255,.25); animation: nefes 3.2s ease-in-out infinite; }
  .orb.dusunuyor::before { animation-duration: 1.1s; }
  .orb.dusunuyor i { animation: nefes .9s ease-in-out infinite; }
  .orb.konusuyor i { animation: konus .38s ease-in-out infinite alternate; }
  .orb.dinliyor::before { background: conic-gradient(from 0deg, #fff, #ff4d5e, #fff 40%, #ff4d5e 70%, #fff); animation-duration: 1.6s; }
  @keyframes don { to { transform: rotate(360deg); } }
  @keyframes nefes { 0%,100% { transform: scale(.85); opacity: .85 } 50% { transform: scale(1.12); opacity: 1 } }
  @keyframes konus { from { transform: scale(.8) } to { transform: scale(1.35) } }

  /* başlatıcı */
  .baslat { position: fixed; right: 22px; bottom: 24px; z-index: 2147483000; display: flex; align-items: center; gap: 10px;
    padding: 6px 18px 6px 6px; border-radius: 999px; background: rgba(8,8,11,.82); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(255,255,255,.16); box-shadow: 0 12px 40px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.04) inset, 0 0 28px rgba(255,255,255,.08);
    transition: transform .25s ease, box-shadow .25s ease, opacity .25s ease; animation: gir .6s cubic-bezier(.2,.9,.3,1.2) both .6s; }
  .baslat:hover { transform: translateY(-3px); box-shadow: 0 16px 48px rgba(0,0,0,.6), 0 0 36px rgba(255,255,255,.16); }
  .baslat .yazi { display: flex; flex-direction: column; line-height: 1.15; text-align: left; }
  .baslat b { font-size: 13px; font-weight: 800; letter-spacing: .3px; }
  .baslat small { font-size: 10.5px; color: #a9abb5; font-weight: 600; letter-spacing: .4px; display: flex; align-items: center; gap: 5px; }
  .baslat small::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: #3ddc84; box-shadow: 0 0 8px #3ddc84; }
  .baslat.gizli { opacity: 0; pointer-events: none; transform: scale(.8); }
  @keyframes gir { from { opacity: 0; transform: translateY(20px) scale(.9) } }
  .balon { position: fixed; right: 22px; z-index: 2147483000; max-width: 250px; padding: 12px 34px 12px 14px; border-radius: 16px 16px 4px 16px;
    background: #fff; color: #0a0a0c; font-size: 13px; font-weight: 600; line-height: 1.4; box-shadow: 0 12px 40px rgba(0,0,0,.45);
    animation: gir .5s ease both; cursor: pointer; }
  .balon button { position: absolute; top: 6px; right: 8px; color: #777; font-size: 16px; line-height: 1; }

  /* panel */
  .panel { position: fixed; right: 22px; bottom: 24px; z-index: 2147483001; width: 400px; height: min(640px, calc(100vh - 48px));
    display: flex; flex-direction: column; overflow: hidden; border-radius: 24px;
    background: linear-gradient(180deg, rgba(18,18,23,.94), rgba(6,6,8,.97)); backdrop-filter: blur(22px); -webkit-backdrop-filter: blur(22px);
    border: 1px solid rgba(255,255,255,.13); box-shadow: 0 30px 80px rgba(0,0,0,.7), 0 0 60px rgba(255,255,255,.06);
    transform-origin: bottom right; transition: transform .3s cubic-bezier(.2,.9,.3,1), opacity .25s ease; }
  .panel.kapali { transform: scale(.6) translateY(40px); opacity: 0; pointer-events: none; }
  .panel::before { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .5;
    background: radial-gradient(500px 220px at 85% -60px, rgba(255,255,255,.14), transparent 70%),
      linear-gradient(rgba(255,255,255,.025) 1px, transparent 1px) 0 0/100% 26px; }
  .kok.tam { height: 100%; }
  .tam .panel { position: relative; inset: auto; width: 100%; height: 100%; border-radius: 28px; transform: none; }

  .ust { position: relative; display: flex; align-items: center; gap: 8px; padding: 16px 14px 14px 16px; border-bottom: 1px solid rgba(255,255,255,.08); }
  .ust .ad { flex: 1; min-width: 0; }
  .ust h2 { font-size: 15px; font-weight: 800; letter-spacing: .4px; display: flex; align-items: center; gap: 7px; white-space: nowrap; }
  .ust h2 span { font-size: 9px; font-weight: 800; letter-spacing: 1.5px; padding: 3px 6px; border-radius: 6px; border: 1px solid rgba(255,255,255,.25); color: #d5d7de; }
  .ust p { font-size: 11.5px; color: #9ea0aa; font-weight: 600; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ib { width: 34px; height: 34px; flex: none; border-radius: 12px; display: grid; place-items: center; color: #c9cbd3; transition: background .2s, color .2s; }
  .ib:hover { background: rgba(255,255,255,.08); color: #fff; }
  .ib svg { width: 19px; height: 19px; }

  .akis { position: relative; flex: 1; overflow-y: auto; padding: 18px 16px 8px; display: flex; flex-direction: column; gap: 12px; scroll-behavior: smooth; overscroll-behavior: contain; }
  .akis::-webkit-scrollbar { width: 5px; } .akis::-webkit-scrollbar-thumb { background: rgba(255,255,255,.15); border-radius: 9px; }
  .m { max-width: 86%; padding: 11px 14px; border-radius: 18px; font-size: 14px; line-height: 1.55; word-wrap: break-word; animation: mg .3s ease both; }
  @keyframes mg { from { opacity: 0; transform: translateY(8px) } }
  .m.k { align-self: flex-end; background: #fff; color: #0b0b0e; border-bottom-right-radius: 6px; font-weight: 500; }
  .m.a { align-self: flex-start; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.09); border-bottom-left-radius: 6px; color: #eceef3; }
  .m.a b { color: #fff; font-weight: 700; }
  .m.a ul { margin: 6px 0 2px 18px; } .m.a li { margin: 3px 0; }
  .m.a a { color: #fff; text-decoration: underline; text-underline-offset: 3px; text-decoration-color: rgba(255,255,255,.4); word-break: break-all; }
  .m.hata { border-color: rgba(255,90,90,.35); }
  .imlec::after { content: ""; display: inline-block; width: 7px; height: 15px; margin-left: 2px; vertical-align: -2px; background: #fff; animation: yan .8s steps(2) infinite; }
  @keyframes yan { 50% { opacity: 0 } }
  .yaziyor { display: flex; align-items: center; gap: 10px; color: #9ea0aa; font-size: 12.5px; font-weight: 600; }
  .noktalar { display: flex; gap: 4px; } .noktalar i { width: 6px; height: 6px; border-radius: 50%; background: #fff; animation: zipla 1.1s infinite ease-in-out; }
  .noktalar i:nth-child(2) { animation-delay: .15s } .noktalar i:nth-child(3) { animation-delay: .3s }
  @keyframes zipla { 0%,80%,100% { opacity: .25; transform: translateY(0) } 40% { opacity: 1; transform: translateY(-4px) } }

  .karsila { text-align: center; padding: 14px 6px 4px; }
  .karsila .orb { width: 74px; height: 74px; margin: 0 auto 14px; }
  .karsila h3 { font-size: 19px; font-weight: 800; letter-spacing: .2px; }
  .karsila p { font-size: 13px; color: #a3a5af; line-height: 1.55; margin-top: 6px; }
  .cipler { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 4px; }
  .cip { padding: 9px 13px; border-radius: 999px; font-size: 12.5px; font-weight: 600; color: #e3e5ec; background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.14); transition: all .2s; }
  .cip:hover { background: #fff; color: #000; border-color: #fff; }

  .wa { align-self: flex-start; display: inline-flex; align-items: center; gap: 10px; padding: 12px 18px; border-radius: 14px; text-decoration: none;
    background: #25d366; color: #04210f; font-weight: 800; font-size: 13.5px; box-shadow: 0 8px 24px rgba(37,211,102,.3); animation: mg .3s ease both; transition: transform .2s; }
  .wa:hover { transform: translateY(-2px); } .wa svg { width: 20px; height: 20px; }

  .alt { position: relative; padding: 10px 12px 12px; border-top: 1px solid rgba(255,255,255,.08); }
  .kutu { display: flex; align-items: flex-end; gap: 6px; padding: 6px 6px 6px 14px; border-radius: 18px; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.12); transition: border-color .2s, box-shadow .2s; }
  .kutu:focus-within { border-color: rgba(255,255,255,.35); box-shadow: 0 0 0 4px rgba(255,255,255,.05); }
  textarea { flex: 1; resize: none; border: 0; outline: 0; background: transparent; color: #fff; font: inherit; font-size: 14.5px; line-height: 1.45; padding: 8px 0; max-height: 120px; min-height: 22px; }
  textarea::placeholder { color: #7f818c; }
  .gonder, .mik { width: 38px; height: 38px; border-radius: 13px; display: grid; place-items: center; flex: none; transition: all .2s; }
  .gonder { background: #fff; color: #000; } .gonder:disabled { opacity: .3; cursor: default; }
  .mik { color: #c9cbd3; } .mik:hover { background: rgba(255,255,255,.08); color: #fff; }
  .mik.acik { background: #ff4d5e; color: #fff; box-shadow: 0 0 0 0 rgba(255,77,94,.6); animation: nabiz 1.4s infinite; }
  @keyframes nabiz { 70% { box-shadow: 0 0 0 10px rgba(255,77,94,0) } 100% { box-shadow: 0 0 0 0 rgba(255,77,94,0) } }
  .gonder svg, .mik svg { width: 19px; height: 19px; }
  .not { font-size: 10.5px; color: #6f717c; text-align: center; margin-top: 8px; font-weight: 500; }

  @media (max-width: 600px) {
    .panel:not(.tamp) { right: 0; bottom: 0; width: 100%; height: 100%; height: 100dvh; border-radius: 0; border: 0; }
    .baslat { right: 14px; padding: 5px; } .baslat .yazi { display: none; }
    .balon { right: 14px; }
    textarea { font-size: 16px; }
  }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
  `;

  const IK = {
    kapat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    genislet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',
    sesAcik: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14"/></svg>',
    sesKapali: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>',
    yeni: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.8L3 8"/><path d="M3 3v5h5"/></svg>',
    gonder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    mik: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0014 0M12 17v5"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8a9.8 9.8 0 01-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1112 21.8zm8.4-18.2A11.8 11.8 0 002 17.9L.3 24l6.3-1.6A11.8 11.8 0 0024 12a11.7 11.7 0 00-3.6-8.4z"/></svg>',
  };

  // ───────────── iskelet ─────────────
  const host = document.createElement("div");
  host.id = "nov-asistan";
  (TAM ? tamKap : document.body).appendChild(host);
  if (TAM) host.style.cssText = "display:block;width:100%;height:100%";
  const kok = host.attachShadow({ mode: "open" });
  kok.innerHTML = `<style>${CSS}</style>
  <div class="kok ${TAM ? "tam" : ""}">
    ${TAM ? "" : `<button class="baslat" aria-label="NOV yapay zeka asistanını aç"><div class="orb"><i></i></div><div class="yazi"><b>NOV Asistan</b><small>Yapay zekaya sorun</small></div></button>`}
    <section class="panel ${TAM ? "tamp" : "kapali"}" role="dialog" aria-label="NOV Asistan">
      <header class="ust">
        <div class="orb" id="orb"><i></i></div>
        <div class="ad"><h2>NOV Asistan <span>AI</span></h2><p id="durum">Çevrimiçi</p></div>
        <button class="ib" id="yeni" title="Yeni sohbet">${IK.yeni}</button>
        <button class="ib" id="ses" title="Sesli yanıt"></button>
        ${TAM ? "" : `<a class="ib" id="genis" href="/asistan/" title="Tam ekran">${IK.genislet}</a><button class="ib" id="kapat" title="Kapat">${IK.kapat}</button>`}
      </header>
      <div class="akis" id="akis" aria-live="polite"></div>
      <footer class="alt">
        <div class="kutu">
          <textarea id="girdi" rows="1" placeholder="Bir şey sorun…" maxlength="1500"></textarea>
          <button class="mik" id="mik" title="Sesle sor">${IK.mik}</button>
          <button class="gonder" id="gonder" title="Gönder" disabled>${IK.gonder}</button>
        </div>
        <p class="not">Yapay zeka hata yapabilir · Kesin bilgi için temsilcimize danışın</p>
      </footer>
    </section>
  </div>`;

  const $ = (s) => kok.querySelector(s);
  const panel = $(".panel"), baslat = $(".baslat"), akis = $("#akis"), girdi = $("#girdi"), gonderBtn = $("#gonder"),
    mikBtn = $("#mik"), sesBtn = $("#ses"), orb = $("#orb"), durumYazi = $("#durum");

  // ───────────── konum: sayfadaki diğer sabit butonlarla çakışmasın ─────────────
  function konumla() {
    if (TAM) return;
    let alt = 24;
    const nav = document.querySelector(".mobile-sticky-nav");
    if (nav && getComputedStyle(nav).position === "fixed" && nav.offsetHeight) alt = Math.max(alt, nav.offsetHeight + 14);
    const btn = document.querySelector(".floating-demo");
    if (btn && btn.getClientRects().length && getComputedStyle(btn).visibility !== "hidden") {
      const r = btn.getBoundingClientRect();
      if (r.height && r.right > innerWidth - 260) alt = Math.max(alt, innerHeight - r.top + 12);
    }
    baslat.style.bottom = alt + "px";
    const balon = kok.querySelector(".balon");
    if (balon) balon.style.bottom = alt + baslat.offsetHeight + 12 + "px";
    if (innerWidth > 600) { panel.style.bottom = Math.min(alt, 24) + "px"; }
    else panel.style.bottom = "";
  }
  addEventListener("resize", konumla);
  setTimeout(konumla, 50); setTimeout(konumla, 1200);

  // ───────────── metin biçimlendirme ─────────────
  const kac = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function bicim(md) {
    const satirlar = kac(md).split("\n");
    let html = "", liste = false;
    for (let s of satirlar) {
      s = s.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])\*(?!\s)(.+?)\*(?=[\s).,!?]|$)/g, "$1<i>$2</i>")
        .replace(/(https?:\/\/[^\s<)]+[^\s<).,!?:;])/g, (u) => `<a href="${u}" ${/novedit\.com\.tr/.test(u) ? "" : 'target="_blank" rel="noopener"'}>${u.replace(/^https?:\/\//, "")}</a>`);
      const m = s.match(/^\s*(?:[-•*]|\d+[.)])\s+(.*)/);
      if (m) { if (!liste) { html += "<ul>"; liste = true; } html += `<li>${m[1]}</li>`; continue; }
      if (liste) { html += "</ul>"; liste = false; }
      html += s.trim() ? s + "<br>" : "<br>";
    }
    if (liste) html += "</ul>";
    return html.replace(/(<br>)+$/, "").replace(/^(<br>)+/, "").replace(/(<br>){3,}/g, "<br><br>");
  }
  const temizle = (t) => t.replace(/\[\[\s*WHATSAPP\s*\]\]/gi, "").trim();

  // ───────────── çizim ─────────────
  function karsilama() {
    const d = document.createElement("div");
    d.className = "karsila";
    d.innerHTML = `<div class="orb"><i></i></div><h3>Merhaba, ben NOV Asistan</h3>
      <p>Müzik klipleri, yapay zeka film ve dublaj, paketler ve çalışma sürecimiz hakkında her şeyi sorabilirsiniz. Yazın ya da mikrofona dokunup konuşun.</p>`;
    const c = document.createElement("div");
    c.className = "cipler";
    ONERILER.forEach((o) => { const b = document.createElement("button"); b.className = "cip"; b.textContent = o; b.onclick = () => gonder(o); c.appendChild(b); });
    akis.append(d, c);
  }
  function balonEkle(rol, metin, hata) {
    const d = document.createElement("div");
    d.className = "m " + (rol === "asistan" ? "a" : "k") + (hata ? " hata" : "");
    if (rol === "asistan") d.innerHTML = bicim(temizle(metin)); else d.textContent = metin;
    akis.appendChild(d);
    return d;
  }
  function waEkle(soru) {
    const a = document.createElement("a");
    a.className = "wa"; a.target = "_blank"; a.rel = "noopener";
    const metin = "Merhaba, NOV Production web sitesindeki asistandan yönlendirildim." + (soru ? `\nSorum: ${soru.slice(0, 300)}` : "");
    a.href = `https://wa.me/${WA}?text=${encodeURIComponent(metin)}`;
    a.innerHTML = `${IK.wa}<span>WhatsApp'tan Temsilciyle Görüş</span>`;
    akis.appendChild(a);
  }
  function hepsiniCiz() {
    akis.innerHTML = "";
    if (!durum.mesajlar.length) karsilama();
    let sonSoru = "";
    for (const m of durum.mesajlar) {
      if (m.rol === "kullanici") sonSoru = m.metin;
      balonEkle(m.rol, m.metin, m.hata);
      if (m.wa) waEkle(sonSoru);
    }
    asagi();
  }
  const asagi = () => requestAnimationFrame(() => { akis.scrollTop = akis.scrollHeight; });

  // ───────────── ses ─────────────
  let ses = null;
  function sesIkonu() { sesBtn.innerHTML = sesKapali ? IK.sesKapali : IK.sesAcik; sesBtn.title = sesKapali ? "Sesli yanıt kapalı" : "Sesli yanıt açık"; }
  sesIkonu();
  sesBtn.onclick = () => {
    sesKapali = !sesKapali;
    localStorage.setItem("nov-asistan-sessiz", sesKapali ? "1" : "0");
    if (sesKapali) sustur(); else durum.sesli = true;
    sesIkonu(); kaydet();
  };
  function sustur() {
    okumaNo++;
    if (ses) { ses.pause(); ses = null; }
    try { oynatici.pause(); } catch {}
    if (window.speechSynthesis) speechSynthesis.cancel();
    orb.classList.remove("konusuyor");
  }
  function selamCal() {
    if (sesKapali) return;
    sustur();
    ses = new Audio(KOK + "ses/merhaba.wav");
    ses.onplay = () => orb.classList.add("konusuyor");
    ses.onended = ses.onerror = () => orb.classList.remove("konusuyor");
    ses.play().catch(() => {});
  }
  // Asistan her zaman KADIN sesiyle konuşur (karşılama da Emel'in kadın sesi).
  const ERKEK = /tolga|ahmet|cem\b|emre|kerem|mert|murat|\bmale\b|erkek/i;
  const KADIN_SIRA = [/emel.*(natural|online)/i, /emel/i, /yelda/i, /filiz|seda|zeynep|aylin|ay[sş]e|elif/i, /google/i, /natural|online|neural/i];
  function trSesi() {
    const v = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    const tr = v.filter((x) => /^tr/i.test(x.lang) && !ERKEK.test(x.name));
    for (const r of KADIN_SIRA) { const s = tr.find((x) => r.test(x.name)); if (s) return s; }
    return tr[0] || null; // yalnızca erkek ses varsa null → hiç okunmaz
  }
  // Sesler tarayıcıda geç yüklenir; yüklenmeden okursa varsayılan (çoğu zaman erkek) sesi kullanıyordu.
  function sesleriBekle() {
    return new Promise((tamam) => {
      if (!window.speechSynthesis || speechSynthesis.getVoices().length) return tamam();
      const bitti = () => { speechSynthesis.removeEventListener("voiceschanged", bitti); tamam(); };
      speechSynthesis.addEventListener("voiceschanged", bitti);
      setTimeout(bitti, 2000);
    });
  }
  sesleriBekle();
  // Cevaplar sunucuda hep AYNI kadın sesiyle (Gemini TTS) üretilir; cihazın kendi sesine (çoğu zaman erkek) bırakılmaz.
  // Telefonlarda ses ancak bir dokunuşla açılabilir: ilk dokunuşta oynatıcıyı sessizce başlatıyoruz.
  const SESSIZ = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
  const oynatici = new Audio();
  let okumaNo = 0, sesAcildi = false;
  function sesKilidiAc() {
    if (sesAcildi) return;
    sesAcildi = true;
    try { oynatici.src = SESSIZ; oynatici.play().catch(() => {}); } catch {}
    try { if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } } catch {}
  }
  // "NOV" büyük harfle yazılınca harf harf okunuyor; konuşurken kelime olarak söyletiyoruz.
  const soylenis = (t) => t
    .replace(/\bNOV\s+Production\b/gi, "Nov Prodakşın").replace(/\bNOV\b/gi, "Nov").replace(/\bProduction\b/g, "Prodakşın")
    .replace(/novedit\.com\.tr/gi, "Nov edit nokta com nokta te re");
  // İlk parça kısa (hemen başlasın), sonrakiler ~260 harflik gruplar
  function parcala(duz) {
    const cumleler = (duz.match(/[^.!?]+[.!?]*/g) || [duz]).map((p) => p.trim()).filter(Boolean);
    const out = [];
    for (const c of cumleler) {
      const son = out[out.length - 1];
      if (out.length > 1 && son.length + c.length < 260) out[out.length - 1] = son + " " + c;
      else if (out.length === 1 && son.length < 40) out[0] = son + " " + c;
      else out.push(c);
    }
    return out;
  }
  function bulutSesi(parca) {
    return fetch(API.replace(/\/$/, "") + "/ses", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ metin: parca }),
    }).then((r) => (r.ok ? r.blob() : Promise.reject(r.status)));
  }
  function cal(blob, no) {
    return new Promise((bitti) => {
      if (no !== okumaNo) return bitti(false);
      const url = URL.createObjectURL(blob);
      const son = (ok) => { URL.revokeObjectURL(url); oynatici.onended = oynatici.onerror = null; bitti(ok); };
      oynatici.onended = () => son(true);
      oynatici.onerror = () => son(false);
      oynatici.src = url;
      oynatici.play().then(() => orb.classList.add("konusuyor")).catch(() => son(false));
    });
  }
  // Sunucu sesi alınamazsa: tarayıcının yalnızca KADIN Türkçe sesi; kadın ses yoksa erkek sesle okumak yerine susar.
  async function tarayiciylaOku(parcalar, no) {
    if (!window.speechSynthesis) return;
    await sesleriBekle();
    const v = trSesi();
    if (!v || no !== okumaNo) return;
    speechSynthesis.cancel();
    parcalar.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.lang = "tr-TR"; u.rate = 1.08; u.voice = v;
      if (i === 0) u.onstart = () => orb.classList.add("konusuyor");
      if (i === parcalar.length - 1) u.onend = u.onerror = () => orb.classList.remove("konusuyor");
      speechSynthesis.speak(u);
    });
  }
  async function oku_(metin) {
    if (sesKapali) return;
    const duz = soylenis(temizle(metin)).replace(/https?:\/\/\S+/g, "").replace(/[*#_`]/g, "").replace(/^\s*[-•]\s*/gm, "").replace(/\n+/g, ". ").replace(/\.\s*\./g, ".");
    if (!duz.trim()) return;
    sustur();
    const no = okumaNo;
    const parcalar = parcala(duz);
    // Hepsini aynı anda istiyoruz; sırayla çalıyoruz (ilk parça çalarken diğerleri hazırlanır)
    const istekler = parcalar.map((p) => bulutSesi(p).catch(() => null));
    for (let i = 0; i < parcalar.length; i++) {
      const blob = await istekler[i];
      if (no !== okumaNo) return;
      if (!blob) { orb.classList.remove("konusuyor"); return tarayiciylaOku(parcalar.slice(i), no); }
      if (!(await cal(blob, no)) && no === okumaNo) { orb.classList.remove("konusuyor"); return tarayiciylaOku(parcalar.slice(i + 1), no); }
    }
    if (no === okumaNo) orb.classList.remove("konusuyor");
  }

  kok.addEventListener("pointerdown", sesKilidiAc, true);
  kok.addEventListener("keydown", sesKilidiAc, true);

  // ───────────── mikrofon ─────────────
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let dinleyici = null;
  if (!SR) mikBtn.style.display = "none";
  mikBtn.onclick = () => {
    if (dinleyici) { dinleyici.stop(); return; }
    sustur();
    const r = new SR();
    r.lang = "tr-TR"; r.interimResults = true; r.continuous = false;
    let son = "";
    r.onstart = () => { mikBtn.classList.add("acik"); orb.classList.add("dinliyor"); durumYazi.textContent = "Dinliyorum…"; girdi.placeholder = "Konuşun, dinliyorum…"; };
    r.onresult = (e) => { son = Array.from(e.results).map((x) => x[0].transcript).join(""); girdi.value = son; boyutla(); };
    r.onerror = (e) => { if (e.error === "not-allowed" || e.error === "service-not-allowed") durumYazi.textContent = "Mikrofon izni verilmedi"; };
    r.onend = () => {
      dinleyici = null; mikBtn.classList.remove("acik"); orb.classList.remove("dinliyor"); girdi.placeholder = "Bir şey sorun…";
      if (durumYazi.textContent === "Dinliyorum…") durumYazi.textContent = "Çevrimiçi";
      if (son.trim()) { if (!sesKapali) durum.sesli = true; gonder(son); }
    };
    dinleyici = r;
    try { r.start(); } catch { dinleyici = null; }
  };

  // ───────────── gönderme & yayın ─────────────
  let mesgul = false;
  function boyutla() { girdi.style.height = "auto"; girdi.style.height = Math.min(girdi.scrollHeight, 120) + "px"; gonderBtn.disabled = !girdi.value.trim() || mesgul; }
  girdi.addEventListener("input", boyutla);
  girdi.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); gonder(girdi.value); } });
  gonderBtn.onclick = () => gonder(girdi.value);

  async function gonder(metin) {
    metin = (metin || "").trim();
    if (!metin || mesgul) return;
    mesgul = true;
    sustur();
    if (!durum.mesajlar.length) akis.innerHTML = "";
    girdi.value = ""; boyutla();
    durum.mesajlar.push({ rol: "kullanici", metin });
    balonEkle("kullanici", metin);

    const yz = document.createElement("div");
    yz.className = "m a yaziyor";
    yz.innerHTML = '<div class="noktalar"><i></i><i></i><i></i></div>Düşünüyor';
    akis.appendChild(yz); asagi();
    orb.classList.add("dusunuyor"); durumYazi.textContent = "Yazıyor…";

    let cevap = "", balon = null, hata = false, wa = false;
    try {
      const r = await fetch(API, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mesajlar: durum.mesajlar.filter((m) => !m.hata).slice(-16).map(({ rol, metin }) => ({ rol, metin })) }),
      });
      if (!r.ok || !r.body) {
        const j = await r.json().catch(() => ({}));
        throw Object.assign(new Error("sunucu"), { kod: j.hata });
      }
      const okuyucu = r.body.getReader(), cozucu = new TextDecoder();
      let tampon = "";
      for (;;) {
        const { value, done } = await okuyucu.read();
        if (done) break;
        tampon += cozucu.decode(value, { stream: true });
        const satirlar = tampon.split(/\r?\n/); tampon = satirlar.pop();
        for (const s of satirlar) {
          if (!s.startsWith("data:")) continue;
          try {
            const j = JSON.parse(s.slice(5));
            const parca = (j.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("");
            if (!parca) continue;
            cevap += parca;
            if (!balon) { yz.remove(); balon = balonEkle("asistan", ""); balon.classList.add("imlec"); }
            balon.innerHTML = bicim(cevap.replace(/\[\[[\s\S]*$/, "").trim());
            asagi();
          } catch {}
        }
      }
      if (!cevap.trim()) throw new Error("bos");
    } catch (e) {
      hata = true; wa = true;
      cevap = e.kod === "cok-hizli"
        ? "Çok hızlı mesaj geldi, birkaç saniye sonra tekrar deneyebilirsiniz. Dilerseniz müşteri temsilcimizle WhatsApp'tan hemen görüşebilirsiniz."
        : "Şu an bağlantıda bir sorun yaşıyorum. Sorunuzu müşteri temsilcimize WhatsApp'tan iletebilirsiniz, 09:00–24:00 arası hızlıca dönüş yapıyor.";
    }
    yz.remove();
    if (!balon) balon = balonEkle("asistan", cevap, hata);
    balon.classList.remove("imlec");
    if (/\[\[\s*WHATSAPP\s*\]\]/i.test(cevap)) wa = true;
    balon.innerHTML = bicim(temizle(cevap));
    durum.mesajlar.push({ rol: "asistan", metin: temizle(cevap), wa, hata });
    if (wa) waEkle(metin);
    kaydet(); asagi();
    orb.classList.remove("dusunuyor"); durumYazi.textContent = "Çevrimiçi";
    mesgul = false; boyutla();
    if (!hata) oku_(cevap);
  }

  $("#yeni").onclick = () => { sustur(); durum.mesajlar = []; kaydet(); hepsiniCiz(); girdi.focus(); };

  // ───────────── aç / kapat ─────────────
  let buSayfadaSelam = false;
  function ac(kullanici) {
    panel.classList.remove("kapali");
    baslat && baslat.classList.add("gizli");
    kok.querySelector(".balon")?.remove();
    durum.acik = true;
    if (kullanici && !buSayfadaSelam && !durum.mesajlar.length) { buSayfadaSelam = true; durum.selamlandi = true; selamCal(); }
    kaydet(); asagi();
    if (innerWidth > 600) setTimeout(() => girdi.focus(), 250);
    if (innerWidth <= 600 && !TAM) document.documentElement.style.overflow = "hidden";
  }
  function kapat() {
    panel.classList.add("kapali"); baslat.classList.remove("gizli");
    durum.acik = false; kaydet(); sustur();
    document.documentElement.style.overflow = "";
    if (dinleyici) dinleyici.stop();
  }
  if (!TAM) {
    baslat.onclick = () => ac(true);
    $("#kapat").onclick = kapat;
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.classList.contains("kapali")) kapat(); });
    // tam ekrana geçerken sohbet sessionStorage ile taşınır
    $("#genis").onclick = () => { durum.acik = false; kaydet(); };
    if (durum.acik) ac(false);
    else if (!sessionStorage.getItem("nov-asistan-balon")) {
      setTimeout(() => {
        if (!panel.classList.contains("kapali")) return;
        sessionStorage.setItem("nov-asistan-balon", "1");
        const b = document.createElement("div");
        b.className = "balon";
        b.innerHTML = 'Merhaba! Klipler, paketler ya da süreç hakkında merak ettiğiniz bir şey var mı? <button aria-label="Kapat">×</button>';
        b.onclick = (e) => { b.remove(); if (e.target.tagName !== "BUTTON") ac(true); };
        kok.querySelector(".kok").appendChild(b);
        konumla();
        setTimeout(() => b.remove(), 12000);
      }, 6000);
    }
  } else {
    document.addEventListener("pointerdown", function ilk() {
      document.removeEventListener("pointerdown", ilk);
      if (!durum.selamlandi && !durum.mesajlar.length) { durum.selamlandi = true; kaydet(); selamCal(); }
    });
  }

  hepsiniCiz();
  window.NOVAsistan = { ac: () => ac(true), sor: (s) => { ac(true); gonder(s); } };
})();
