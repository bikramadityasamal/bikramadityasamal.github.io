/* =========================================
   PORTFOLIO - MAIN JAVASCRIPT
   Responsive navigation, scroll effects,
   reveal animations and analytics tracking
========================================= */

document.documentElement.classList.add("js-enabled");

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  // -----------------------------------------
  // ELEMENTS
  // -----------------------------------------

  const header = document.getElementById("header");
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  const scrollProgress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  const currentYear = document.getElementById("currentYear");

  const navLinks = document.querySelectorAll(
    '.nav-menu a[href^="#"]'
  );

  const sections = document.querySelectorAll(
    "main section[id]"
  );

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;


  // -----------------------------------------
  // CURRENT YEAR
  // -----------------------------------------

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }


  // -----------------------------------------
  // MOBILE NAVIGATION
  // -----------------------------------------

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

  function toggleMenu() {
    if (!menuToggle || !navMenu) return;

    const isOpen = navMenu.classList.toggle("active");

    menuToggle.setAttribute(
      "aria-expanded",
      String(isOpen)
    );

    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );

    const icon = menuToggle.querySelector("i");

    if (icon) {
      icon.classList.toggle("fa-bars", !isOpen);
      icon.classList.toggle("fa-xmark", isOpen);
    }
  }

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", toggleMenu);

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      const clickedInsideMenu = navMenu.contains(event.target);
      const clickedToggle = menuToggle.contains(event.target);

      if (!clickedInsideMenu && !clickedToggle) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 850) {
        closeMenu();
      }
    });
  }


  // -----------------------------------------
  // REVEAL ANIMATIONS
  // -----------------------------------------

  const revealElements = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => {
      element.classList.add("visible");
    });
  } else {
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
  }


  // -----------------------------------------
  // SCROLL PROGRESS, HEADER & ACTIVE NAV
  // -----------------------------------------

  let scrollTicking = false;

  function updateScrollElements() {
    const scrollTop =
      window.scrollY || document.documentElement.scrollTop;

    const documentHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    const progress =
      documentHeight > 0
        ? Math.min(100, Math.max(0, (scrollTop / documentHeight) * 100))
        : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${progress}%`;
    }

    if (header) {
      header.classList.toggle("scrolled", scrollTop > 30);
    }

    if (backToTop) {
      backToTop.classList.toggle("visible", scrollTop > 450);
    }

    // Highlight the current navigation section.
    let activeSection = "";

    const headerOffset = header
      ? header.offsetHeight + 120
      : 140;

    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= headerOffset) {
        activeSection = section.id;
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute("href");

      if (target === `#${activeSection}` && activeSection) {
        link.classList.add("active");
        link.setAttribute("aria-current", "location");
      } else {
        link.classList.remove("active");
        link.removeAttribute("aria-current");
      }
    });

    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollElements);
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  window.addEventListener("resize", updateScrollElements);

  updateScrollElements();


  // -----------------------------------------
  // BACK TO TOP
  // -----------------------------------------

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    });
  }


  // -----------------------------------------
  // HERO IMAGE FALLBACK
  // -----------------------------------------

  const heroImage = document.querySelector(".hero-image");

  if (heroImage) {
    heroImage.addEventListener("error", () => {
      heroImage.style.display = "none";

      const fallback = heroImage.nextElementSibling;

      if (fallback) {
        fallback.style.display = "flex";
      }
    });
  }


  // -----------------------------------------
  // GOOGLE ANALYTICS 4 - LINK TRACKING
  // -----------------------------------------

  function trackLink(eventName, link) {
    if (typeof window.gtag !== "function") return;

    window.gtag("event", eventName, {
      link_url: link.href,
      link_text: (link.innerText || link.getAttribute("aria-label") || "")
        .trim()
        .slice(0, 100)
    });
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");

    if (!link) return;

    const href = link.href.toLowerCase();

    if (href.startsWith("mailto:")) {
      trackLink("contact_email_click", link);
    } else if (href.startsWith("tel:")) {
      trackLink("contact_phone_click", link);
    } else if (href.includes("wa.me")) {
      trackLink("contact_whatsapp_click", link);
    } else if (href.includes("linkedin.com")) {
      trackLink("linkedin_click", link);
    } else if (
      href.includes("drive.google.com") &&
      href.includes("1lcwkpqdzlq5gqwxngd014utlkvqk6ssf1")
    ) {
      trackLink("cv_download", link);
    }
  });


  // -----------------------------------------
  // INITIALIZE
  // -----------------------------------------

  closeMenu();

  console.log("Portfolio website initialized successfully.");
});