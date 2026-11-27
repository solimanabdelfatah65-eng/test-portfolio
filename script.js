(() => {
  const scrollProgress = document.getElementById("scrollProgress");
  const siteHeader = document.getElementById("siteHeader");
  const backToTop = document.getElementById("backToTop");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const revealElements = Array.from(document.querySelectorAll("[data-reveal]"));
  const skillFills = Array.from(document.querySelectorAll(".skill-fill[data-progress]"));
  const spotlightCards = Array.from(document.querySelectorAll(".spotlight-card, .tilt-card"));
  const tiltCard = document.querySelector(".tilt-card");
  const typingTextEl = document.getElementById("typingText");
  const glows = Array.from(document.querySelectorAll(".bg-glow"));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Scroll-triggered reveal animations
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = el.getAttribute("data-delay");
          if (delay) {
            el.style.setProperty("--reveal-delay", `${delay}ms`);
          }
          el.classList.add("is-visible");
          revealObserver.unobserve(el);
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  // 2. Scroll-triggered skill meter fill animation
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const meterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const fill = entry.target;
          const progress = fill.getAttribute("data-progress") || "0";
          fill.style.width = `${progress}%`;
          meterObserver.unobserve(fill);
        });
      },
      { threshold: 0.35 }
    );

    skillFills.forEach((fill) => meterObserver.observe(fill));
  } else {
    skillFills.forEach((fill) => {
      fill.style.width = `${fill.getAttribute("data-progress") || "0"}%`;
    });
  }

  // 3. Scroll progress bar, sticky header state, active nav link, and subtle parallax
  let isTicking = false;

  const updateOnScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${progress})`;
    }

    if (siteHeader) {
      siteHeader.classList.toggle("scrolled", scrollTop > 24);
    }

    if (backToTop) {
      backToTop.classList.toggle("visible", scrollTop > 320);
    }

    if (!prefersReducedMotion && glows.length > 0) {
      glows.forEach((glow, index) => {
        const factor = (index + 1) * 0.05;
        glow.style.marginTop = `${Math.round(scrollTop * factor)}px`;
      });
    }

    // Highlight active section in navbar
    let currentId = sections[0]?.id || "about";
    const triggerLine = scrollTop + 140;

    sections.forEach((section) => {
      if (triggerLine >= section.offsetTop) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const targetId = link.getAttribute("href")?.replace("#", "");
      link.classList.toggle("active", targetId === currentId);
    });

    isTicking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!isTicking) {
        window.requestAnimationFrame(updateOnScroll);
        isTicking = true;
      }
    },
    { passive: true }
  );

  updateOnScroll();

  // 4. Back to top click
  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  }

  // 5. Mouse spotlight on cards
  spotlightCards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
    });
  });

  // 6. Subtle 3D tilt on desktop profile card
  if (tiltCard && !prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    tiltCard.addEventListener("pointermove", (event) => {
      const rect = tiltCard.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      const rotateY = px * 8;
      const rotateX = -py * 8;
      tiltCard.style.animation = "none";
      tiltCard.style.opacity = "1";
      tiltCard.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
    });

    tiltCard.addEventListener("pointerleave", () => {
      tiltCard.style.transform = "";
    });
  }

  // 7. Typing loop for hero terminal subtitle
  if (typingTextEl && !prefersReducedMotion) {
    const phrases = [
      "Computer Science & Engineering Student",
      "C++ Problem Solver",
      "HTML & CSS Web Developer",
      "New Mansoura University • ILSEMO",
    ];
    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = true;

    const tickTyping = () => {
      const current = phrases[phraseIndex];

      if (isDeleting) {
        charIndex -= 1;
        typingTextEl.textContent = current.slice(0, charIndex);
        if (charIndex <= 0) {
          isDeleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          setTimeout(tickTyping, 420);
          return;
        }
        setTimeout(tickTyping, 34);
      } else {
        charIndex += 1;
        typingTextEl.textContent = current.slice(0, charIndex);
        if (charIndex >= current.length) {
          isDeleting = true;
          setTimeout(tickTyping, 1700);
          return;
        }
        setTimeout(tickTyping, 58);
      }
    };

    setTimeout(tickTyping, 1600);
  }
})();
