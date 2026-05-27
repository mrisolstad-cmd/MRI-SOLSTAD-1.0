document.addEventListener("DOMContentLoaded", function () {
  // Ativar link da navegação ao clicar (já está com classe active)
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      navLinks.forEach((l) => l.classList.remove("active"));
      this.classList.add("active");
    });
  });

  // Animações suaves de scroll
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // Efeito de fade in nos cards
  const cards = document.querySelectorAll(".card");
  const observerOptions = { threshold: 0.1, rootMargin: "0px 0px -50px 0px" };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
      }
    });
  }, observerOptions);

  cards.forEach((card, index) => {
    card.style.opacity = "0";
    card.style.transform = "translateY(30px)";
    card.style.transition = `all 0.6s ease ${index * 0.1}s`;
    observer.observe(card);
  });

  // Efeito de clique nos cards
  cards.forEach((card) => {
    card.addEventListener("click", function (e) {
      if (!e.target.closest("a")) {
        this.style.transform = "scale(0.95)";
        setTimeout(() => {
          this.style.transform = "translateY(-10px)";
        }, 150);
      }
    });
  });

  // Navbar scroll effect
  const navbar = document.querySelector(".navbar");
  window.addEventListener("scroll", () => {
    navbar.style.boxShadow =
      window.scrollY > 100
        ? "0 8px 20px rgba(0,0,0,0.2)"
        : "0 4px 12px rgba(0,0,0,0.15)";
  });

  // Fallback do ícone (já tratado pelo onerror, mas log apenas)
  const logoIcon = document.querySelector(".logo-icon");
  if (logoIcon) {
    logoIcon.addEventListener("error", () =>
      console.warn("Ícone não encontrado: img/Solstad Icon.png"),
    );
    logoIcon.addEventListener("load", () =>
      console.log("✅ Ícone da Solstad carregado"),
    );
  }
});
