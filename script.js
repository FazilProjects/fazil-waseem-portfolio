(function () {
  "use strict";

  var root = document.documentElement;
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  root.classList.add("js-enabled");

  function getScrollBehavior() {
    return prefersReducedMotion.matches ? "auto" : "smooth";
  }

  function initMobileNavigation() {
    var nav = document.querySelector(".site-nav");
    var toggle = document.querySelector(".nav-toggle");
    var menu = document.getElementById("primary-menu");

    if (!nav || !toggle || !menu) {
      return;
    }

    function setMenuState(isOpen) {
      nav.classList.toggle("is-open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    }

    toggle.addEventListener("click", function () {
      setMenuState(!nav.classList.contains("is-open"));
    });

    menu.addEventListener("click", function (event) {
      if (event.target.closest(".nav-menu__link")) {
        setMenuState(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenuState(false);
        toggle.focus();
      }
    });
  }

  function initSmoothAnchors() {
    var internalLinks = document.querySelectorAll('a[href^="#"]');
    var backToTop = document.querySelector(".site-footer__top-link");

    internalLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        var hash = link.getAttribute("href");

        if (!hash || hash === "#") {
          return;
        }

        var target = document.querySelector(hash);

        if (!target) {
          return;
        }

        event.preventDefault();

        if (link === backToTop || hash === "#hero") {
          window.scrollTo({
            top: 0,
            behavior: getScrollBehavior()
          });
          return;
        }

        target.scrollIntoView({
          behavior: getScrollBehavior(),
          block: "start"
        });
      });
    });
  }

  function initActiveNavigation() {
    var navLinks = Array.from(document.querySelectorAll(".nav-menu__link"));
    var sectionPairs = navLinks
      .map(function (link) {
        var id = link.getAttribute("href");
        var section = id ? document.querySelector(id) : null;
        return section ? { link: link, section: section } : null;
      })
      .filter(Boolean);

    if (!sectionPairs.length) {
      return;
    }

    var ticking = false;

    function updateActiveLink() {
      var headerOffset = parseInt(getComputedStyle(root).getPropertyValue("--header-height"), 10) || 76;
      var current = null;
      var marker = window.scrollY + headerOffset + 120;

      sectionPairs.forEach(function (pair) {
        if (pair.section.offsetTop <= marker) {
          current = pair;
        }
      });

      navLinks.forEach(function (link) {
        link.classList.toggle("is-active", Boolean(current && link === current.link));
      });

      ticking = false;
    }

    function requestUpdate() {
      if (!ticking) {
        window.requestAnimationFrame(updateActiveLink);
        ticking = true;
      }
    }

    updateActiveLink();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
  }

  function initRevealAnimations() {
    var revealTargets = Array.from(document.querySelectorAll([
      "main > section:not(.hero)",
      ".section-header",
      ".profile-card",
      ".focus-card",
      ".skill-group",
      ".tool-card",
      ".project-card",
      ".workflow-step",
      ".credential-card",
      ".roadmap-item",
      ".contact-card",
      ".hero-proof__item",
      ".hero-panel"
    ].join(", ")));

    if (!revealTargets.length) {
      return;
    }

    revealTargets.forEach(function (target, index) {
      target.classList.add("reveal");

      var delay = index % 4;

      if (delay > 0) {
        target.classList.add("reveal-delay-" + delay);
      }
    });

    if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
      revealTargets.forEach(function (target) {
        target.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.14,
      rootMargin: "0px 0px -8% 0px"
    });

    revealTargets.forEach(function (target) {
      observer.observe(target);
    });
  }

  function init() {
    initMobileNavigation();
    initSmoothAnchors();
    initActiveNavigation();
    initRevealAnimations();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
