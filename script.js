// Екатерина Кузьминых — 3D Portfolio
// Скрипт отвечает за мобильное меню, reveal-анимации, подсветку активного
// раздела и валидацию формы контактов. Все обработчики защищены проверками,
// чтобы страница не «падала», если какой-то элемент отсутствует.

/* ---------------- Мобильное меню ---------------- */
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

function closeMenu() {
  if (!mainNav || !menuToggle) return;
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Открыть меню");
}

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
  });

  // Закрываем меню после клика по ссылке
  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  // Закрываем по Escape (доступность управления с клавиатуры)
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mainNav.classList.contains("open")) {
      closeMenu();
      menuToggle.focus();
    }
  });

  // Закрываем при клике вне меню и шапки
  document.addEventListener("click", (event) => {
    if (!mainNav.classList.contains("open")) return;
    if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) {
      closeMenu();
    }
  });
}

/* ---------------- Появление блоков при прокрутке ---------------- */
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && revealItems.length) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

/* ---------------- Подсветка активного пункта меню ---------------- */
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".main-nav a[href^='#']");
if ("IntersectionObserver" in window && sections.length) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      }
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  sections.forEach((section) => sectionObserver.observe(section));
}

/* ---------------- Форма контактов ----------------
   Валидация выполняется на клиенте, затем открывается почтовое приложение
   через mailto: с подготовленным письмом. Это НЕ серверная отправка:
   чтобы отправлять письма прямо с сайта (без почтового клиента), нужен
   backend или сервис форм (например, Formspree / Getform). */
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector(".form-status");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (contactForm) {
  const nameField = contactForm.querySelector("#name");
  const emailField = contactForm.querySelector("#email");
  const messageField = contactForm.querySelector("#message");
  const fields = [nameField, emailField, messageField];

  const setInvalid = (field, invalid) => {
    if (!field) return;
    field.classList.toggle("invalid", invalid);
    field.setAttribute("aria-invalid", String(invalid));
  };

  // Снимаем состояние ошибки, как только пользователь исправляет поле
  fields.forEach((field) => {
    if (!field) return;
    field.addEventListener("input", () => {
      if (field.value.trim()) setInvalid(field, false);
    });
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = nameField ? nameField.value.trim() : "";
    const email = emailField ? emailField.value.trim() : "";
    const message = messageField ? messageField.value.trim() : "";

    fields.forEach((field) => setInvalid(field, false));

    if (!name || !email || !message) {
      [nameField, emailField, messageField].forEach((field) => {
        if (field && !field.value.trim()) setInvalid(field, true);
      });
      formStatus.classList.remove("is-success");
      formStatus.textContent = "Пожалуйста, заполните все поля.";
      const firstEmpty = fields.find((field) => field && !field.value.trim());
      if (firstEmpty) firstEmpty.focus();
      return;
    }

    if (!email.includes("@") || !emailPattern.test(email)) {
      setInvalid(emailField, true);
      formStatus.classList.remove("is-success");
      formStatus.textContent = "Пожалуйста, укажите корректный email (например, name@example.com).";
      if (emailField) emailField.focus();
      return;
    }

    formStatus.classList.add("is-success");
    formStatus.textContent = "Открываем почтовое приложение с подготовленным письмом…";
    const subject = encodeURIComponent(`Сообщение с портфолио от ${name}`);
    const body = encodeURIComponent(`Имя: ${name}\nEmail: ${email}\n\nСообщение:\n${message}`);
    window.location.href = `mailto:kuzminih.katya@gmail.com?subject=${subject}&body=${body}`;
  });
}
