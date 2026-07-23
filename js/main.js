/* Ahmed Emara & Partners Contracting Co. — site behaviour */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Sticky header shadow */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* Mobile nav */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    var setNav = function (open) {
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    };
    toggle.addEventListener("click", function () {
      setNav(!nav.classList.contains("is-open"));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) setNav(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && nav.classList.contains("is-open")) setNav(false);
    }, { passive: true });
  }

  /* Language switch copy in the header bar (visible on mobile) */
  var langLink = document.querySelector(".site-nav .lang-switch");
  var headerInner = document.querySelector(".site-header__inner");
  if (langLink && headerInner && toggle) {
    var barLang = langLink.cloneNode(true);
    barLang.classList.add("lang-switch--bar");
    barLang.classList.remove("lang-switch");
    headerInner.insertBefore(barLang, toggle);
  }

  /* Scroll reveal — IntersectionObserver with a position fallback so content
     can never stay hidden */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (revealEls.length && !reducedMotion) {
    var pending = revealEls.slice();

    var markVisible = function (el) {
      el.classList.add("is-visible");
      var idx = pending.indexOf(el);
      if (idx > -1) pending.splice(idx, 1);
    };

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              markVisible(entry.target);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0, rootMargin: "0px 0px -6% 0px" }
      );
      revealEls.forEach(function (el) { io.observe(el); });
    }

    var sweep = function () {
      if (!pending.length) return;
      var limit = window.innerHeight * 0.96;
      pending.slice().forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < limit && r.bottom > 0) markVisible(el);
      });
    };
    window.addEventListener("scroll", sweep, { passive: true });
    window.addEventListener("resize", sweep, { passive: true });
    setTimeout(sweep, 300);
    setTimeout(sweep, 1200);
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* Stat counters — animate [data-count] values when visible */
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window && !reducedMotion) {
    var cio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var target = parseInt(el.getAttribute("data-count"), 10);
          var start = null;
          var duration = 1400;
          var step = function (ts) {
            if (!start) start = ts;
            var p = Math.min((ts - start) / duration, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * eased).toString();
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          cio.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* Gallery slider — direction-aware (RTL scroll coordinates are inverted) */
  var rtl = document.documentElement.dir === "rtl";
  var dirFactor = rtl ? -1 : 1;
  document.querySelectorAll(".gallery").forEach(function (gallery) {
    var track = gallery.querySelector(".gallery__track");
    if (!track) return;
    var prev = gallery.querySelector("[data-gallery-prev]");
    var next = gallery.querySelector("[data-gallery-next]");
    var slideBy = function (dir) {
      var slide = track.querySelector(".gallery__slide");
      if (!slide) return;
      track.scrollBy({
        left: dir * dirFactor * (slide.getBoundingClientRect().width + 20),
        behavior: reducedMotion ? "auto" : "smooth"
      });
    };
    if (prev) prev.addEventListener("click", function () { slideBy(-1); });
    if (next) next.addEventListener("click", function () { slideBy(1); });
  });

  /* Marquee — duplicate track content once for a seamless loop */
  document.querySelectorAll(".marquee__track").forEach(function (track) {
    if (track.dataset.cloned || reducedMotion) return;
    track.innerHTML += track.innerHTML;
    track.dataset.cloned = "true";
    track.querySelectorAll("img").forEach(function (img, i) {
      if (i >= track.children.length / 2) img.setAttribute("aria-hidden", "true");
    });
  });

  /* Footer year */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear().toString();
  });

  /* ---- Enhancement layer ---- */

  /* Hero load-in orchestration + scroll cue */
  var hero = document.querySelector(".hero");
  if (hero) {
    var seq = hero.querySelectorAll(
      ".hero__kicker, .hero h1, .hero__sub, .hero__actions, .hero__trust, .hero__strip"
    );
    seq.forEach(function (el, i) {
      el.setAttribute("data-stagger", "");
      el.style.setProperty("--stagger", (0.12 + i * 0.14).toFixed(2) + "s");
    });

    var cue = document.createElement("div");
    cue.className = "scroll-cue";
    cue.setAttribute("aria-hidden", "true");
    cue.textContent = "Scroll";
    hero.appendChild(cue);

    /* Gentle parallax on the hero media */
    var media = hero.querySelector(".hero__media");
    if (media && !reducedMotion) {
      window.addEventListener(
        "scroll",
        function () {
          var y = window.scrollY;
          if (y < hero.offsetHeight) {
            media.style.transform = "translateY(" + y * 0.22 + "px)";
          }
        },
        { passive: true }
      );
    }
  }

  /* Lightbox for gallery photos and certificates */
  var zoomables = Array.prototype.slice.call(
    document.querySelectorAll(".gallery__slide img, .cert-card img")
  );
  if (zoomables.length) {
    var lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Image viewer");
    lb.innerHTML =
      '<button class="lightbox__close" aria-label="Close">&#10005;</button>' +
      '<button class="lightbox__prev" aria-label="Previous image">&larr;</button>' +
      '<img alt="">' +
      '<p class="lightbox__caption"></p>' +
      '<button class="lightbox__next" aria-label="Next image">&rarr;</button>';
    document.body.appendChild(lb);

    var lbImg = lb.querySelector("img");
    var lbCap = lb.querySelector(".lightbox__caption");
    var current = 0;

    var show = function (i) {
      current = (i + zoomables.length) % zoomables.length;
      var src = zoomables[current].getAttribute("src");
      lbImg.setAttribute("src", src);
      lbImg.setAttribute("alt", zoomables[current].getAttribute("alt") || "");
      var fig = zoomables[current].closest("figure");
      var cap = fig && fig.querySelector("figcaption");
      lbCap.textContent = cap
        ? cap.textContent
        : zoomables[current].getAttribute("alt") || "";
    };

    var open = function (i) {
      show(i);
      lb.classList.add("is-open");
      document.body.classList.add("no-scroll");
      lb.querySelector(".lightbox__close").focus();
    };

    var close = function () {
      lb.classList.remove("is-open");
      document.body.classList.remove("no-scroll");
    };

    zoomables.forEach(function (img, i) {
      img.addEventListener("click", function () { open(i); });
    });

    lb.querySelector(".lightbox__close").addEventListener("click", close);
    lb.querySelector(".lightbox__prev").addEventListener("click", function () { show(current - 1); });
    lb.querySelector(".lightbox__next").addEventListener("click", function () { show(current + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });
  }

  /* Scroll-progress "TOP" marker */
  var isArabic = (document.documentElement.lang || "").toLowerCase().indexOf("ar") === 0;
  var totop = document.createElement("button");
  totop.className = "totop";
  totop.setAttribute("aria-label", isArabic ? "العودة إلى الأعلى" : "Back to top");
  totop.textContent = isArabic ? "أعلى" : "TOP";
  document.body.appendChild(totop);
  totop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });
  var onProgress = function () {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? (window.scrollY / max) * 100 : 0;
    totop.style.setProperty("--progress", p.toFixed(1));
    totop.classList.toggle("is-shown", window.scrollY > 500);
  };
  window.addEventListener("scroll", onProgress, { passive: true });
  onProgress();

  /* Mobile call button — dials the head office */
  var callFab = document.createElement("a");
  callFab.className = "call-fab";
  callFab.href = "tel:+966138824073";
  callFab.setAttribute("aria-label", isArabic ? "اتصل بنا: ‎+966 13 882 4073" : "Call us: +966 13 882 4073");
  callFab.innerHTML =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24 11.36 11.36 0 0 0 3.57.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.36 11.36 0 0 0 .57 3.57 1 1 0 0 1-.25 1.02Z"/></svg>';
  document.body.appendChild(callFab);

  /* Factual reassurance line under the CTA heading */
  var ctaHead = document.querySelector(".cta-band__inner .reveal, .cta-band__inner div");
  if (ctaHead && ctaHead.querySelector("h2")) {
    var note = document.createElement("p");
    note.className = "cta-note";
    note.textContent = isArabic
      ? "ISO 9001 · 14001 · 45001 — في أنحاء المملكة منذ 2006"
      : "ISO 9001 · 14001 · 45001 — Kingdom-wide since 2006";
    ctaHead.appendChild(note);
  }

  /* Outlined mega-type behind the CTA band */
  document.querySelectorAll(".cta-band").forEach(function (band) {
    var mega = document.createElement("div");
    mega.className = "cta-mega";
    mega.setAttribute("aria-hidden", "true");
    var track = document.createElement("div");
    track.className = "cta-mega__track";
    var text = "Build right · Build early · ";
    track.innerHTML = "<span>" + text + text + "</span><span>" + text + text + "</span>";
    mega.appendChild(track);
    band.insertBefore(mega, band.firstChild);
  });

  /* Gallery counter + auto-advance */
  document.querySelectorAll(".gallery").forEach(function (gallery) {
    var track = gallery.querySelector(".gallery__track");
    var nav = gallery.querySelector(".gallery__nav");
    if (!track || !nav) return;
    var slides = track.querySelectorAll(".gallery__slide");
    if (!slides.length) return;

    var count = document.createElement("span");
    count.className = "gallery__count";
    count.setAttribute("aria-live", "polite");
    nav.appendChild(count);

    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    var index = function () {
      var w = slides[0].getBoundingClientRect().width + 20;
      return Math.min(slides.length - 1, Math.max(0, Math.round(Math.abs(track.scrollLeft) / w)));
    };
    var update = function () {
      count.textContent = pad(index() + 1) + " / " + pad(slides.length);
    };
    track.addEventListener("scroll", update, { passive: true });
    update();

    if (!reducedMotion) {
      var rtlG = document.documentElement.dir === "rtl" ? -1 : 1;
      var timer = setInterval(function () {
        var i = index();
        var w = slides[0].getBoundingClientRect().width + 20;
        var atEnd = Math.abs(track.scrollLeft) + track.clientWidth >= track.scrollWidth - 10;
        track.scrollTo({ left: atEnd ? 0 : rtlG * (i + 1) * w, behavior: "smooth" });
      }, 6000);
      var stop = function () { clearInterval(timer); };
      track.addEventListener("pointerdown", stop, { once: true });
      track.addEventListener("wheel", stop, { once: true });
      nav.addEventListener("click", stop, { once: true });
    }
  });
})();
