// marquee content (duplicated for a seamless loop)
  (function () {
    var items = ["AI / ML", "Data Analysis", "Game Dev", "Python", "React", "Unity", "Hackathons", "Open to internships"];
    var half = items.map(function (t) { return "<span>" + t + " <i>✦</i></span>"; }).join("");
    document.getElementById("marqueeTrack").innerHTML = half + half;
  })();

  // crescendo equalizer bars
  (function () {
    var eq = document.getElementById("eq");
    if (!eq) return;
    var heights = [55, 80, 40, 95, 65, 30, 88, 50, 72, 38, 92, 60, 45, 84, 34, 70, 96, 52, 66, 42, 78, 58];
    heights.forEach(function (h, i) {
      var bar = document.createElement("i");
      bar.style.height = h + "%";
      bar.style.animationDuration = (0.55 + (i % 7) * 0.13) + "s";
      bar.style.animationDelay = (i * 0.06) + "s";
      eq.appendChild(bar);
    });
  })();

  // retro CRT slide: starfield, keyboard, typing screen
  (function () {
    var stage = document.getElementById("crtStage");
    if (!stage) return;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    for (var i = 0; i < 110; i++) {
      var s = document.createElement("span");
      s.className = "star";
      var size = Math.random() < 0.14 ? 4 : (Math.random() < 0.5 ? 3 : 2);
      s.style.width = size + "px";
      s.style.height = size + "px";
      s.style.left = (Math.random() * 100) + "%";
      s.style.top = (Math.random() * 100) + "%";
      s.style.animationDelay = (Math.random() * 2.8) + "s";
      s.style.animationDuration = (1.8 + Math.random() * 2.4) + "s";
      stage.appendChild(s);
    }

    var kb = document.getElementById("crtKeyboard");
    var rows = [
      ["", "", "", "", "", "", "", "", "", "", "", "", "wide yellow"],
      ["wide", "", "", "", "", "", "", "", "", "", "", "", "", ""],
      ["wide", "", "", "", "", "", "", "", "", "", "", "", "wide pink"],
      ["wide blue", "", "", "space", "", "", "wide"]
    ];
    rows.forEach(function (row) {
      var r = document.createElement("div");
      r.className = "kb-row";
      row.forEach(function (cls) {
        var k = document.createElement("span");
        k.className = "kb-key" + (cls ? " " + cls : "");
        r.appendChild(k);
      });
      kb.appendChild(r);
    });

    var typed = document.getElementById("crtTyped");
    var full = typed.textContent;
    if (reduced || !("IntersectionObserver" in window)) return;
    var started = false;
    function type() {
      if (started) return;
      started = true;
      typed.textContent = "";
      var n = 0;
      (function step() {
        n++;
        typed.textContent = full.slice(0, n);
        if (n < full.length) {
          var ch = full.charAt(n - 1);
          setTimeout(step, ch === "—" ? 420 : (ch === " " ? 26 : 44));
        }
      })();
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { type(); io.disconnect(); }
      });
    }, { threshold: 0.35 });
    io.observe(stage);
  })();

  // scroll reveal
  (function () {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { io.observe(el); });
  })();


  /* ================= V11: progress, parallax, 3D tilt, gestures ================= */
  (function () {
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    /* stagger + direction variants for reveals */
    var variants = ["rv-left", "rv-right", "rv-scale", "rv-flip"];
    document.querySelectorAll(".bento .reveal, .proj-grid .reveal, .skill-groups .reveal, .hero-stats .reveal")
      .forEach(function (el, i) {
        el.classList.add(variants[i % variants.length]);
        el.style.animationDelay = ((i % 4) * 0.09) + "s";
      });

    /* scroll progress + sticker parallax + marquee velocity (one rAF loop) */
    var bar = document.getElementById("progress");
    var stickers = Array.prototype.slice.call(document.querySelectorAll(".sticker, .big-star"));
    var title = document.getElementById("heroTitle");
    var lastY = window.scrollY, ticking = false;
    function onScroll() {
      var y = window.scrollY;
      var max = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
      if (!reduced) {
        stickers.forEach(function (s, i) {
          var f = (i % 3 + 1) * 0.045;
          s.style.translate = "0 " + (-y * f % 60) + "px";
        });
        if (title && y < innerHeight) {
          title.style.transform = "perspective(900px) rotateX(" + Math.min(y * 0.012, 7) + "deg) translateY(" + y * 0.12 + "px)";
          title.style.opacity = Math.max(1 - y / (innerHeight * 0.85), 0.15);
        }
        var vel = Math.min(Math.abs(y - lastY), 60);
        document.documentElement.style.setProperty("--mq", Math.max(7, 22 - vel * 0.28) + "s");
      }
      lastY = y; ticking = false;
    }
    addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();

    /* 3D tilt: mouse on desktop, finger-drag on touch (vertical scroll preserved) */
    if (!reduced) document.querySelectorAll("[data-tilt]").forEach(function (el) {
      var max = parseFloat(el.getAttribute("data-tilt")) || 6;
      var base = el.classList.contains("photo-card") ? "rotate(3deg) " : "";
      /* project cards sit in a swipe carousel on phones — pan-y alone would
         block the browser from ever scrolling it horizontally */
      el.style.touchAction = el.classList.contains("proj") ? "pan-x pan-y" : "pan-y";
      el.addEventListener("pointermove", function (e) {
        if (el.classList.contains("proj") && innerWidth <= 760) return; /* swipe wins */
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transition = "transform .12s ease-out";
        el.style.transform = base + "perspective(900px) rotateY(" + (px * max * 2) +
          "deg) rotateX(" + (-py * max * 2) + "deg) scale(1.015)";
      });
      function reset() {
        el.style.transition = "transform .55s cubic-bezier(.2,.9,.3,1.35)";
        el.style.transform = base || "";
      }
      el.addEventListener("pointerleave", reset);
      el.addEventListener("pointerup", reset);
      el.addEventListener("pointercancel", reset);
    });

    /* hero title follows the cursor in 3D (desktop) */
    if (!reduced && fine && title) {
      title.parentElement.addEventListener("pointermove", function (e) {
        if (scrollY > 40) return;
        var px = e.clientX / innerWidth - 0.5, py = e.clientY / innerHeight - 0.5;
        title.style.transform = "perspective(900px) rotateY(" + px * 7 + "deg) rotateX(" + -py * 5 + "deg)";
      });
    }

    /* swipeable projects: dots track the snapped card */
    var grid = document.getElementById("projGrid");
    var dotsBox = document.getElementById("swipeDots");
    if (grid && dotsBox) {
      var cards = Array.prototype.slice.call(grid.children);
      cards.forEach(function (_, i) {
        var d = document.createElement("i");
        if (i === 0) d.className = "on";
        dotsBox.appendChild(d);
      });
      var dots = Array.prototype.slice.call(dotsBox.children), sTick = false;
      grid.addEventListener("scroll", function () {
        if (sTick) return; sTick = true;
        requestAnimationFrame(function () {
          var mid = grid.scrollLeft + grid.clientWidth / 2, best = 0, bd = 1e9;
          cards.forEach(function (c, i) {
            var d = Math.abs((c.offsetLeft - grid.offsetLeft) + c.offsetWidth / 2 - mid);
            if (d < bd) { bd = d; best = i; }
          });
          dots.forEach(function (d, i) { d.className = i === best ? "on" : ""; });
          sTick = false;
        });
      }, { passive: true });
    }

    /* bottom nav active state */
    var links = document.querySelectorAll(".bottom-nav a");
    if (links.length && "IntersectionObserver" in window) {
      var map = {};
      links.forEach(function (a) { map[a.getAttribute("data-nav")] = a; });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting && map[e.target.id]) {
            links.forEach(function (a) { a.classList.remove("on"); });
            map[e.target.id].classList.add("on");
          }
        });
      }, { rootMargin: "-38% 0px -55% 0px" });
      ["top", "about", "work", "wins", "contact"].forEach(function (id) {
        var s = document.getElementById(id); if (s) io.observe(s);
      });
    }

    /* count-up on hero stats when they scroll in */
    var nums = document.querySelectorAll(".stat .num");
    if (!reduced && "IntersectionObserver" in window) {
      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          io2.unobserve(e.target);
          var m = e.target.textContent.match(/^(\D*)(\d+)(\D*)$/);
          if (!m) return;
          var end = +m[2], t0 = performance.now();
          (function step(t) {
            var p = Math.min((t - t0) / 900, 1);
            e.target.textContent = m[1] + Math.round(end * (1 - Math.pow(1 - p, 3))) + m[3];
            if (p < 1) requestAnimationFrame(step);
          })(t0);
        });
      }, { threshold: 0.5 });
      nums.forEach(function (n) { io2.observe(n); });
    }
  })();
