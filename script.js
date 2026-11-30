/* ==========================================================
   BIKRAMADITYA SAMAL — PORTFOLIO INTERACTIONS
   Accessible • Responsive • Lightweight • Analytics-ready
========================================================== */
document.documentElement.classList.add("js-enabled");

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const header = document.getElementById("header");
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  const progress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  const year = document.getElementById("currentYear");
  const navLinks = [...document.querySelectorAll('.nav-menu a[href^="#"]')];
  const revealItems = [...document.querySelectorAll(".reveal")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (year) year.textContent = new Date().getFullYear();

  // Small rotating role label: no dependency and no layout-heavy animation.
  const roleText = document.getElementById("roleText");
  const roles = ["Social Media Manager", "Content Writer", "Digital Communication Professional", "MIS & Reporting Professional"];
  if (roleText && !reducedMotion) {
    let roleIndex = 0;
    window.setInterval(() => {
      roleIndex = (roleIndex + 1) % roles.length;
      roleText.classList.add("role-changing");
      window.setTimeout(() => {
        roleText.textContent = roles[roleIndex];
        roleText.classList.remove("role-changing");
      }, 160);
    }, 2800);
  }

  // Mobile navigation.
  function closeMenu() {
    if (!menuToggle || !navMenu) return;
    navMenu.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
  }
  function toggleMenu() {
    if (!menuToggle || !navMenu) return;
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    navMenu.classList.toggle("active", !isOpen);
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
  }
  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleMenu();
    });
    navLinks.forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("click", (event) => {
      if (navMenu.classList.contains("active") &&
          !navMenu.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("active")) {
        closeMenu();
        menuToggle.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 850) closeMenu();
    }, { passive: true });
  }

  // Reveal-on-scroll with graceful fallback.
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("visible"));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  // Scroll progress, header and active section navigation.
  const sectionTargets = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  let scrollPending = false;

  function updateActiveNavigation(scrollTop) {
    if (!sectionTargets.length) return;
    const offset = (header ? header.offsetHeight : 70) + 125;
    let active = sectionTargets[0];

    sectionTargets.forEach((section) => {
      if (section.getBoundingClientRect().top + scrollTop <= scrollTop + offset) active = section;
    });

    if (scrollTop < 100) active = document.getElementById("home") || active;
    if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 45) {
      active = document.getElementById("contact") || active;
    }

    navLinks.forEach((link) => {
      const selected = active && link.getAttribute("href") === `#${active.id}`;
      link.classList.toggle("active", Boolean(selected));
      if (selected) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function updateScrollState() {
    const top = window.scrollY || document.documentElement.scrollTop;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle("scrolled", top > 24);
    if (progress) progress.style.width = `${max > 0 ? Math.min(100, Math.max(0, top / max * 100)) : 0}%`;
    if (backToTop) backToTop.classList.toggle("visible", top > 420);
    updateActiveNavigation(top);
    scrollPending = false;
  }
  function requestScrollUpdate() {
    if (scrollPending) return;
    scrollPending = true;
    window.requestAnimationFrame(updateScrollState);
  }
  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
  }

  // Image fallback when assets/profile.jpg is missing or fails to load.
  const heroImage = document.querySelector(".hero-image");
  if (heroImage) {
    const showFallback = () => {
      heroImage.hidden = true;
      const fallback = heroImage.parentElement?.querySelector(".image-fallback");
      if (fallback) fallback.style.display = "grid";
    };
    heroImage.addEventListener("error", showFallback);
    if (heroImage.complete && heroImage.naturalWidth === 0) showFallback();
  }

  // GA4 link events. Existing destination URLs are intentionally unchanged.
  function trackEvent(name, link) {
    if (typeof window.gtag !== "function") return;
    window.gtag("event", name, {
      link_url: link.href,
      link_text: (link.innerText || link.textContent || "").trim().slice(0, 100)
    });
  }
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    const href = link.href.toLowerCase();
    if (href.startsWith("mailto:")) trackEvent("contact_email_click", link);
    else if (href.startsWith("tel:")) trackEvent("contact_phone_click", link);
    else if (href.includes("wa.me/")) trackEvent("contact_whatsapp_click", link);
    else if (href.includes("linkedin.com/")) trackEvent("linkedin_click", link);
    else if (href.includes("drive.google.com") && href.includes("1lcwkpqlzq5gqwxngd014utlkvqk6ssf1")) {
      trackEvent("cv_download", link);
    }
  });

  updateScrollState();
});
