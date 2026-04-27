(function () {
  "use strict";

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Scroll reveal */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (revealEls.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* Years count-up → "15+" */
  var metric = document.querySelector(".stat-value[data-count]");
  if (metric && "IntersectionObserver" in window) {
    var target = parseInt(metric.getAttribute("data-count"), 10);
    var done = false;
    var mIo = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting || done) return;
          done = true;
          var start = 0;
          var duration = 1200;
          var t0 = null;
          function tick(ts) {
            if (!t0) t0 = ts;
            var p = Math.min((ts - t0) / duration, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            metric.textContent = String(Math.round(start + (target - start) * eased));
            if (p < 1) {
              requestAnimationFrame(tick);
            } else {
              metric.textContent = String(target) + "+";
            }
          }
          requestAnimationFrame(tick);
          mIo.disconnect();
        });
      },
      { threshold: 0.35 }
    );
    mIo.observe(metric);
  }

  /* Mobile menu */
  var toggle = document.querySelector(".menu-toggle");
  var mobileNav = document.getElementById("mobile-nav");
  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
      mobileNav.hidden = open;
      document.body.style.overflow = open ? "" : "hidden";
    });
    mobileNav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
        document.body.style.overflow = "";
      });
    });
  }

  /* Header: scroll shadow + hide on scroll down */
  var header = document.querySelector(".site-header");
  var lastY = 0;
  if (header) {
    window.addEventListener(
      "scroll",
      function () {
        var y = window.scrollY;
        header.classList.toggle("is-scrolled", y > 24);
        if (y > lastY && y > 160) header.classList.add("is-hidden");
        else header.classList.remove("is-hidden");
        lastY = y;
      },
      { passive: true }
    );
  }

  /* Nav active state (scroll-spy) */
  var navAnchors = document.querySelectorAll('.nav a[href^="#"], .mobile-nav a[href^="#"]');
  var sectionEls = document.querySelectorAll("main section[id]");
  var sectionList = [];
  for (var i = 0; i < sectionEls.length; i++) {
    var sec = sectionEls[i];
    if (sec.id) sectionList.push({ id: sec.id, el: sec });
  }
  sectionList.sort(function (a, b) {
    return a.el.offsetTop - b.el.offsetTop;
  });

  function setActiveNav(id) {
    navAnchors.forEach(function (a) {
      var href = a.getAttribute("href");
      a.classList.toggle("is-active", href === "#" + id);
    });
  }

  function updateNavFromScroll() {
    if (!sectionList.length) return;
    var y = window.scrollY + 110;
    var active = sectionList[0].id;
    for (var j = 0; j < sectionList.length; j++) {
      if (sectionList[j].el.offsetTop <= y) active = sectionList[j].id;
    }
    setActiveNav(active);
  }

  window.addEventListener("scroll", updateNavFromScroll, { passive: true });
  updateNavFromScroll();

  /* Accordion: one open at a time (optional polish) */
  var accItems = document.querySelectorAll(".accordion-item");
  accItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      accItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });
})();
