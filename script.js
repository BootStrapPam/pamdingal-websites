const yearEl = document.querySelector("#year");
const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector("#site-menu");
const revealItems = document.querySelectorAll(".reveal");
const root = document.documentElement;
const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#contact-status");

if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

if (menuButton && menu) {
  menuButton.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) {
      menu.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  });
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" },
  );

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 45, 350)}ms`;
    observer.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add("in-view"));
}

let rafId = 0;
let pointerX = 0;
let pointerY = 0;

const updatePointer = () => {
  root.style.setProperty("--pointer-x", pointerX.toFixed(3));
  root.style.setProperty("--pointer-y", pointerY.toFixed(3));
  rafId = 0;
};

window.addEventListener(
  "pointermove",
  (event) => {
    pointerX = event.clientX / window.innerWidth - 0.5;
    pointerY = event.clientY / window.innerHeight - 0.5;
    if (!rafId) {
      rafId = window.requestAnimationFrame(updatePointer);
    }
  },
  { passive: true },
);

if (contactForm && contactStatus) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const data = new FormData(contactForm);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const service = String(data.get("service") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name || !email || !service || !message) {
      contactStatus.className = "form-status error";
      contactStatus.textContent = "Please complete all fields before sending.";
      return;
    }

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      contactStatus.className = "form-status error";
      contactStatus.textContent = "Please enter a valid email address.";
      return;
    }

    contactStatus.className = "form-status";
    contactStatus.textContent = "Sending your message...";

    try {
      const response = await fetch("https://formsubmit.co/ajax/pamdingal@gmail.com", {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        body: new URLSearchParams({
          name,
          email,
          service,
          message,
          _subject: "New inquiry from PamDingal.com",
          _template: "table",
        }),
      });

      if (!response.ok) {
        throw new Error("Submission failed");
      }

      contactForm.reset();
      contactStatus.className = "form-status success";
      contactStatus.textContent = "Message sent. Pam will get back to you soon.";
    } catch (error) {
      contactStatus.className = "form-status error";
      contactStatus.textContent = "Unable to send right now. Please email pamdingal@gmail.com.";
    }
  });
}
