document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const header = document.getElementById("site-header");
  const themeToggle = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  const progress = document.getElementById("scroll-progress");
  const nav = document.getElementById("nav-links");
  const menuToggle = document.getElementById("menu-toggle");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Theme choice is remembered locally; respect the system preference initially.
  const savedTheme = localStorage.getItem("anant-portfolio-theme");
  const initialTheme = savedTheme || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  root.setAttribute("data-theme", initialTheme);
  themeIcon.textContent = initialTheme === "dark" ? "☼" : "☾";
  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("anant-portfolio-theme", next);
    themeIcon.textContent = next === "dark" ? "☼" : "☾";
  });

  // Mobile navigation.
  menuToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.textContent = open ? "×" : "☰";
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  }));

  // Scroll progress and compact header state.
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    progress.style.width = pct + "%";
    header.classList.toggle("scrolled", window.scrollY > 20);
  };
  window.addEventListener("scroll", updateScroll, {passive:true});
  updateScroll();

  // Reveal cards as they enter the viewport.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, {threshold:0.12});
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // Highlight the currently visible navigation section.
  const sections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        nav.querySelectorAll("a").forEach(link => {
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, {rootMargin:"-30% 0px -60% 0px"});
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Rotating professional focus in the hero.
  const role = document.getElementById("role-rotator");
  const roles = ["Data Science student","AI/ML enthusiast","Python developer","Cloud technology learner"];
  let roleIndex = 0;
  if (role && !reducedMotion) {
    window.setInterval(() => {
      role.classList.add("role-fade");
      window.setTimeout(() => {
        roleIndex = (roleIndex + 1) % roles.length;
        role.textContent = roles[roleIndex];
        role.classList.remove("role-fade");
      }, 220);
    }, 2700);
  }

  // Filter skill cards.
  document.querySelectorAll("[data-skill-filter]").forEach(button => {
    button.addEventListener("click", () => {
      const filter = button.dataset.skillFilter;
      document.querySelectorAll("[data-skill-filter]").forEach(item => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      document.querySelectorAll("[data-skill-category]").forEach(card => {
        card.hidden = !(filter === "all" || card.dataset.skillCategory === filter);
      });
    });
  });

  // Filter project cards by area.
  document.querySelectorAll("[data-project-filter]").forEach(button => {
    button.addEventListener("click", () => {
      const filter = button.dataset.projectFilter;
      document.querySelectorAll("[data-project-filter]").forEach(item => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      document.querySelectorAll("[data-project-category]").forEach(card => {
        card.hidden = !(filter === "all" || card.dataset.projectCategory === filter);
      });
    });
  });

  // Update footer year automatically.
  document.getElementById("current-year").textContent = String(new Date().getFullYear());
});
