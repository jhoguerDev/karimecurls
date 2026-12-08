/* ==========================================================================
   KarimeCurls — Interacciones (JavaScript vanilla)

   Cada funcionalidad vive en su propia función init*, que se llama al final.
   Si un elemento no existe en la página, la función simplemente no hace nada.
   ========================================================================== */

'use strict';

/* ---------- Configuración ---------- */
const CONFIG = {
  whatsappNumber: '14642557087', // formato internacional sin "+" ni espacios (EE. UU. = 1)
  defaultMessage: '¡Hola Karime! 👋 Me gustaría recibir información sobre tus servicios.',
};

/** Construye un enlace de WhatsApp con un mensaje predefinido. */
const buildWhatsAppUrl = (message) =>
  `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ==========================================================================
   Header: sombra al hacer scroll
   ========================================================================== */
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  update();
  window.addEventListener('scroll', update, { passive: true });
}


/* ==========================================================================
   Menú hamburguesa (móvil)
   ========================================================================== */
function initMobileMenu() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('nav');
  if (!toggle || !nav) return;

  const desktopQuery = window.matchMedia('(min-width: 960px)');

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('no-scroll', open);
  };

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  // Cierra al elegir un enlace
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));

  // Cierra con Escape y devuelve el foco al botón
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Si se agranda la ventana a escritorio, reinicia el estado
  desktopQuery.addEventListener('change', (e) => { if (e.matches) setOpen(false); });
}


/* ==========================================================================
   Enlace activo en la navegación según la sección visible
   ========================================================================== */
function initActiveNav() {
  const links = [...document.querySelectorAll('.nav__link')];
  if (!links.length || !('IntersectionObserver' in window)) return;

  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        const active = link.getAttribute('href') === `#${entry.target.id}`;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' }); // "activa" la sección que cruza el centro de la pantalla

  sections.forEach((section) => observer.observe(section));
}


/* ==========================================================================
   Animaciones de aparición al hacer scroll
   ========================================================================== */
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  // Sin soporte o con movimiento reducido: mostrar todo directamente
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  // Pequeño retraso escalonado para elementos hermanos (tarjetas, galería…)
  items.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    const index = siblings.indexOf(el);
    if (siblings.length > 1) el.style.transitionDelay = `${Math.min(index, 5) * 80}ms`;
    observer.observe(el);
  });
}


/* ==========================================================================
   Hero: carrusel de 5 imágenes con fundido y avance automático.
   El tiempo lo marca la animación CSS de la barra del punto activo
   (al terminar pasa a la siguiente), así pausar/reanudar queda sincronizado.
   ========================================================================== */
function initHeroSlider() {
  const slider = document.querySelector('.hero-slider');
  if (!slider) return;

  const slides = [...slider.querySelectorAll('.hero-slider__slide')];
  const dots = [...slider.querySelectorAll('.hero-slider__dot')];
  const prev = slider.querySelector('[data-hero="prev"]');
  const next = slider.querySelector('[data-hero="next"]');
  let current = 0;

  const show = (index) => {
    current = (index + slides.length) % slides.length; // navegación circular
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
      // Carga anticipada de la siguiente imagen para que el fundido no muestre un hueco
      if (i === (current + 1) % slides.length) slide.querySelector('img').loading = 'eager';
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === current);
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  };

  prev?.addEventListener('click', () => show(current - 1));
  next?.addEventListener('click', () => show(current + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => show(i)));

  // Deslizar con el dedo en móviles
  let startX = null;
  slider.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  });

  // Avance automático (desactivado si el usuario prefiere menos movimiento)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  slider.classList.add('is-autoplay');
  dots.forEach((dot) => dot.querySelector('span')
    ?.addEventListener('animationend', () => show(current + 1)));

  // Pausa al pasar el ratón, al navegar sus controles con teclado o con la pestaña oculta
  const setPaused = (paused) => slider.classList.toggle('is-paused', paused);
  const keyboardFocus = () => Boolean(slider.querySelector(':focus-visible'));
  slider.addEventListener('mouseenter', () => setPaused(true));
  slider.addEventListener('mouseleave', () => setPaused(keyboardFocus()));
  slider.addEventListener('focusin', () => { if (keyboardFocus()) setPaused(true); });
  slider.addEventListener('focusout', (e) => { if (!slider.contains(e.relatedTarget)) setPaused(false); });
  document.addEventListener('visibilitychange', () => setPaused(document.hidden));
}


/* ==========================================================================
   Servicios: botones "Reservar este servicio"
   ========================================================================== */
function initServices() {
  // Preselecciona el servicio en el formulario y lleva a la sección de reservas
  const select = document.getElementById('f-service');
  document.querySelectorAll('[data-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!select) return;
      select.value = btn.dataset.service;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      // Mueve el foco al primer campo tras el desplazamiento suave
      setTimeout(() => document.getElementById('f-name')?.focus({ preventScroll: true }), 600);
    });
  });
}


/* ==========================================================================
   Servicios: "Ver qué incluye" abre un modal (<dialog> nativo) con el
   detalle completo, copiado de la tarjeta pulsada
   ========================================================================== */
function initServiceModal() {
  const dialog = document.getElementById('service-modal');
  const toggles = document.querySelectorAll('.service-card__toggle');
  if (!dialog || !toggles.length || typeof dialog.showModal !== 'function') return;

  const $ = (selector) => dialog.querySelector(selector);
  const book = $('.service-modal__book');
  let lastFocused = null;
  let restoreFocus = true;

  const fill = (card) => {
    $('.service-modal__icon').innerHTML = card.querySelector('.service-card__icon').innerHTML;
    $('.service-modal__title').innerHTML = card.querySelector('.service-card__title').innerHTML;
    $('.service-modal__desc').textContent = card.querySelector('.service-card__desc').textContent;
    $('.service-modal__pricing .service-card__price').innerHTML = card.querySelector('.service-card__price').innerHTML;
    const note = card.querySelector('.service-card__note')?.textContent ?? '';
    $('.service-modal__pricing .service-card__note').textContent = note;
    $('.service-modal__pricing .service-card__note').hidden = !note; // no todas las tarjetas tienen nota
    $('.service-modal__steps').replaceChildren(card.querySelector('.steps').cloneNode(true));
    book.dataset.service = card.querySelector('[data-service]').dataset.service;
    dialog.classList.toggle('is-featured', card.classList.contains('service-card--featured'));
  };

  toggles.forEach((toggle) => {
    toggle.addEventListener('click', () => {
      fill(toggle.closest('.service-card'));
      lastFocused = toggle;
      restoreFocus = true;
      dialog.showModal();
      $('.service-modal__card').scrollTop = 0;
      document.body.classList.add('no-scroll');
    });
  });

  const close = () => dialog.close();
  $('.service-modal__close').addEventListener('click', close);
  // Cerrar haciendo clic en el fondo oscuro
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
  // "Reservar este servicio": cierra el modal y deja que el enlace baje a #reservas
  // (la preselección del servicio la hace initServices vía [data-service])
  book.addEventListener('click', () => { restoreFocus = false; close(); });

  dialog.addEventListener('close', () => {
    document.body.classList.remove('no-scroll');
    if (restoreFocus) lastFocused?.focus({ preventScroll: true });
  });
}


/* ==========================================================================
   Galería: lightbox con <dialog> nativo
   ========================================================================== */
function initLightbox() {
  const dialog = document.getElementById('lightbox');
  const items = [...document.querySelectorAll('.gallery__item')];
  if (!dialog || !items.length || typeof dialog.showModal !== 'function') return;

  const img = dialog.querySelector('.lightbox__img');
  const caption = dialog.querySelector('.lightbox__caption');
  let current = 0;
  let lastFocused = null;

  const show = (index) => {
    current = (index + items.length) % items.length; // navegación circular
    const item = items[current];
    const thumb = item.querySelector('img');
    img.dataset.thumb = thumb.currentSrc || thumb.src; // respaldo si falla la imagen grande
    img.src = item.getAttribute('href');
    img.alt = thumb.alt;
    caption.textContent = `${item.dataset.caption || ''} · ${current + 1} / ${items.length}`;
  };

  // Si la imagen grande no existe, usa la miniatura (o su placeholder)
  img.addEventListener('error', () => {
    if (img.dataset.thumb && img.src !== img.dataset.thumb) img.src = img.dataset.thumb;
  });

  items.forEach((item, index) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      lastFocused = item;
      show(index);
      dialog.showModal();
      document.body.classList.add('no-scroll');
    });
  });

  const close = () => dialog.close();
  dialog.querySelector('.lightbox__close').addEventListener('click', close);
  dialog.querySelector('.lightbox__prev').addEventListener('click', () => show(current - 1));
  dialog.querySelector('.lightbox__next').addEventListener('click', () => show(current + 1));

  // Cerrar haciendo clic fuera de la imagen
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.classList.contains('lightbox__figure')) close();
  });

  // Flechas del teclado (Escape lo gestiona <dialog> de forma nativa)
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  dialog.addEventListener('close', () => {
    document.body.classList.remove('no-scroll');
    lastFocused?.focus();
  });
}


/* ==========================================================================
   Testimonios: carrusel con scroll-snap y botones anterior/siguiente
   ========================================================================== */
function initCarousel() {
  const track = document.querySelector('.carousel__track');
  const prev = document.querySelector('[data-carousel="prev"]');
  const next = document.querySelector('[data-carousel="next"]');
  if (!track || !prev || !next) return;

  const step = () => {
    const card = track.querySelector('li');
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return card ? card.getBoundingClientRect().width + gap : track.clientWidth;
  };

  const updateButtons = () => {
    const max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max;
  };

  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  track.addEventListener('scroll', updateButtons, { passive: true });
  window.addEventListener('resize', updateButtons);
  updateButtons();
}


/* ==========================================================================
   Reservas: nombre + servicio → botón de WhatsApp con mensaje predefinido
   ========================================================================== */
function initBookingForm() {
  const form = document.getElementById('booking-form');
  const button = document.getElementById('booking-wa');
  if (!form || !button) return;

  const status = document.getElementById('booking-status');
  const fields = {
    name: form.elements.name,
    service: form.elements.service,
    hair: form.elements.hair,         // opcional, sin validación
    schedule: form.elements.schedule, // opcional, sin validación
  };

  // Reglas de validación: devuelven un mensaje de error o '' si todo está bien
  const rules = {
    name: (v) => (v.trim().length < 2 ? 'Escribe tu nombre (mínimo 2 caracteres).' : ''),
    service: (v) => (!v ? 'Elige el servicio que te interesa.' : ''),
  };

  const validateField = (name) => {
    const input = fields[name];
    const message = rules[name](input.value);
    const wrapper = input.closest('.field');
    const errorEl = document.getElementById(`${input.id}-error`);

    wrapper.classList.toggle('has-error', Boolean(message));
    input.setAttribute('aria-invalid', String(Boolean(message)));
    if (errorEl) errorEl.textContent = message;
    return !message;
  };

  // Mensaje con las etiquetas en negrita (*texto* en WhatsApp); los campos opcionales
  // vacíos se omiten y el recordatorio de la foto va al final, también en negrita
  const buildMessage = () => {
    const hair = fields.hair?.value.trim();
    const schedule = fields.schedule?.value.trim();
    const lines = [
      '¡Hola Karime! 👋',
      '',
      `*Mi nombre es:* ${fields.name.value.trim()}`,
      `*Me interesa reservar el servicio:* ${fields.service.value}`,
    ];
    if (hair) lines.push(`*Sobre mi cabello:* ${hair}`);
    if (schedule) lines.push(`*Mi disponibilidad:* ${schedule}`);
    lines.push('', '📸 *Te envío una foto de mi cabello de espaldas y con buena luz.*');
    return lines.join('\n');
  };

  // El enlace siempre lleva el mensaje actualizado (evita bloqueos de ventanas emergentes)
  const refresh = () => { button.href = buildWhatsAppUrl(buildMessage()); };
  [fields.hair, fields.schedule].forEach((input) => input?.addEventListener('input', refresh));

  Object.keys(rules).forEach((name) => {
    const input = fields[name];
    const onChange = () => {
      refresh();
      if (input.closest('.field').classList.contains('has-error')) validateField(name);
    };
    input.addEventListener('input', onChange);
    input.addEventListener('change', onChange);
    input.addEventListener('blur', () => { if (input.value) validateField(name); });
  });

  button.addEventListener('click', (e) => {
    const results = Object.keys(rules).map((name) => ({ name, ok: validateField(name) }));
    const firstInvalid = results.find((r) => !r.ok);

    if (firstInvalid) {
      e.preventDefault();
      status.textContent = 'Revisa los campos marcados, por favor.';
      fields[firstInvalid.name].focus();
      return;
    }

    refresh();
    status.textContent = '¡Listo! Se abrió WhatsApp con tu mensaje. Adjunta la foto de tu cabello y pulsa "Enviar".';
  });

  // Enter en el campo de nombre también abre WhatsApp
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    button.click();
  });

  refresh();
}


/* ==========================================================================
   Enlaces de WhatsApp (flotante y contacto) con el servicio seleccionado
   ========================================================================== */
function initWhatsAppLinks() {
  const links = document.querySelectorAll('#wa-float, [data-wa-link]');
  const select = document.getElementById('f-service');

  const currentMessage = () => {
    const service = select?.value;
    return service
      ? `¡Hola Karime! 👋 Me interesa el servicio "${service}". ¿Me das más información?`
      : CONFIG.defaultMessage;
  };

  const refresh = () => links.forEach((link) => { link.href = buildWhatsAppUrl(currentMessage()); });

  refresh();
  select?.addEventListener('change', refresh);
}


/* ==========================================================================
   Placeholders de imágenes
   Mientras no existan las fotos reales en /assets, muestra un recuadro
   en color salvia con el nombre del archivo que hay que sustituir.
   ========================================================================== */
function initImagePlaceholders() {
  const makePlaceholder = (img) => {
    const w = img.getAttribute('width') || 800;
    const h = img.getAttribute('height') || 1000;
    const file = (img.getAttribute('src') || '').split('/').pop();
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <rect width="100%" height="100%" fill="#8FA88F"/>
        <circle cx="${w / 2}" cy="${h / 2 - 50}" r="46" fill="#F7F5F0" opacity=".7"/>
        <text x="50%" y="${h / 2 + 40}" text-anchor="middle" font-family="Georgia, serif" font-size="${Math.round(w / 18)}" fill="#2B2B2B">${file}</text>
        <text x="50%" y="${h / 2 + 40 + w / 14}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${Math.round(w / 32)}" fill="#2B2B2B">Sustituir por foto real</text>
      </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  };

  document.querySelectorAll('img[data-placeholder]').forEach((img) => {
    const apply = () => {
      if (img.dataset.fallback) return; // evita bucles
      img.dataset.fallback = 'true';
      img.src = makePlaceholder(img);
    };
    img.addEventListener('error', apply);
    // Por si el error ocurrió antes de que se cargara este script
    // (las imágenes lazy aún no solicitadas se ignoran: avisarán con 'error')
    if (img.loading !== 'lazy' && img.complete && img.naturalWidth === 0) apply();
  });
}


/* ==========================================================================
   Año actual en el footer
   ========================================================================== */
function initYear() {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
}


/* ---------- Arranque ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initImagePlaceholders();
  initHeader();
  initHeroSlider();
  initMobileMenu();
  initActiveNav();
  initReveal();
  initServices();
  initServiceModal();
  initLightbox();
  initCarousel();
  initBookingForm();
  initWhatsAppLinks();
  initYear();
});
