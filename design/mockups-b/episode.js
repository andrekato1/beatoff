// Ending Credits: shared behavior for the version B mockups.
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Inline the key frame so its lamp and beam can animate and its type can use the page fonts.
  var art = document.querySelector(".frame-art[data-src]");
  var artReady = art
    ? fetch(art.getAttribute("data-src"))
        .then(function (r) { return r.ok ? r.text() : Promise.reject(); })
        .then(function (svg) {
          art.innerHTML = svg;
          var el = art.querySelector("svg");
          if (el) {
            el.setAttribute("width", "100%");
            el.setAttribute("height", "100%");
            // On phones, frame the guitar instead of the amp stack.
            var narrow = window.matchMedia("(max-width: 880px)");
            var frameIt = function () { el.setAttribute("viewBox", narrow.matches ? "230 0 670 1000" : "0 0 900 1000"); };
            frameIt();
            narrow.addEventListener("change", frameIt);
          }
        })
        .catch(function () { /* the <img> fallback stays */ })
    : Promise.resolve();

  artReady.then(function () { document.body.classList.add("opening"); });

  // 2. The lit line: whichever credit block crosses the reading line is lit, the rest rest dim.
  var card = document.querySelector(".title-card");
  var now = document.querySelector(".tc-now");
  var nowTitle = now && now.querySelector(".tc-now-title");
  var nowMeta = now && now.querySelector(".tc-now-meta");
  var nowPlay = now && now.querySelector("[data-play]");
  var blocks = Array.prototype.slice.call(document.querySelectorAll(".block[data-lit]"));
  var strip = document.querySelector(".now-strip");
  var phone = window.matchMedia("(max-width: 880px)");

  function stripFor(block) {
    if (!strip) return;
    if (!block || !phone.matches) { strip.classList.remove("is-on"); return; }
    strip.querySelector(".ns-title").textContent = block.getAttribute("data-tc-title");
    strip.querySelector(".ns-meta").textContent = block.getAttribute("data-tc-meta") || "";
    var btn = strip.querySelector("[data-play]");
    var song = block.getAttribute("data-song");
    btn.hidden = !song;
    if (song) {
      btn.setAttribute("data-song", song);
      btn.setAttribute("data-team", block.getAttribute("data-team") || "");
    }
    strip.classList.add("is-on");
  }

  function light(block) {
    blocks.forEach(function (b) { b.classList.toggle("is-lit", b === block); });
    stripFor(block);
    if (!card || !now) return;
    var title = block && block.getAttribute("data-tc-title");
    if (title) {
      nowTitle.textContent = title;
      nowMeta.textContent = block.getAttribute("data-tc-meta") || "";
      if (nowPlay) {
        var song = block.getAttribute("data-song");
        nowPlay.hidden = !song;
        if (song) {
          nowPlay.setAttribute("data-song", song);
          nowPlay.setAttribute("data-team", block.getAttribute("data-team") || "");
        }
      }
      card.classList.add("is-now");
    } else {
      card.classList.remove("is-now");
    }
  }

  if ("IntersectionObserver" in window && blocks.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) light(e.target); });
    }, { rootMargin: "-46% 0px -50% 0px" });
    blocks.forEach(function (b) { io.observe(b); });

    var first = blocks[0];
    window.addEventListener("scroll", function () {
      if (first.getBoundingClientRect().top > window.innerHeight * 0.5) light(null);
    }, { passive: true });
  }

  // 3. The player: opens over the key frame (stand-in for the YouTube embed).
  var player = document.querySelector(".player");
  var frame = document.querySelector(".frame");
  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest("[data-play]");
    if (btn && player) {
      player.querySelector(".song").textContent = "「" + btn.getAttribute("data-song") + "」";
      player.querySelector(".team").textContent = btn.getAttribute("data-team");
      player.classList.add("is-open");
      if (frame && frame.getBoundingClientRect().bottom < 80) {
        frame.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      }
      player.querySelector(".player-close").focus({ preventScroll: true });
      return;
    }
    if (ev.target.closest(".player-close")) {
      player.classList.remove("is-open");
    }
  });

  // 4. Home countdown (only where present).
  var cd = document.querySelector("[data-countdown]");
  if (cd) {
    var end = Date.parse(cd.getAttribute("data-countdown"));
    var tick = function () {
      var s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
      cd.querySelector(".cd-days").textContent = d + (d === 1 ? " day" : " days");
      cd.querySelector(".cd-rest").textContent = h + " h " + String(m).padStart(2, "0") + " min";
    };
    tick();
    setInterval(tick, 20000);
  }
})();
