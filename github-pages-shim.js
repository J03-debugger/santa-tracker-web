import { Client } from "https://jsdelivr.net";

const PRIMARY_SPACE = "Qwen/Qwen3-TTS";
const FALLBACK_SPACE = "JyuViole/Qwen3-TTS-Demo-CPU";
const REF_TEXT = "Vivian! She has told me you have been a very good girl.";

// Helper: Resolve root-relative paths (/info, /_messages, etc.) inside the GitHub Pages repo folder
const REPO_BASE = new URL("./", window.location.href).pathname;
function resolveAppUrl(rawUrl) {
  try {
    const u = new URL(rawUrl, window.location.href);
    if (u.origin === window.location.origin && u.pathname.startsWith("/") && !u.pathname.startsWith(REPO_BASE)) {
      u.pathname = REPO_BASE.replace(/\/$/, "") + u.pathname;
    }
    return u;
  } catch (_) {
    return new URL(window.location.href);
  }
}

// 1. Intercept XMLHttpRequest (used by Polymer / 2015 Santa Tracker for /info and /_messages)
const origXhrOpen = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function(method, url, ...rest) {
  const resolved = resolveAppUrl(url);
  return origXhrOpen.call(this, method, resolved.toString(), ...rest);
};

// 2. Intercept browser fetch() calls
const origFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const urlStr = typeof input === "string" ? input : input.url;
  const u = resolveAppUrl(urlStr);

  if (u.pathname.endsWith("/api/santa-call")) {
    const name = (u.searchParams.get("name") || "friend").slice(0, 60);
    const who = (u.searchParams.get("who") || "your friend").slice(0, 80);
    const treat = (u.searchParams.get("treat") || "cookies and milk").slice(0, 80);
    const script =
      `Hello, ${name}! This is Santa Claus! ` +
      `I just spoke with ${who}, who told me you have been very good this year! ` +
      `So, don't forget to leave me some ${treat}, and be sure to go to bed early, so I can bring you a surprise! ` +
      `What... no peeking! ` +
      `All right! Santa has to go pack up the sleigh with presents, and comb my beard. Merry Christmas!`;
    const wavBlob = await buildSantaCallWav(script);
    return new Response(wavBlob, { status: 200, headers: { "Content-Type": "audio/wav" } });
  }

  if (u.pathname.endsWith("/api/staticmap")) {
    const center = (u.searchParams.get("center") || "29.3013,-94.7977").split(",");
    let lat = parseFloat(center[0]) || 29.3013;
    let lon = parseFloat(center[1]) || -94.7977;
    if (Math.abs(lat) < 0.01 && Math.abs(lon) < 0.01) { lat = 29.3013; lon = -94.7977; }
    const zoom = parseInt(u.searchParams.get("zoom") || "14", 10);
    const sz = (u.searchParams.get("size") || "512x512").split("x");
    const sc = parseInt(u.searchParams.get("scale") || "2", 10);
    const jpegBlob = await stitchStaticMap(lat, lon, zoom, parseInt(sz[0]) * sc, parseInt(sz[1]) * sc);
    return new Response(jpegBlob, { status: 200, headers: { "Content-Type": "image/jpeg" } });
  }

  if (u.pathname.endsWith("/api/geocode")) {
    const q = (u.searchParams.get("q") || "").trim();
    if (!q) return new Response("[]", { headers: { "Content-Type": "application/json" } });
    const r = await origFetch(`https://openstreetmap.org{encodeURIComponent(q)}`);
    const d = await r.json();
    const resList = d.length ? [{ lat: parseFloat(d[0].lat), lng: parseFloat(d[0].lon), address: d[0].display_name || q }] : [];
    return new Response(JSON.stringify(resList), { headers: { "Content-Type": "application/json" } });
  }

  if (u.pathname.endsWith("/api/geolocate")) {
    try {
      const r = await origFetch("https://ipapi.co");
      const d = await r.json();
      if (d && d.latitude) {
        return new Response(JSON.stringify({ lat: d.latitude, lng: d.longitude }), { headers: { "Content-Type": "application/json" } });
      }
    } catch (_) {}
    return new Response(JSON.stringify({ lat: 29.3013, lng: -94.7977 }), { headers: { "Content-Type": "application/json" } });
  }

  return origFetch(u.toString(), init);
};

// 3. Intercept <img> src for /api/staticmap
const imgSrcDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
Object.defineProperty(HTMLImageElement.prototype, "src", {
  set(val) {
    if (typeof val === "string" && val.includes("/api/staticmap")) {
      fetch(val).then(r => r.blob()).then(b => imgSrcDesc.set.call(this, URL.createObjectURL(b)));
    } else {
      imgSrcDesc.set.call(this, val);
    }
  },
  get() { return imgSrcDesc.get.call(this); }
});

// 4. Intercept clicks to "/" or "https://google.com" so Santa Call redirects back to this repo
document.addEventListener("click", (e) => {
  const a = e.target.closest ? e.target.closest("a") : null;
  if (!a) return;
  const href = a.getAttribute("href") || "";
  if (href === "/" || href.startsWith("https://google.com") || href.startsWith("http://google.com")) {
    e.preventDefault();
    window.top.location.href = new URL("./", window.location.href).toString();
  }
}, true);

async function buildSantaCallWav(script) {
  const refBlob = await (await origFetch("./audio/santa_4s.mp3")).blob();
  const trySpace = async (spaceId) => {
    const client = await Client.connect(spaceId);
    const res = await client.predict(0, {
      ref_audio: refBlob,
      ref_text: REF_TEXT,
      target_text: script,
      language: "English",
      use_xvector_only: false
    });
    const audioUrl = res.data[0].url || res.data[0];
    return await (await origFetch(audioUrl)).arrayBuffer();
  };

  let speechBuf;
  try {
    speechBuf = await trySpace(PRIMARY_SPACE);
  } catch (e) {
    speechBuf = await trySpace(FALLBACK_SPACE);
  }

  const ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
  const masterBuf = await (await origFetch("./audio/google_santa_master.mp3")).arrayBuffer();
  const [masterAudio, speechAudio] = await Promise.all([
    ctx.decodeAudioData(masterBuf),
    ctx.decodeAudioData(speechBuf)
  ]);

  const sr = 24000;
  const mData = masterAudio.getChannelData(0);
  const intro = mData.slice(Math.floor(0.31 * sr), Math.floor(1.95 * sr));
  const gap = new Float32Array(Math.floor(0.35 * sr));
  const speech = speechAudio.getChannelData(0);

  const combined = new Float32Array(intro.length + gap.length + speech.length);
  combined.set(intro, 0);
  combined.set(gap, intro.length);
  combined.set(speech, intro.length + gap.length);
  return encodeWav(combined, sr);
}

function encodeWav(samples, sampleRate) {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buf);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, samples.length * 2, true);
  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
  return new Blob([buf], { type: "audio/wav" });
}

async function stitchStaticMap(lat, lon, zoom, outW, outH) {
  const z = Math.max(1, Math.min(18, zoom + 1));
  const n = Math.pow(2, z);
  const rad = Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI / 180;
  const cx = (lon + 180) / 360 * n;
  const cy = (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2 * n;
  const tx0 = Math.floor(cx), ty0 = Math.floor(cy);
  const px = Math.max(0, Math.min(5 * 256 - outW, Math.floor((cx - tx0) * 256) + 512 - Math.floor(outW / 2)));
  const py = Math.max(0, Math.min(5 * 256 - outH, Math.floor((cy - ty0) * 256) + 512 - Math.floor(outH / 2)));

  const grid = document.createElement("canvas");
  grid.width = 1280; grid.height = 1280;
  const gCtx = grid.getContext("2d");
  gCtx.fillStyle = "#1b3b2b";
  gCtx.fillRect(0, 0, 1280, 1280);

  const jobs = [];
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const tx = ((tx0 + dx) % n + n) % n;
      const ty = Math.max(0, Math.min(n - 1, ty0 + dy));
      const img = new Image();
      img.crossOrigin = "anonymous";
      const p = new Promise(res => {
        img.onload = () => { gCtx.drawImage(img, (dx + 2) * 256, (dy + 2) * 256); res(); };
        img.onerror = () => res();
      });
      img.src = `https://arcgisonline.com{z}/${ty}/${tx}`;
      jobs.push(p);
    }
  }
  await Promise.all(jobs);

  const out = document.createElement("canvas");
  out.width = outW; out.height = outH;
  out.getContext("2d").drawImage(grid, px, py, outW, outH, 0, 0, outW, outH);
  return new Promise(res => out.toBlob(res, "image/jpeg", 0.9));
}
