(function() {
  const PRIMARY_SPACE = "Qwen/Qwen3-TTS";
  const FALLBACK_SPACE = "JyuViole/Qwen3-TTS-Demo-CPU";
  const REF_TEXT = "Vivian! She has told me you have been a very good girl.";
  const parts = window.location.pathname.split("/").filter(Boolean);
  const REPO_ROOT = (window.location.hostname.endsWith("github.io") && parts.length > 0) ? "/" + parts[0] + "/" : "/";

  function resolveAppUrl(rawUrl) {
    try {
      const u = new URL(rawUrl, window.location.href);
      if (u.origin === window.location.origin && u.pathname.startsWith("/") && !u.pathname.startsWith(REPO_ROOT)) {
        u.pathname = REPO_ROOT.replace(/\/$/, "") + u.pathname;
      }
      return u;
    } catch (_) { return new URL(window.location.href); }
  }

  // Intercept XMLHttpRequest synchronously BEFORE Polymer loads /info or /_messages
  const origXhrOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url) {
    const args = Array.prototype.slice.call(arguments);
    args[1] = resolveAppUrl(url).toString();
    return origXhrOpen.apply(this, args);
  };

  // Keep countdown ticking if Polymer waits for start()
  setInterval(function() {
    document.querySelectorAll("countdown-timer").forEach(function(el) {
      if (el.start && !el._shimStarted) { el._shimStarted = true; el.start(); }
      if (el.tickTock) { el.tickTock(); }
    });
    document.querySelectorAll("a[href^='/']").forEach(function(a) {
      var h = a.getAttribute("href");
      if (h && h.startsWith("/") && !h.startsWith(REPO_ROOT)) {
        a.setAttribute("href", REPO_ROOT.replace(/\/$/, "") + h);
      }
    });
  }, 500);
  const origFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const urlStr = typeof input === "string" ? input : input.url;
    const u = resolveAppUrl(urlStr);

    // Dynamic /info so countdown always ticks live toward Dec 24, 2026 10:00 UTC
    if (u.pathname.endsWith("/info")) {
      const r = await origFetch(u.toString(), init);
      const data = await r.json();
      const now = Date.now();
      const takeoff = Date.UTC(2026, 11, 24, 10, 0, 0);
      if (now < takeoff && data.destinations && data.destinations.length) {
        const shift = takeoff - data.destinations[0].departure;
        data.now = now;
        data.destinations.forEach(d => { d.arrival += shift; d.departure += shift; });
        if (data.stream) data.stream.forEach(s => { s.timestamp += shift; });
      }
      return new Response(JSON.stringify(data), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    if (u.pathname.endsWith("/api/santa-call")) {
      const name = (u.searchParams.get("name") || "friend").slice(0, 60);
      const who = (u.searchParams.get("who") || "your friend").slice(0, 80);
      const treat = (u.searchParams.get("treat") || "cookies and milk").slice(0, 80);
      const script = "Hello, " + name + "! This is Santa Claus! I just spoke with " + who + ", who told me you have been very good this year! So, don't forget to leave me some " + treat + ", and be sure to go to bed early, so I can bring you a surprise! What... no peeking! All right! Santa has to go pack up the sleigh with presents, and comb my beard. Merry Christmas!";
      return new Response(await buildSantaCallWav(script), { status: 200, headers: { "Content-Type": "audio/wav" } });
    }

    if (u.pathname.endsWith("/api/staticmap")) {
      const c = (u.searchParams.get("center") || "29.3013,-94.7977").split(",");
      let lat = parseFloat(c[0]) || 29.3013, lon = parseFloat(c[1]) || -94.7977;
      if (Math.abs(lat) < 0.01 && Math.abs(lon) < 0.01) { lat = 29.3013; lon = -94.7977; }
      const z = parseInt(u.searchParams.get("zoom") || "14", 10);
      const sz = (u.searchParams.get("size") || "512x512").split("x");
      const sc = parseInt(u.searchParams.get("scale") || "2", 10);
      return new Response(await stitchStaticMap(lat, lon, z, parseInt(sz[0]) * sc, parseInt(sz[1]) * sc), { status: 200, headers: { "Content-Type": "image/jpeg" } });
    }

    if (u.pathname.endsWith("/api/geocode")) {
      const q = (u.searchParams.get("q") || "").trim();
      if (!q) return new Response("[]", { headers: { "Content-Type": "application/json" } });
      const d = await (await origFetch("https://nominatim." + "openstreetmap.org/search?format=json&limit=1&q=" + encodeURIComponent(q))).json();
      return new Response(JSON.stringify(d.length ? [{ lat: parseFloat(d[0].lat), lng: parseFloat(d[0].lon), address: d[0].display_name || q }] : []), { headers: { "Content-Type": "application/json" } });
    }

    if (u.pathname.endsWith("/api/geolocate")) {
      try {
        const d = await (await origFetch("https://ipapi." + "co/json/")).json();
        if (d && d.latitude) return new Response(JSON.stringify({ lat: d.latitude, lng: d.longitude }), { headers: { "Content-Type": "application/json" } });
      } catch (_) {}
      return new Response(JSON.stringify({ lat: 29.3013, lng: -94.7977 }), { headers: { "Content-Type": "application/json" } });
    }
    return origFetch(u.toString(), init);
  };

  document.addEventListener("click", (e) => {
    const a = e.target.closest ? e.target.closest("a") : null;
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (href === "/" || href.includes("google.com")) {
      e.preventDefault(); e.stopPropagation();
      window.top.location.href = REPO_ROOT;
    } else if (href.startsWith("/") && !href.startsWith(REPO_ROOT)) {
      e.preventDefault(); e.stopPropagation();
      window.location.href = REPO_ROOT.replace(/\/$/, "") + href;
    }
  }, true);
})();
