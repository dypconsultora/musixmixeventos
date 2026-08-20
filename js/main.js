/* ==========================================================================
   MUSICMIX EVENTOS — interacciones y animaciones (GSAP + ScrollTrigger)
   Regla base: sin JS o sin GSAP, todo el contenido queda visible.
   Los estados iniciales se aplican SOLO desde JS.
   ========================================================================== */
(function () {
  'use strict';

  var hasGSAP = typeof window.gsap !== 'undefined';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var animate = hasGSAP && !reduced;

  if (hasGSAP && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ---------------------------------------------------------------- utils */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* Si la pestaña arranca en segundo plano el navegador congela requestAnimationFrame
     y cualquier animación de entrada se queda a mitad de camino. En ese caso las
     salteamos: la página tiene que verse igual. */
  function pageHidden() {
    return document.visibilityState === 'hidden';
  }

  /* Ejecuta fn cuando la página esté realmente a la vista. */
  function whenVisible(fn) {
    if (!pageHidden()) { fn(); return; }
    var run = function () {
      if (pageHidden()) return;
      document.removeEventListener('visibilitychange', run);
      fn();
    };
    document.addEventListener('visibilitychange', run);
  }

  /* ------------------------------------------------------------ preloader */
  function initLoader(onDone) {
    var loader = $('.loader');
    var fired = false;

    function done() {
      if (fired) return;
      fired = true;
      if (loader && loader.parentNode) loader.remove();
      onDone();
    }

    if (!loader) { done(); return; }

    var seen = false;
    try { seen = sessionStorage.getItem('mm-loaded') === '1'; } catch (e) { seen = false; }

    if (seen || !animate || pageHidden()) { done(); return; }

    try { sessionStorage.setItem('mm-loaded', '1'); } catch (e) { /* modo privado */ }

    var tl = gsap.timeline({ onComplete: done });
    tl.from('.loader__logo', { opacity: 0, y: 14, duration: .6, ease: 'power2.out' })
      .to('.loader__fill', { scaleX: 1, duration: .9, ease: 'power2.inOut' }, '-=.25')
      .to('.loader__logo, .loader__bar', { opacity: 0, duration: .3, ease: 'power1.in' }, '+=.05')
      .to(loader, { yPercent: -100, duration: .7, ease: 'power3.inOut' }, '-=.1');

    /* Red de seguridad: pase lo que pase, el preloader no bloquea la página. */
    setTimeout(function () { tl.kill(); done(); }, 3500);
  }

  /* ------------------------------------------------------- telón / salida */

  /* Se aplica apenas arranca el script para que el telón ya esté cerrado
     cuando el preloader se retira (si no, la página parpadea). */
  function primeCurtain() {
    if (!animate || pageHidden()) return;
    var panels = $$('.curtain__panel');
    if (panels.length) gsap.set(panels, { scaleY: 1, transformOrigin: 'top' });
  }

  function initCurtain() {
    var panels = $$('.curtain__panel');
    if (!panels.length || !animate) return;

    /* Entrada: los paneles bajan y descubren la página */
    if (!pageHidden()) {
      gsap.set(panels, { scaleY: 1, transformOrigin: 'top' });
      gsap.to(panels, {
        scaleY: 0,
        duration: .75,
        ease: 'power3.inOut',
        stagger: { each: .06, from: 'start' },
        delay: .05
      });
    }

    /* Red de seguridad: si el rAF se congela, el telón se abre igual. */
    setTimeout(function () { gsap.set(panels, { scaleY: 0 }); }, 3000);

    /* Salida: al navegar a otra página del sitio */
    document.addEventListener('click', function (ev) {
      var link = ev.target.closest ? ev.target.closest('a') : null;
      if (!link) return;
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;

      var href = link.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#') return;
      if (link.target === '_blank' || link.hasAttribute('download')) return;
      if (!/\.html?$/i.test(href.split('#')[0].split('?')[0])) return;
      if (link.href === window.location.href) return;

      ev.preventDefault();

      var target = link.href;
      var went = false;
      var go = function () {
        if (went) return;
        went = true;
        window.location.href = target;
      };

      gsap.set(panels, { transformOrigin: 'bottom' });
      gsap.to(panels, {
        scaleY: 1,
        duration: .55,
        ease: 'power3.inOut',
        stagger: { each: .05, from: 'end' },
        onComplete: go
      });

      /* Si la animación no llega a terminar, navegamos igual. */
      setTimeout(go, 900);
    });

    /* Volver con el botón atrás no debe dejar el telón cerrado */
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) gsap.set(panels, { scaleY: 0 });
    });
  }

  /* -------------------------------------------------------------- header */
  function initHeader() {
    var header = $('.header');
    if (!header) return;
    var last = -1;
    function onScroll() {
      var stuck = window.scrollY > 24;
      if (stuck !== last) { header.classList.toggle('is-stuck', stuck); last = stuck; }
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------------------- menú móvil */
  function initMenu() {
    var burger = $('.burger');
    var menu = $('.menu');
    if (!burger || !menu) return;

    var items = $$('.menu__item', menu);
    var foot = $('.menu__foot', menu);
    var open = false;
    var lastFocus = null;

    function focusables() {
      return $$('a[href], button:not([disabled])', menu);
    }

    function setOpen(next) {
      if (next === open) return;
      open = next;
      burger.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('is-open', open);
      document.body.classList.toggle('is-locked', open);
      menu.setAttribute('aria-hidden', String(!open));

      if (open) {
        lastFocus = document.activeElement;
        if (animate) {
          gsap.fromTo(items.map(function (i) { return i.firstElementChild; }),
            { yPercent: 110, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: .6, ease: 'power3.out', stagger: .06, delay: .1 });
          if (foot) gsap.fromTo(foot, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .5, ease: 'power2.out', delay: .35 });
        }
        var f = focusables();
        if (f.length) setTimeout(function () { f[0].focus(); }, 120);
      } else if (lastFocus) {
        lastFocus.focus();
      }
    }

    burger.addEventListener('click', function () { setOpen(!open); });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (!open) return;
      if (e.key === 'Escape') { setOpen(false); return; }
      if (e.key !== 'Tab') return;
      var f = focusables();
      if (!f.length) return;
      var first = f[0], lastEl = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) setOpen(false); });
  }

  /* ----------------------------------------------------------- hero intro */
  function initHero() {
    var hero = $('.hero');
    if (!hero || !animate) return;

    var lines = $$('.hero__title .line > span', hero);
    var tl = gsap.timeline({ delay: .35 });

    if (lines.length) {
      gsap.set(lines, { yPercent: 115 });
      tl.to(lines, { yPercent: 0, duration: 1.05, ease: 'power4.out', stagger: .09 });
    }
    var bits = $$('.hero__eyebrow, .hero__lede, .hero__actions, .hero__scroll', hero);
    if (bits.length) {
      gsap.set(bits, { opacity: 0, y: 22 });
      tl.to(bits, { opacity: 1, y: 0, duration: .8, ease: 'power2.out', stagger: .1 }, '-=.6');
    }
  }

  /* ------------------------------------------------------------ parallax */
  function initParallax() {
    if (!animate || !window.ScrollTrigger) return;

    gsap.utils.toArray('[data-parallax]').forEach(function (el) {
      var amount = parseFloat(el.getAttribute('data-parallax')) || 12;
      gsap.fromTo(el,
        { yPercent: -amount / 2 },
        {
          yPercent: amount / 2,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('section, header, div') || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        });
    });

    /* Zoom lento del hero mientras se hace scroll */
    var heroImg = $('.hero__media img');
    if (heroImg) {
      gsap.to(heroImg, {
        scale: 1.14,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }
  }

  /* ------------------------------------------------------ reveal general */
  function initReveals() {
    if (!animate || !window.ScrollTrigger) return;

    gsap.utils.toArray('[data-reveal]').forEach(function (el) {
      gsap.set(el, { opacity: 0, y: 34 });
      gsap.to(el, {
        opacity: 1, y: 0, duration: .9, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    gsap.utils.toArray('[data-reveal-group]').forEach(function (group) {
      var kids = Array.prototype.slice.call(group.children);
      if (!kids.length) return;
      gsap.set(kids, { opacity: 0, y: 38 });
      gsap.to(kids, {
        opacity: 1, y: 0, duration: .85, ease: 'power3.out', stagger: .08,
        scrollTrigger: { trigger: group, start: 'top 85%', once: true }
      });
    });

    /* Reglas de marca que se dibujan */
    gsap.utils.toArray('.rule--brand').forEach(function (el) {
      gsap.set(el, { scaleX: 0, transformOrigin: 'left' });
      gsap.to(el, {
        scaleX: 1, duration: .9, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true }
      });
    });
  }

  /* ----------------------------------------------------------- contadores */
  function initCounters() {
    var nodes = $$('[data-count]');
    if (!nodes.length) return;

    var fmt = new Intl.NumberFormat('es-AR');

    nodes.forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count')) || 0;
      var suffix = el.getAttribute('data-suffix') || '';

      if (!animate || !window.ScrollTrigger) {
        el.textContent = fmt.format(target) + suffix;
        return;
      }

      el.textContent = '0' + suffix;
      var state = { v: 0 };
      gsap.to(state, {
        v: target,
        duration: 2,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: function () { el.textContent = fmt.format(Math.round(state.v)) + suffix; }
      });
    });
  }

  /* ----------------------------------------------------------- marquesina */
  function initMarquee() {
    $$('.marquee').forEach(function (mq) {
      var track = $('.marquee__track', mq);
      if (!track) return;

      /* Duplicar el contenido para que el bucle sea continuo */
      var original = track.innerHTML;
      track.innerHTML = original + original;

      if (!animate) return;

      var half = track.scrollWidth / 2;
      var speed = parseFloat(mq.getAttribute('data-speed')) || 55; // px por segundo
      gsap.to(track, {
        x: -half,
        duration: half / speed,
        ease: 'none',
        repeat: -1,
        modifiers: { x: gsap.utils.unitize(function (x) { return parseFloat(x) % half; }) }
      });
    });
  }

  /* ------------------------------------------------------------ lightbox */
  function initLightbox() {
    var box = $('.lightbox');
    var items = $$('.gallery__item');
    if (!box || !items.length) return;

    var imgEl = $('.lightbox__img', box);
    var countEl = $('.lightbox__count', box);
    var btnClose = $('.lightbox__close', box);
    var btnPrev = $('.lightbox__prev', box);
    var btnNext = $('.lightbox__next', box);
    var index = 0;
    var lastFocus = null;

    var sources = items.map(function (it) {
      var img = $('img', it);
      return { src: it.getAttribute('data-full') || img.getAttribute('src'), alt: img.getAttribute('alt') || '' };
    });

    function show(i) {
      index = (i + sources.length) % sources.length;
      imgEl.setAttribute('src', sources[index].src);
      imgEl.setAttribute('alt', sources[index].alt);
      if (countEl) countEl.textContent = (index + 1) + ' / ' + sources.length;
      if (animate) gsap.fromTo(imgEl, { opacity: 0, scale: .97 }, { opacity: 1, scale: 1, duration: .4, ease: 'power2.out' });
    }

    function open(i) {
      lastFocus = document.activeElement;
      box.classList.add('is-open');
      box.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      show(i);
      btnClose.focus();
    }

    function close() {
      box.classList.remove('is-open');
      box.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      if (lastFocus) lastFocus.focus();
    }

    items.forEach(function (it, i) {
      it.addEventListener('click', function () { open(i); });
    });

    btnClose.addEventListener('click', close);
    btnPrev.addEventListener('click', function () { show(index - 1); });
    btnNext.addEventListener('click', function () { show(index + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });

    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(index - 1);
      else if (e.key === 'ArrowRight') show(index + 1);
    });
  }

  /* --------------------------------------------------- formulario → WhatsApp */
  function initForm() {
    var form = $('#form-contacto');
    if (!form) return;

    var phone = form.getAttribute('data-phone') || '5491168011217';

    function fieldOf(input) { return input.closest('.field'); }

    function validate(input) {
      var wrap = fieldOf(input);
      var ok = input.checkValidity();
      if (wrap) wrap.classList.toggle('has-error', !ok);
      return ok;
    }

    $$('input, select, textarea', form).forEach(function (input) {
      input.addEventListener('blur', function () { validate(input); });
      input.addEventListener('input', function () {
        var wrap = fieldOf(input);
        if (wrap && wrap.classList.contains('has-error')) validate(input);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var inputs = $$('input, select, textarea', form);
      var firstBad = null;
      inputs.forEach(function (input) {
        if (!validate(input) && !firstBad) firstBad = input;
      });
      if (firstBad) { firstBad.focus(); return; }

      var data = new FormData(form);
      var lineas = [
        'Hola MUSICMIX EVENTOS! Quiero consultar por un evento.',
        '',
        'Nombre: ' + (data.get('nombre') || ''),
        'Tipo de evento: ' + (data.get('evento') || ''),
        'Fecha estimada: ' + (data.get('fecha') || 'A definir'),
        'Cantidad de invitados: ' + (data.get('invitados') || 'A definir'),
        'Teléfono: ' + (data.get('telefono') || ''),
        '',
        'Mensaje: ' + (data.get('mensaje') || '-')
      ];

      var url = 'https://api.whatsapp.com/send?phone=' + phone +
                '&text=' + encodeURIComponent(lineas.join('\n'));

      var btn = $('button[type="submit"]', form);
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Abriendo WhatsApp…';
        setTimeout(function () {
          btn.disabled = false;
          btn.textContent = 'Enviar consulta por WhatsApp';
        }, 2500);
      }
      window.open(url, '_blank', 'noopener');
    });
  }

  /* ------------------------------------------------- selector noche / día */
  function initTheme() {
    var root = document.documentElement;
    var meta = $('meta[name="theme-color"]');
    var toggles = $$('[data-theme-toggle]');

    function current() {
      return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }

    function apply(theme, persist) {
      if (theme === 'light') root.setAttribute('data-theme', 'light');
      else root.removeAttribute('data-theme');

      if (meta) meta.setAttribute('content', theme === 'light' ? '#F7F4EF' : '#0B0A0C');

      toggles.forEach(function (btn) {
        btn.setAttribute('aria-label', theme === 'light' ? 'Activar modo noche' : 'Activar modo día');
      });

      if (persist) {
        try { localStorage.setItem('mm-theme', theme); } catch (e) { /* modo privado */ }
      }
      /* Cambian alturas de nada, pero sí colores calculados por ScrollTrigger. */
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    }

    apply(current(), false);

    toggles.forEach(function (btn) {
      btn.addEventListener('click', function () {
        apply(current() === 'light' ? 'dark' : 'light', true);
      });
    });

    /* Mientras no haya elección explícita, seguimos al sistema. */
    var mq = window.matchMedia('(prefers-color-scheme: light)');
    var onSystem = function (e) {
      var saved = null;
      try { saved = localStorage.getItem('mm-theme'); } catch (err) { saved = null; }
      if (!saved) apply(e.matches ? 'light' : 'dark', false);
    };
    if (mq.addEventListener) mq.addEventListener('change', onSystem);
    else if (mq.addListener) mq.addListener(onSystem);
  }

  /* ---------------------------------------------------------- año footer */
  function initYear() {
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  /* ----------------------------------------------------------------- boot */
  function boot() {
    primeCurtain();
    initTheme();
    initHeader();
    initMenu();
    initMarquee();
    initCounters();
    initLightbox();
    initForm();
    initYear();

    initLoader(function () {
      initCurtain();
      /* Las animaciones de entrada se arman recién cuando la pestaña está a la
         vista: si no, el navegador congela el rAF y quedarían a medio camino. */
      whenVisible(function () {
        initHero();
        initParallax();
        initReveals();
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
