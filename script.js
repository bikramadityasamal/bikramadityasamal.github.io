/* ==========================================================
   BIKRAMADITYA SAMAL — PORTFOLIO INTERACTIONS
   Responsive | Accessible | Lightweight | Analytics-ready
========================================================== */

document.documentElement.classList.add("js-enabled");

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  /* --------------------------------------------------------
     1. ELEMENT REFERENCES
  -------------------------------------------------------- */

  const header = document.getElementById("header");
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  const scrollProgress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  const currentYear = document.getElementById("currentYear");

  const navLinks = document.querySelectorAll(
    '.nav-menu a[href^="#"]'
  );

  const revealElements = document.querySelectorAll(".reveal");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* --------------------------------------------------------
     2. CURRENT YEAR
  -------------------------------------------------------- */

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }

  /* --------------------------------------------------------
     3. MOBILE NAVIGATION
  -------------------------------------------------------- */

  function closeMenu() {
    if (!menuToggle || !navMenu) return;

    navMenu.classList.remove("active");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");

    const icon = menuToggle.querySelector("i");

    if (icon) {
      icon.classList.remove("fa-xmark");
      icon.classList.add("fa-bars");
    }
  }

  function openMenu() {
    if (!menuToggle || !navMenu) return;

    navMenu.classList.add("active");

    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close navigation menu");

    const icon = menuToggle.querySelector("i");

    if (icon) {
      icon.classList.remove("fa-bars");
      icon.classList.add("fa-xmark");
    }
  }

  function toggleMenu() {
    if (!navMenu) return;

    if (navMenu.classList.contains("active")) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleMenu();
    });

    // Close after selecting a navigation link.
    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    // Close when clicking outside the menu.
    document.addEventListener("click", (event) => {
      if (
        navMenu.classList.contains("active") &&
        !navMenu.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });

    // Close with Escape.
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
        menuToggle.focus();
      }
    });

    // Close mobile popup when returning to desktop width.
    window.addEventListener("resize", () => {
      if (window.innerWidth > 850) {
        closeMenu();
      }
    });
  }

  /* --------------------------------------------------------
     4. REVEAL ANIMATIONS
  -------------------------------------------------------- */

  if (reducedMotion) {
    revealElements.forEach((element) => {
      element.classList.add("visible");
    });
  } else if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  } else {
    // Fallback for older browsers.
    revealElements.forEach((element) => {
      element.classList.add("visible");
    });
  }

  /* --------------------------------------------------------
     5. SCROLL EFFECTS
  -------------------------------------------------------- */

  let scrollScheduled = false;

  function updateScrollEffects() {
    const scrollTop =
      window.scrollY || document.documentElement.scrollTop;

    const documentHeight =
      document.documentElement.scrollHeight -
      window.innerHeight;

    // Header background.
    if (header) {
      header.classList.toggle("scrolled", scrollTop > 30);
    }

    // Reading progress.
    if (scrollProgress) {
      const progress =
        documentHeight > 0
          ? Math.min(100, Math.max(0, (scrollTop / documentHeight) * 100))
          : 0;

      scrollProgress.style.width = `${progress}%`;
    }

    // Back-to-top visibility.
    if (backToTop) {
      backToTop.classList.toggle("visible", scrollTop > 450);
    }

    // Highlight the current section in navigation.
    updateActiveNavigation(scrollTop);

    scrollScheduled = false;
  }

  function requestScrollUpdate() {
    if (scrollScheduled) return;

    scrollScheduled = true;
    window.requestAnimationFrame(updateScrollEffects);
  }

  window.addEventListener("scroll", requestScrollUpdate, {
    passive: true
  });

  window.addEventListener("resize", requestScrollUpdate, {
    passive: true
  });

  /* --------------------------------------------------------
     6. ACTIVE NAVIGATION
  -------------------------------------------------------- */

  const sections = Array.from(navLinks)
    .map((link) => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return null;

      return document.querySelector(targetId);
    })
    .filter(Boolean);

  function updateActiveNavigation(scrollTop) {
    if (!navLinks.length || !sections.length) return;

    const headerOffset = header
      ? header.offsetHeight + 120
      : 120;

    let activeSection = null;

    sections.forEach((section) => {
      const sectionTop =
        section.getBoundingClientRect().top + scrollTop;

      if (sectionTop <= scrollTop + headerOffset) {
        activeSection = section;
      }
    });

    // At the very top, activate Home.
    if (scrollTop < 100) {
      activeSection = document.getElementById("home");
    }

    // At the bottom, activate Contact.
    const nearBottom =
      window.innerHeight + scrollTop >=
      document.documentElement.scrollHeight - 50;

    if (nearBottom) {
      activeSection = document.getElementById("contact");
    }

    navLinks.forEach((link) => {
      const target = link.getAttribute("href");

      const isActive =
        activeSection &&
        target === `#${activeSection.id}`;

      link.classList.toggle("active", Boolean(isActive));

      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  /* --------------------------------------------------------
     7. BACK TO TOP
  -------------------------------------------------------- */

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? "auto" : "smooth"
      });
    });
  }

  /* --------------------------------------------------------
     8. HERO IMAGE FALLBACK
  -------------------------------------------------------- */

  const heroImage = document.querySelector(".hero-image");

  if (heroImage) {
    heroImage.addEventListener("error", () => {
      heroImage.style.display = "none";

      const fallback = heroImage.parentElement
        ? heroImage.parentElement.querySelector(".image-fallback")
        : null;

      if (fallback) {
        fallback.style.display = "flex";
      }
    });
  }

  /* --------------------------------------------------------
     9. GOOGLE ANALYTICS 4 — CONTACT EVENT TRACKING
  -------------------------------------------------------- */

  function trackEvent(eventName, link) {
    if (typeof window.gtag !== "function") return;

    window.gtag("event", eventName, {
      link_url: link.href,
      link_text: (link.innerText || link.textContent || "")
        .trim()
        .slice(0, 100)
    });
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");

    if (!link) return;

    const href = link.href;
    const lowerHref = href.toLowerCase();

    if (lowerHref.startsWith("mailto:")) {
      trackEvent("contact_email_click", link);
      return;
    }

    if (lowerHref.startsWith("tel:")) {
      trackEvent("contact_phone_click", link);
      return;
    }

    if (lowerHref.includes("wa.me/")) {
      trackEvent("contact_whatsapp_click", link);
      return;
    }

    if (lowerHref.includes("linkedin.com/")) {
      trackEvent("linkedin_click", link);
      return;
    }

    if (
      lowerHref.includes("drive.google.com") &&
      lowerHref.includes("1lcwkpkqlzq5gqwxngd014utlkvqk6ssf1")
    ) {
      trackEvent("cv_download", link);
    }
  });

  /* --------------------------------------------------------
     10. INITIALIZE SCROLL STATE
  -------------------------------------------------------- */

  updateScrollEffects();

});