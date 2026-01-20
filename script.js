// script.js — KEEP carousel lightbox modal, RESTORE cart module.
// Cleaned: single lightbox module remains (card-lightbox). pm-overlay NOT present.
// Cart module (shopfish) restored and integrated.
// Other helpers (theme, reveal, header, mobile menu, price badge, vashfix, logo viewer) kept.
// Replace your current script.js with this file and restart Live Server.

(function(){
  'use strict';

  /* =========================
     Fix: Prevent jump-to-top on anchor "#"
     ========================= */
  (function fixGalleryScroll(){
    document.addEventListener('click', function onAnchorHashClick(e){
      const a = e.target.closest && e.target.closest('a[href="#"]');
      if(!a) return;
      if(a.classList.contains('gallery-thumb') || a.matches('.gallery-thumb *') || (a.dataset && a.dataset.large)){
        e.preventDefault();
      }
    }, true);

    function sanitizeGalleryThumbs(){
      const thumbs = document.querySelectorAll('a.gallery-thumb, a[data-large]');
      thumbs.forEach(a => {
        if(a.getAttribute('href') === '#'){
          a.removeAttribute('href');
          a.setAttribute('role', a.getAttribute('role') || 'button');
          a.style.cursor = a.style.cursor || 'zoom-in';
        }
      });
    }

    if(document.readyState === 'loading'){
      document.addEventListener('DOMContentLoaded', sanitizeGalleryThumbs);
    } else {
      sanitizeGalleryThumbs();
    }
  })();

  /* --------------------
     Utilities & Theme
     -------------------- */
  const root = document.documentElement;
  const THEME_KEY = 'portfolio-theme-v1';

  function initTheme(){
    const stored = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = stored ? stored : (prefersDark ? 'dark' : 'light');
    applyTheme(initial, false);
  }

  function applyTheme(name, save = true){
    root.setAttribute('data-theme', name);
    if(save) localStorage.setItem(THEME_KEY, name);
    const btn = document.querySelector('.theme-toggle');
    if(btn){
      const label = btn.querySelector('.theme-label') || btn.querySelector('.label');
      const icon  = btn.querySelector('.theme-icon');
      if(label) label.textContent = (name === 'dark' || name === 'night') ? 'Ночь' : 'День';
      if(icon) icon.style.background = (name === 'dark' || name === 'night') ? '#fff' : '#111';
      btn.setAttribute('aria-pressed', String(name === 'dark' || name === 'night'));
    }
  }

  function wireThemeToggle(){
    const btn = document.querySelector('.theme-toggle');
    if(!btn) return;
    function refreshLabel(){
      const cur = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      btn.setAttribute('aria-pressed', String(cur === 'dark'));
      const label = btn.querySelector('.label') || btn.querySelector('.theme-label');
      if(label) label.textContent = cur === 'dark' ? 'Ночь' : 'День';
    }
    btn.addEventListener('click', () => {
      const cur = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
      refreshLabel();
    });
    refreshLabel();
  }

  /* --------------------
     Reveal on scroll (IntersectionObserver)
     -------------------- */
  function initReveal(){
    const els = document.querySelectorAll('.reveal');
    if(!els.length) return;
    if('IntersectionObserver' in window){
      const obs = new IntersectionObserver((entries, o) => {
        entries.forEach(e => {
          if(e.isIntersecting){
            e.target.classList.add('is-visible');
            o.unobserve(e.target);
          }
        });
      }, { threshold: 0.12 });
      els.forEach(el => obs.observe(el));
    } else {
      els.forEach(el => el.classList.add('is-visible'));
    }
  }

  /* --------------------
     Header height var
     -------------------- */
  function setHeaderHeightVar(){
    const header = document.querySelector('header, .site-header, .topbar');
    if(!header) return;
    const h = header.getBoundingClientRect().height || 76;
    document.documentElement.style.setProperty('--actual-header-h', `${h}px`);
  }

  /* --------------------
     Mobile menu (burger)
     -------------------- */
  (function mobileMenuSetup(){
    const burger = document.getElementById('burgerBtn') || document.querySelector('.burger');
    const menu   = document.getElementById('mobileMenu') || document.querySelector('.mobile-menu');
    if(!burger || !menu) return;

    burger.setAttribute('aria-controls', menu.id || menu.getAttribute('id') || 'mobileMenu');
    burger.setAttribute('aria-expanded', String(false));
    menu.setAttribute('aria-hidden', String(true));

    const OVERLAY_ID = 'pageOverlay_auto';
    let overlay = document.getElementById(OVERLAY_ID);
    if(!overlay){
      overlay = document.createElement('div');
      overlay.id = OVERLAY_ID;
      overlay.className = 'page-overlay';
      overlay.style.position = 'fixed';
      overlay.style.inset = '0';
      overlay.style.background = 'rgba(0,0,0,0.36)';
      overlay.style.backdropFilter = 'blur(6px)';
      overlay.style.WebkitBackdropFilter = 'blur(6px)';
      overlay.style.zIndex = '135';
      overlay.style.opacity = '0';
      overlay.style.pointerEvents = 'none';
      overlay.style.transition = 'opacity .22s ease';
      document.body.appendChild(overlay);
    }

    function openMenu(){
      menu.classList.add('open');
      menu.setAttribute('aria-hidden','false');
      burger.setAttribute('aria-expanded','true');
      overlay.classList.add('visible');
      overlay.style.opacity = '1';
      overlay.style.pointerEvents = 'auto';
      document.body.style.overflow = 'hidden';
      const focusable = menu.querySelector('a, button, [tabindex]:not([tabindex="-1"])');
      if(focusable) focusable.focus({preventScroll:true});
      document.addEventListener('keydown', onKeyDown);
      overlay.addEventListener('click', closeMenu);
    }

    function closeMenu(){
      menu.classList.remove('open');
      menu.setAttribute('aria-hidden','true');
      burger.setAttribute('aria-expanded','false');
      overlay.classList.remove('visible');
      overlay.style.opacity = '0';
      overlay.style.pointerEvents = 'none';
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
      overlay.removeEventListener('click', closeMenu);
      try{ burger.focus({preventScroll:true}); } catch(e){}
    }

    function onKeyDown(e){
      if(e.key === 'Escape' || e.key === 'Esc') closeMenu();
    }

    burger.addEventListener('click', (e) => {
      e.preventDefault();
      const isOpen = menu.classList.contains('open');
      if(isOpen) closeMenu(); else openMenu();
    });

    const innerLinks = menu.querySelectorAll('a[href], button');
    innerLinks.forEach(el => el.addEventListener('click', () => setTimeout(closeMenu, 120)));

    const observer = new MutationObserver(() => {
      if(!document.body.contains(menu)){
        overlay.remove();
        observer.disconnect();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  })();

  /* --------------------
     Smooth anchors (no scroll jump)
     -------------------- */
  (function initSmoothAnchors(){
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      const href = a.getAttribute('href');
      if(!href || href === '#' || href === '#0') return;
      a.addEventListener('click', function(e){
        const target = document.querySelector(href);
        if(!target) return;
        e.preventDefault();
        const header = document.querySelector('header, .site-header, .topbar');
        const headerHeight = header ? Math.round(header.getBoundingClientRect().height) : 0;
        const targetY = target.getBoundingClientRect().top + window.pageYOffset;
        const scrollTo = Math.max(0, targetY - headerHeight);
        window.scrollTo({ top: scrollTo, behavior: 'smooth' });
        target.setAttribute('tabindex', '-1');
        setTimeout(() => { try { target.focus({preventScroll:true}); } catch (err) {} }, 500);

        const menu = document.getElementById('mobileMenu') || document.querySelector('.mobile-menu');
        const burger = document.getElementById('burgerBtn') || document.querySelector('.burger');
        const overlay = document.getElementById('pageOverlay_auto') || document.getElementById('pageOverlay_auto_v1');
        if(menu && menu.classList.contains('open')){
          menu.classList.remove('open');
          menu.setAttribute('aria-hidden','true');
          if(burger) burger.setAttribute('aria-expanded','false');
          if(overlay){
            overlay.classList.remove('visible');
            overlay.style.opacity = '0';
            overlay.style.pointerEvents = 'none';
          }
          document.body.style.overflow = '';
          try { if(burger) burger.focus({preventScroll:true}); } catch(e) {}
        }
      });
    });
  })();

  /* --------------------
     Buy buttons (simple wa.me open) - stays but cart will wire buy buttons to add to cart
     -------------------- */
  (function initBuyButtons(){
    const WHATSAPP_NUMBER = '79000000000'; // replace
    function init(){
      const buyButtons = document.querySelectorAll('.buy-btn');
      if(!buyButtons.length) return;
      buyButtons.forEach(btn => {
        if(btn.dataset._waBound === '1') return;
        btn.dataset._waBound = '1';
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const title = btn.dataset.title || btn.closest('.project-card')?.querySelector('h3')?.innerText || 'Заказ товара';
          const message = `Здравствуйте! Хочу купить: ${title}. Пожалуйста, свяжитесь со мной.`;
          const url = `https://wa.me/${String(WHATSAPP_NUMBER).replace(/\D/g,'')}?text=${encodeURIComponent(message)}`;
          window.open(url, '_blank');
        });
      });
    }
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();

  /* --------------------
     FAQ accordion (smooth)
     -------------------- */
  (function faqAccordionSmooth(){
    document.addEventListener('DOMContentLoaded', () => {
      const faq = document.getElementById('faq');
      if (!faq) return;
      const items = Array.from(faq.querySelectorAll('.faq-item'));
      let openItem = null;
      const animating = new WeakMap();

      items.forEach(item => {
        const btn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        if (!btn || !answer) return;
        answer.style.transition = answer.style.transition || 'max-height .30s cubic-bezier(.2,.9,.2,1)';
        answer.style.overflow = 'hidden';
        answer.style.maxHeight = '0px';
        answer.setAttribute('hidden', '');
        btn.setAttribute('aria-expanded', 'false');

        btn.addEventListener('click', (e) => {
          e.preventDefault();
          if (animating.get(item)) return;
          const isOpen = btn.getAttribute('aria-expanded') === 'true';
          if (isOpen) { collapse(item); openItem = null; }
          else { if (openItem && openItem !== item) collapse(openItem); expand(item); openItem = item; }
        });
      });

      let resizeTimer = null;
      window.addEventListener('resize', () => {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (openItem) {
            const ans = openItem.querySelector('.faq-answer');
            if (ans && !ans.hasAttribute('hidden')) ans.style.maxHeight = ans.scrollHeight + 'px';
          }
        }, 120);
      });

      function expand(item) {
        const btn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        if (!btn || !answer) return;
        animating.set(item, true);
        answer.removeAttribute('hidden');
        answer.style.maxHeight = '0px';
        void answer.offsetHeight;
        const full = answer.scrollHeight + 'px';
        requestAnimationFrame(() => {
          answer.style.maxHeight = full;
          btn.setAttribute('aria-expanded', 'true');
        });
        const onEnd = (e) => {
          if (e.target !== answer) return;
          answer.style.maxHeight = answer.scrollHeight + 'px';
          animating.set(item, false);
          answer.removeEventListener('transitionend', onEnd);
        };
        answer.addEventListener('transitionend', onEnd, { once: true });
      }

      function collapse(item) {
        const btn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        if (!btn || !answer) return;
        if (answer.hasAttribute('hidden')) { btn.setAttribute('aria-expanded', 'false'); return; }
        animating.set(item, true);
        answer.style.maxHeight = answer.scrollHeight + 'px';
        void answer.offsetHeight;
        requestAnimationFrame(() => {
          answer.style.maxHeight = '0px';
          btn.setAttribute('aria-expanded', 'false');
        });
        const onEnd = (e) => {
          if (e.target !== answer) return;
          answer.setAttribute('hidden', '');
          answer.style.maxHeight = '0px';
          animating.set(item, false);
          answer.removeEventListener('transitionend', onEnd);
        };
        answer.addEventListener('transitionend', onEnd, { once: true });
      }
    });
  })();

  /* --------------------
     About toggle
     -------------------- */
  (function aboutToggle(){
    function init(){
      const toggle = document.getElementById('aboutToggle');
      const more = document.getElementById('aboutMore');
      if(!toggle || !more) return;
      more.classList.add('hidden');
      more.setAttribute('hidden','');
      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        const isHidden = more.hasAttribute('hidden');
        if(isHidden){
          more.classList.remove('hidden'); more.classList.add('visible'); more.removeAttribute('hidden');
          try{ more.focus({preventScroll:true}); } catch(e){}
          toggle.textContent = 'Свернуть';
        } else {
          more.classList.remove('visible'); more.classList.add('hidden');
          setTimeout(() => { more.setAttribute('hidden',''); }, 260);
          toggle.textContent = 'Подробнее';
        }
      });
    }
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();

  /* --------------------
     Gallery thumbnail capture (prevent jump & open)
     -------------------- */
  (function aggressiveGalleryCapture(){
    function sanitize(node){
      if(!node) return;
      if(node.nodeType !== 1) return;
      if(node.matches && (node.matches('a.gallery-thumb') || node.matches('a[data-large]'))){
        if(node.getAttribute('href') === '#') node.removeAttribute('href');
        if(!node.hasAttribute('role')) node.setAttribute('role','button');
        if(!node.hasAttribute('tabindex')) node.setAttribute('tabindex','0');
      }
      node.querySelectorAll && node.querySelectorAll('a.gallery-thumb, a[data-large]').forEach(n => {
        if(n.getAttribute('href') === '#') n.removeAttribute('href');
        if(!n.hasAttribute('role')) n.setAttribute('role','button');
        if(!n.hasAttribute('tabindex')) n.setAttribute('tabindex','0');
      });
    }
    sanitize(document);
    const mo = new MutationObserver((mutations) => {
      mutations.forEach(m => {
        m.addedNodes.forEach(n => sanitize(n));
      });
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });

    document.addEventListener('click', function(e){
      const a = e.target.closest && e.target.closest('a[href="#"]');
      if(!a) return;
      if(a.classList.contains('gallery-thumb') || a.matches('.gallery-thumb *') || (a.dataset && a.dataset.large)){
        e.preventDefault();
      }
    }, true);
  })();

  /* --------------------
     Lightbox module (carousel) — KEEP this one
     - Single instance, supports arrows, dots, keyboard, swipe, cyclic behavior
     - Opens when user interacts with .card-carousel (or gallery thumbs)
     - Prevents opening when user interacts with controls (arrows/dots/buy buttons/links)
     -------------------- */
  (function(){
    'use strict';
    if (window.__vash_lightbox_module_installed) return;
    window.__vash_lightbox_module_installed = true;

    const $ = (s, ctx=document) => ctx.querySelector(s);
    const $$ = (s, ctx=document) => Array.from(ctx.querySelectorAll(s));
    const isControl = (el) => el && el.closest && !!el.closest('.carousel-prev, .carousel-next, .carousel-dot, .carousel-dots, .buy-btn, a, button, .price-now, .price-old, .price-save, .price-save-badge');

    // Robust scroll lock
    let _locked = false;
    let _lastScroll = 0;
    function lockScroll(){
      if(_locked) return;
      _lastScroll = window.scrollY || window.pageYOffset || 0;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${_lastScroll}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.width = '100%';
      _locked = true;
    }
    function unlockScroll(){
      if(!_locked) return;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.width = '';
      window.scrollTo(0, _lastScroll);
      _locked = false;
    }

    // Create modal overlay once
    function createOverlay(){
      if(window.__vash_lightbox_overlay) return window.__vash_lightbox_overlay;

      const overlay = document.createElement('div');
      overlay.className = 'card-lightbox-overlay';
      overlay.style.display = 'none';
      overlay.setAttribute('role','dialog');
      overlay.setAttribute('aria-modal','true');
      overlay.setAttribute('aria-hidden','true');

      overlay.innerHTML = `
        <div class="card-lightbox" role="document">
          <div class="lb-media">
            <div class="lb-slides" aria-live="polite"></div>
            <button class="lb-prev" aria-label="Предыдущее" type="button">‹</button>
            <button class="lb-next" aria-label="Следующее" type="button">›</button>
            <div class="lb-dots" aria-hidden="true"></div>
          </div>
          <div class="lb-info">
            <h3 class="lb-title"></h3>
            <p class="lb-desc"></p>
            <div class="lb-footer">
              <div class="lb-price"></div>
              <div class="lb-actions"><button class="lb-close btn primary" type="button">Закрыть</button></div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      const api = {
        overlay,
        slidesWrap: $('.lb-slides', overlay),
        prevBtn: $('.lb-prev', overlay),
        nextBtn: $('.lb-next', overlay),
        dotsWrap: $('.lb-dots', overlay),
        titleEl: $('.lb-title', overlay),
        descEl: $('.lb-desc', overlay),
        priceEl: $('.lb-price', overlay),
        closeBtn: $('.lb-close', overlay),
        open: null,
        close: null
      };

      window.__vash_lightbox_overlay = api;
      return api;
    }

    // Modal carousel logic
    function modalOpen(opts){
      // opts: { images: [src,...], index: 0, title, desc, price }
      const api = createOverlay();
      const { overlay, slidesWrap, prevBtn, nextBtn, dotsWrap, titleEl, descEl, priceEl, closeBtn } = api;
      const images = Array.isArray(opts.images) && opts.images.length ? opts.images.slice() : (opts.images ? [opts.images] : []);
      let idx = typeof opts.index === 'number' ? opts.index : 0;
      const count = images.length;

      // build slides
      slidesWrap.innerHTML = '';
      dotsWrap.innerHTML = '';
      images.forEach((src, i) => {
        const s = document.createElement('div');
        s.className = 'lb-slide';
        s.innerHTML = `<img src="${src}" alt="" loading="eager">`;
        slidesWrap.appendChild(s);

        const d = document.createElement('button');
        d.type = 'button';
        d.className = 'lb-dot';
        if(i === idx) d.classList.add('active');
        d.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); goTo(i); });
        dotsWrap.appendChild(d);
      });

      // set widths
      const slideEls = $$(':scope > .lb-slide', slidesWrap);
      slidesWrap.style.width = `${100 * Math.max(slideEls.length,1)}%`;
      slideEls.forEach(el => el.style.width = `${100 / Math.max(slideEls.length,1)}%`);

      // set info
      titleEl.textContent = opts.title || '';
      descEl.textContent = opts.desc || '';
      priceEl.textContent = opts.price || '';

      // show/hide controls
      if(count <= 1){
        prevBtn.style.display = 'none'; nextBtn.style.display = 'none'; dotsWrap.style.display = 'none';
      } else {
        prevBtn.style.display = ''; nextBtn.style.display = ''; dotsWrap.style.display = '';
      }

      function update(){
        slidesWrap.style.transform = `translateX(${-idx * 100}%)`;
        $$(':scope > button', dotsWrap).forEach((b,i)=> b.classList.toggle('active', i === idx));
      }
      function clamp(i){ return ((i % count) + count) % count; }
      function goTo(i){ if(count === 0) return; idx = clamp(i); update(); }
      function next(){ goTo(idx + 1); }
      function prev(){ goTo(idx - 1); }

      // handlers
      function onPrev(e){ e.preventDefault(); e.stopPropagation(); prev(); }
      function onNext(e){ e.preventDefault(); e.stopPropagation(); next(); }
      function onKey(e){
        if(e.key === 'Escape') close();
        if(e.key === 'ArrowLeft') prev();
        if(e.key === 'ArrowRight') next();
      }

      prevBtn.addEventListener('click', onPrev);
      nextBtn.addEventListener('click', onNext);
      closeBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); close(); });

      // swipe inside modal
      let sx=0, sy=0, st=0;
      slidesWrap.addEventListener('touchstart', function(e){ const t = e.changedTouches[0]; sx=t.pageX; sy=t.pageY; st=Date.now(); }, {passive:true});
      slidesWrap.addEventListener('touchend', function(e){
        const t = e.changedTouches[0];
        const dx = t.pageX - sx, dy = t.pageY - sy, elapsed = Date.now() - st;
        if(elapsed <= 500 && Math.abs(dx) >= 30 && Math.abs(dy) <= 80){
          if(dx < 0) next(); else prev();
        }
      }, {passive:true});

      // open overlay
      overlay.style.display = 'flex';
      overlay.setAttribute('aria-hidden','false');
      lockScroll();
      document.addEventListener('keydown', onKey);
      // focus close for accessibility
      setTimeout(()=> { try { closeBtn.focus({preventScroll:true}); } catch(e){} }, 80);
      update();

      // close logic
      function close(){
        overlay.style.display = 'none';
        overlay.setAttribute('aria-hidden','true');
        // cleanup
        prevBtn.removeEventListener('click', onPrev);
        nextBtn.removeEventListener('click', onNext);
        document.removeEventListener('keydown', onKey);
        unlockScroll();
      }

      // click outside modal content closes
      overlay.addEventListener('click', function handler(e){
        if(e.target === overlay){
          close();
        }
      });

      // expose close in case needed
      return { close, goTo, next, prev };
    }

    // Attach to card carousels: open modal when user taps image area (but NOT when interacting with controls)
    function attachToCarousels(){
      const roots = $$('.card-carousel, .project-card .card-carousel');
      roots.forEach(root => {
        if(!root || root.__vash_lightbox_attached) return;
        root.__vash_lightbox_attached = true;

        let pointerStartedOnControl = false;
        let startTime = 0;
        let startX = 0, startY = 0;

        // mark pointerdown target to avoid interpreting taps on controls as modal open
        root.addEventListener('pointerdown', (e) => {
          pointerStartedOnControl = isControl(e.target);
        }, {passive:true});

        // touchstart specifics for swipe detection
        root.addEventListener('touchstart', (e) => {
          const t = e.changedTouches[0];
          startX = t.pageX; startY = t.pageY; startTime = Date.now();
          pointerStartedOnControl = isControl(e.target);
        }, {passive:true});

        root.addEventListener('touchend', (e) => {
          const t = e.changedTouches[0];
          const dx = t.pageX - startX, dy = t.pageY - startY, dt = Date.now() - startTime;
          // if started on control -> ignore for open logic
          if(pointerStartedOnControl) { pointerStartedOnControl = false; return; }
          // tap detection
          if(Math.abs(dx) < 8 && Math.abs(dy) < 8 && dt < 350){
            const card = root.closest('.project-card') || root.closest('article') || root;
            openModalForCard(card);
          }
        }, {passive:true});

        // click fallback (mouse)
        root.addEventListener('click', (e) => {
          // ignore clicks on controls and buttons/links/prices
          if(isControl(e.target)) return;
          // also ignore if pointerdown started on control (for pointer events)
          if(pointerStartedOnControl) { pointerStartedOnControl = false; return; }
          const card = root.closest('.project-card') || root.closest('article') || root;
          openModalForCard(card);
        }, {passive:true});
      });
    }

    // Build images array and open modal for given card
    function openModalForCard(card){
      if(!card) return;
      // find images inside card slides; fallback: any images in card
      let imgs = $$(':scope .card-carousel .slide img', card);
      if(!imgs.length) imgs = $$('img', card);
      const images = imgs.map(i => i.src).filter(Boolean);
      if(!images.length) return;
      // compute visible index using slides container center if present
      let index = 0;
      const slidesContainer = $('.slides', card);
      if(slidesContainer){
        const slideEls = $$('.slide', slidesContainer);
        const rect = slidesContainer.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        slideEls.forEach((s,i) => {
          const r = s.getBoundingClientRect();
          if(r.left <= centerX && r.right >= centerX) index = i;
        });
      }
      const title = card.dataset.title || ($('.proj-top h3', card) && $('.proj-top h3', card).innerText) || '';
      const desc = card.dataset.desc || ($('.proj-top p', card) && $('.proj-top p', card).innerText) || '';
      const price = card.dataset.price || ($('.price-now', card) && $('.price-now', card).innerText) || '';

      modalOpen({ images, index, title, desc, price });
    }

    // init on DOMContentLoaded + allow manual re-run
    function init(){
      attachToCarousels();
      // observe for dynamic carousels added later
      const mo = new MutationObserver((mutations) => {
        let added = false;
        for(const m of mutations){ if(m.addedNodes && m.addedNodes.length){ added = true; break; } }
        if(added) attachToCarousels();
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();

    // expose helper for debugging
    window.__openModalForCard = openModalForCard;
  })();

  /* --------------------
     Cart module (single, unified) — RESTORED
     - localStorage-backed, drawer UI, add/update/remove/clear, WA share on order
     -------------------- */
  (function(){
    const STORAGE_KEY = 'shopfish-cart-v1';
    const WA_NUMBER = '79626441969'; // replace with your number (no +, no spaces)
    const TELEGRAM_SHARE = true;

    function saveCart(cart){ try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch(e){} updateUI(); }
    function loadCart(){ try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : []; } catch(e){ return []; } }
    function formatPriceRub(n){ const rounded = Math.round(n||0); return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽'; }
    function parsePriceString(s){ if(!s) return 0; const digits = (s+'').replace(/[^\d\.\,]/g, '').replace(',', '.'); const num = parseFloat(digits || '0'); return isNaN(num) ? 0 : Math.round(num); }

    function getCart(){ return loadCart(); }
    function setCart(cart){ saveCart(cart); }
    function findItem(cart, id){ return cart.find(i => i.id === id); }

    function addToCart(item){
      const cart = getCart();
      const existing = findItem(cart, item.id);
      if(existing) existing.qty = (existing.qty || 1) + (item.qty || 1);
      else cart.push({ id: item.id, title: item.title || '', price: +item.price || 0, qty: item.qty || 1 });
      setCart(cart);
      showToast(`Добавлено: ${item.title}`);
    }
    function updateQty(id, qty){ const cart = getCart(); const it = findItem(cart, id); if(!it) return; it.qty = Math.max(0, Math.floor(qty)); const cleaned = cart.filter(i => i.qty > 0); setCart(cleaned); }
    function removeItem(id){ const cart = getCart().filter(i => i.id !== id); setCart(cart); }
    function clearCart(){ setCart([]); }
    function cartTotals(){ const cart = getCart(); let total = 0, count = 0; cart.forEach(i => { total += (i.price || 0) * (i.qty || 1); count += (i.qty || 1); }); return { total, count }; }

    let cartButton, cartBadge, cartDrawer, cartOverlay;

    function createCartUI(){
      const controls = document.querySelector('.controls') || document.querySelector('header .header-inner .controls') || document.querySelector('.header-inner');
      if(controls && !document.getElementById('siteCartBtn')){
        cartButton = document.createElement('button');
        cartButton.id = 'siteCartBtn';
        cartButton.className = 'cart-btn';
        cartButton.type = 'button';
        cartButton.title = 'Корзина';
        cartButton.setAttribute('aria-expanded','false');
        cartButton.innerHTML = `<span class="cart-icon" aria-hidden="true">🧺</span><span class="cart-badge" aria-hidden="true">0</span>`;
        controls.insertBefore(cartButton, controls.firstChild);
      } else if(!cartButton){
        const h = document.querySelector('header') || document.body;
        cartButton = document.createElement('button');
        cartButton.id = 'siteCartBtn';
        cartButton.className = 'cart-btn';
        cartButton.type = 'button';
        cartButton.title = 'Корзина';
        cartButton.setAttribute('aria-expanded','false');
        cartButton.innerHTML = `<span class="cart-icon" aria-hidden="true">🧺</span><span class="cart-badge" aria-hidden="true">0</span>`;
        h.appendChild(cartButton);
      }
      cartBadge = cartButton.querySelector('.cart-badge');

      cartOverlay = document.getElementById('cartOverlay_auto') || document.createElement('div');
      cartOverlay.id = 'cartOverlay_auto';
      cartOverlay.className = 'page-overlay cart-overlay';
      cartOverlay.style.display = 'none';
      if(!document.getElementById('cartOverlay_auto')) document.body.appendChild(cartOverlay);

      cartDrawer = document.getElementById('cartDrawer') || document.createElement('aside');
      cartDrawer.id = 'cartDrawer';
      cartDrawer.className = 'cart-drawer';
      cartDrawer.setAttribute('aria-hidden', 'true');
      cartDrawer.setAttribute('role', 'dialog');
      cartDrawer.innerHTML = `
        <div class="cart-drawer-inner">
          <header class="cart-drawer-header">
            <h3>Корзина <small class="cart-count" aria-hidden="true">(0)</small></h3>
            <button class="cart-close" aria-label="Закрыть корзину">✕</button>
          </header>
          <div class="cart-content" role="region" aria-live="polite">
            <div class="cart-empty">Ваша корзина пуста</div>
            <ul class="cart-items"></ul>
          </div>
          <footer class="cart-footer">
            <div class="cart-total">Итого: <strong class="cart-total-value">0 ₽</strong></div>
            <div class="cart-actions">
              <button class="cart-clear btn outline" type="button">Очистить</button>
              <button class="cart-order btn primary" type="button">Оформить</button>
            </div>
          </footer>
        </div>
      `;
      if(!document.getElementById('cartDrawer')) document.body.appendChild(cartDrawer);

      if(!document.getElementById('cart-js-styles')){
        const s = document.createElement('style');
        s.id = 'cart-js-styles';
        s.textContent = `
          .cart-btn{display:inline-flex;align-items:center;gap:6px;padding:8px 10px;border-radius:10px;border:1px solid rgba(0,0,0,0.06);background:transparent;cursor:pointer}
          .cart-btn .cart-badge{background:#e53935;color:#fff;padding:2px 8px;border-radius:999px;font-weight:800;font-size:12px}
          .cart-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.36);z-index:145;transition:opacity .18s;opacity:0;pointer-events:none}
          .cart-overlay.open{opacity:1;pointer-events:auto}
          .cart-drawer{position:fixed;top:0;right:0;height:100vh;width:360px;max-width:86%;background:var(--card-bg,#fff);z-index:150;transform:translateX(110%);transition:transform .28s cubic-bezier(.2,.9,.2,1);box-shadow:-30px 0 80px rgba(0,0,0,0.06);display:flex;flex-direction:column}
          .cart-drawer.open{transform:translateX(0);border-left:1px solid rgba(0,0,0,0.04)}
          .cart-drawer-inner{display:flex;flex-direction:column;height:100%}
          .cart-drawer-header{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid rgba(0,0,0,0.03)}
          .cart-content{flex:1;overflow:auto;padding:12px}
          .cart-items{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
          .cart-item{display:flex;gap:10px;align-items:center;border-radius:10px;padding:8px;background:linear-gradient(180deg, rgba(0,0,0,0.02), rgba(0,0,0,0.04));border:1px solid rgba(0,0,0,0.03)}
          .cart-item .ci-info{flex:1}
          .cart-item .ci-actions{display:flex;gap:8px;align-items:center}
          .cart-item .ci-title{font-weight:800}
          .cart-item .ci-price{font-weight:900}
          .cart-footer{padding:12px;border-top:1px solid rgba(0,0,0,0.03)}
          .cart-actions{display:flex;gap:10px;justify-content:flex-end}
          .cart-empty{padding:24px;text-align:center;color:rgba(0,0,0,0.6)}
          .cart-item input[type="number"]{width:64px;padding:6px;border-radius:8px;border:1px solid rgba(0,0,0,0.04);background:transparent;color:inherit}
          .btn{padding:8px 12px;border-radius:10px;border:1px solid rgba(0,0,0,0.06);cursor:pointer}
          .btn.primary{background:var(--card-btn-bg,#0b5);color:var(--card-btn-color,#000);font-weight:800}
          .btn.outline{background:transparent}
          @media(max-width:640px){ .cart-drawer{width:100%;} }
        `;
        document.head.appendChild(s);
      }

      cartButton.addEventListener('click', toggleCart);
      cartOverlay.addEventListener('click', closeCart);
      cartDrawer.querySelector('.cart-close').addEventListener('click', closeCart);
      cartDrawer.querySelector('.cart-clear').addEventListener('click', () => { if(!confirm('Очистить корзину?')) return; clearCart(); });
      cartDrawer.querySelector('.cart-order').addEventListener('click', onOrderClicked);
      document.addEventListener('keydown', (e) => { if(e.key === 'Escape') closeCart(); });
    }

    function openCart(){
      if(!cartDrawer) createCartUI();
      cartOverlay.classList.add('open');
      cartOverlay.style.display = '';
      cartDrawer.classList.add('open');
      cartDrawer.setAttribute('aria-hidden','false');
      cartButton.setAttribute('aria-expanded','true');
      try{ cartDrawer.querySelector('.cart-drawer-header')?.focus({preventScroll:true}); } catch(e){}
    }
    function closeCart(){
      if(!cartDrawer) return;
      cartOverlay.classList.remove('open');
      cartOverlay.style.display = 'none';
      cartDrawer.classList.remove('open');
      cartDrawer.setAttribute('aria-hidden','true');
      cartButton.setAttribute('aria-expanded','false');
      try{ cartButton.focus({preventScroll:true}); } catch(e){}
    }
    function toggleCart(){ if(cartDrawer && cartDrawer.classList.contains('open')) closeCart(); else openCart(); }

    function renderCart(){
      if(!cartDrawer) createCartUI();
      const itemsEl = cartDrawer.querySelector('.cart-items');
      const emptyEl = cartDrawer.querySelector('.cart-empty');
      const countEl = cartDrawer.querySelector('.cart-count');
      const totalEl = cartDrawer.querySelector('.cart-total-value');
      const cart = getCart();
      itemsEl.innerHTML = '';
      if(!cart.length){
        emptyEl.style.display = '';
        itemsEl.style.display = 'none';
      } else {
        emptyEl.style.display = 'none';
        itemsEl.style.display = '';
        cart.forEach(item => {
          const li = document.createElement('li');
          li.className = 'cart-item';
          li.dataset.id = item.id;
          li.innerHTML = `
            <div class="ci-info">
              <div class="ci-title">${escapeHTML(item.title)}</div>
              <div class="ci-price">${formatPriceRub(item.price)}</div>
            </div>
            <div class="ci-actions">
              <input type="number" min="0" value="${item.qty}" aria-label="Количество ${escapeHTML(item.title)}">
              <button class="ci-remove btn outline" title="Удалить">Удалить</button>
            </div>
          `;
          const qtyInput = li.querySelector('input[type="number"]');
          qtyInput.addEventListener('change', (e) => {
            const v = parseInt(e.target.value || '0', 10) || 0;
            if(v <= 0){
              if(confirm('Удалить товар из корзины?')) removeItem(item.id);
              else { qtyInput.value = item.qty; return; }
            } else {
              updateQty(item.id, v);
            }
          });
          li.querySelector('.ci-remove').addEventListener('click', () => {
            if(!confirm('Удалить товар?')) return;
            removeItem(item.id);
          });
          itemsEl.appendChild(li);
        });
      }
      const { total, count } = cartTotals();
      cartDrawer.querySelector('.cart-count').textContent = `(${count})`;
      totalEl.textContent = formatPriceRub(total);
      if(cartBadge) cartBadge.textContent = count || '0';
    }

    function escapeHTML(s){ return String(s || '').replace(/[&<>"']/g, function(m){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]; }); }

    function wireBuyButtons(){
      const buyButtons = Array.from(document.querySelectorAll('.buy-btn'));
      if(!buyButtons.length) return;
      buyButtons.forEach(btn => {
        if(btn.dataset.cartified === '1') return;
        const clone = btn.cloneNode(true);
        clone.dataset.cartified = '1';
        btn.parentNode.replaceChild(clone, btn);
        clone.addEventListener('click', (e) => {
          e.preventDefault(); e.stopPropagation();
          const title = clone.dataset.title || clone.closest('.project-card')?.querySelector('h3')?.innerText || 'Товар';
          const priceText = clone.closest('.project-card')?.querySelector('.price-now')?.innerText || '';
          const price = parsePriceString(priceText || clone.dataset.price || '');
          const id = clone.closest('.project-card')?.dataset.id || (title + '|' + price);
          addToCart({ id, title, price, qty: 1 });
        });
      });
    }

    let toastTimer = null;
    function showToast(msg){
      let t = document.getElementById('cart-js-toast');
      if(!t){
        t = document.createElement('div');
        t.id = 'cart-js-toast';
        t.style.position = 'fixed';
        t.style.right = '20px';
        t.style.bottom = '24px';
        t.style.padding = '10px 14px';
        t.style.background = 'rgba(0,0,0,0.7)';
        t.style.color = '#fff';
        t.style.borderRadius = '10px';
        t.style.zIndex = 9999;
        t.style.fontWeight = 800;
        t.style.opacity = '0';
        t.style.transition = 'opacity .18s';
        document.body.appendChild(t);
      }
      t.textContent = msg;
      t.style.opacity = '1';
      if(toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { t.style.opacity = '0'; }, 2200);
    }

    function normalizePhone(raw){
      if(!raw) return '';
      let digits = String(raw).replace(/\D+/g,'');
      if(digits.length === 11 && digits[0] === '8') digits = '7' + digits.slice(1);
      if(digits.length < 8 || digits.length > 15) return '';
      return digits;
    }

    function onOrderClicked(){
      const cart = getCart();
      if(!cart.length){ alert('Корзина пуста'); return; }
      const lines = [];
      let total = 0;
      cart.forEach(i => {
        const lineSum = (i.price || 0) * (i.qty || 1);
        lines.push(`${i.title} — ${i.qty} x ${formatPriceRub(i.price)} = ${formatPriceRub(lineSum)}`);
        total += lineSum;
      });
      lines.push('--------------------');
      lines.push(`Итого: ${formatPriceRub(total)}`);
      const plainText = `Здравствуйте! Я хочу заказать:\n\n${lines.join('\n')}`;
      const encoded = encodeURIComponent(plainText);
      const phone = normalizePhone(WA_NUMBER);
      if(!phone){ alert('Неверно указан номер WhatsApp в настройках.'); return; }
      const waUrl = `https://wa.me/${phone}?text=${encoded}`;
      if(TELEGRAM_SHARE){
        const tgUrl = `https://t.me/share/url?url=&text=${encodeURIComponent(plainText)}`;
        const choose = confirm('Открыть WhatsApp для отправки заказа? Нажмите Отмена чтобы отправить через Telegram.');
        if(choose) window.open(waUrl, '_blank'); else window.open(tgUrl, '_blank');
      } else {
        window.open(waUrl, '_blank');
      }
    }

    function updateUI(){ if(!cartDrawer) createCartUI(); renderCart(); }

    function initCartModule(){
      createCartUI();
      wireBuyButtons();
      updateUI();
      const mo = new MutationObserver((mutations) => {
        let added = false;
        for(const m of mutations){ if(m.addedNodes.length){ added = true; break; } }
        if(added) wireBuyButtons();
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }

    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCartModule);
    else initCartModule();

    window.__shopfishCart = { getCart, addToCart, updateQty, removeItem, clearCart, openCart, closeCart };
  })();

  /* --------------------
     vashfix.js — protecting controls and setting slide backgrounds
     (uses controlSelector that includes price selectors so clicks on price won't open modal)
     -------------------- */
  (function(){
    'use strict';
    if (window.__vashfix_installed) return;
    window.__vashfix_installed = true;

    const $ = (s, ctx = document) => (ctx || document).querySelector(s);
    const $$ = (s, ctx = document) => Array.from((ctx || document).querySelectorAll(s));

    const controlSelector = '.carousel-prev, .carousel-next, .carousel-dot, .carousel-dots, .lb-prev, .lb-next, .buy-btn, .price-now, .price-old, .price-save, .price-save-badge, .price-save-text';

    function protectControls() {
      const controls = $$(controlSelector);
      controls.forEach(c => {
        c.addEventListener('pointerdown', (e) => { e.stopPropagation(); e._vash_control = true; }, {passive:true});
        c.addEventListener('pointerup', (e) => { e.stopPropagation(); }, {passive:true});
        c.addEventListener('touchstart', (e) => { e.stopPropagation(); e._vash_control = true; }, {passive:true});
        c.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); });
        try { if (c.tagName === 'BUTTON' && !c.hasAttribute('type')) c.type = 'button'; } catch(_) {}
      });
    }

    function attachSafeOpen() {
      const carousels = $$('.card-carousel');
      carousels.forEach(root => {
        if (root.__vashfix_attached) return;
        root.__vashfix_attached = true;

        let startTarget = null;
        let startX = 0, startY = 0, startTime = 0;

        root.addEventListener('pointerdown', (e) => {
          startTarget = e.target;
        }, {passive:true});

        root.addEventListener('touchstart', (e) => {
          const t = e.changedTouches[0];
          startX = t.pageX; startY = t.pageY; startTime = Date.now();
          startTarget = e.target;
        }, {passive:true});

        root.addEventListener('touchend', (e) => {
          const t = e.changedTouches[0];
          const dx = t.pageX - startX, dy = t.pageY - startY, dt = Date.now() - startTime;
          if (startTarget && startTarget.closest && startTarget.closest(controlSelector)) {
            startTarget = null;
            return;
          }
          if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && dt < 350) {
            const endTarget = e.target;
            if (endTarget && endTarget.closest && endTarget.closest(controlSelector)) { startTarget = null; return; }
            const card = root.closest('.project-card') || root.closest('article') || root;
            if (typeof window.__openModalForCard === 'function') window.__openModalForCard(card);
          }
          startTarget = null;
        }, {passive:true});

        root.addEventListener('click', (e) => {
          if (startTarget && startTarget.closest && startTarget.closest(controlSelector)) { startTarget = null; return; }
          if (e.target && e.target.closest && e.target.closest(controlSelector)) return;
          const card = root.closest('.project-card') || root.closest('article') || root;
          if (typeof window.__openModalForCard === 'function') window.__openModalForCard(card);
        }, {passive:true});
      });
    }

    function setBgForAllSlides() {
      $$('.card-carousel .slide').forEach(slide => {
        const img = slide.querySelector('img');
        if (!img) return;
        const cur = slide.style.getPropertyValue('--bg');
        if (cur && cur.trim()) return;
        const src = img.currentSrc || img.src || img.getAttribute('data-src') || img.getAttribute('data-lazy') || '';
        if (!src) {
          img.addEventListener('load', function onL(){
            try { const s = img.currentSrc || img.src || ''; if (s) slide.style.setProperty('--bg', `url("${String(s).replace(/"/g,'\\"')}")`); } catch(_) {}
            img.removeEventListener('load', onL);
          });
          return;
        }
        try {
          const safe = String(src).replace(/"/g, '\\"');
          slide.style.setProperty('--bg', `url("${safe}")`);
        } catch (err) { /* ignore */ }
      });
    }

    function observeMutations() {
      const mo = new MutationObserver((mutations) => {
        let need = false;
        for (const m of mutations) {
          if (m.addedNodes && m.addedNodes.length) { need = true; break; }
          if (m.type === 'attributes' && (m.attributeName === 'src' || m.attributeName === 'data-src' || m.attributeName === 'data-lazy')) { need = true; break; }
        }
        if (need) {
          clearTimeout(window.__vashfix_bg_timer);
          window.__vashfix_bg_timer = setTimeout(() => {
            protectControls();
            attachSafeOpen();
            setBgForAllSlides();
          }, 80);
        }
      });
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src','data-src','data-lazy'] });
    }

    function initVashFix(){
      protectControls();
      attachSafeOpen();
      setBgForAllSlides();
      observeMutations();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initVashFix);
    else initVashFix();

  })();

  /* --------------------
     price-badge-fix.js
     -------------------- */
  (function(){
    'use strict';
    function parsePriceRaw(value){
      if(value == null) return NaN;
      const s = String(value).replace(/\u00A0/g,'').replace(/\s+/g,'').replace(/₽/g,'').replace(/,/g,'.').trim();
      const m = s.match(/-?\d+(\.\d+)?/);
      return m ? parseFloat(m[0]) : NaN;
    }
    function computePercent(oldP, newP){
      if(!(oldP > 0) || !(newP >= 0) || newP >= oldP) return 0;
      return Math.round(((oldP - newP) / oldP) * 100);
    }
    function ensureBadge(container, newEl, percent){
      let badge = container.querySelector('.price-save-badge') || container.querySelector('.price-save') || container.querySelector('.discount');
      if(!badge){
        badge = document.createElement('div');
        badge.className = 'price-save-badge';
      } else {
        badge.classList.add('price-save-badge');
      }
      badge.textContent = `-${percent}%`;
      badge.setAttribute('aria-label', `Скидка ${percent} процентов`);
      badge.setAttribute('data-visible', '1');
      badge.hidden = false;
      try {
        newEl.insertAdjacentElement('afterend', badge);
      } catch(err){
        container.appendChild(badge);
      }
    }
    function hideBadgeIfAny(container){
      const badge = container.querySelector('.price-save, .price-save-badge, .discount');
      if(badge){
        badge.setAttribute('data-visible','0');
        badge.hidden = true;
      }
    }
    function transformAll(){
      const containers = document.querySelectorAll('.price-row, .price-block');
      containers.forEach(container => {
        const oldEl = container.querySelector('.price-old, .old-price');
        const newEl = container.querySelector('.price-now, .new-price');
        if(!newEl || !oldEl) {
          hideBadgeIfAny(container);
          return;
        }
        const oldP = parsePriceRaw(oldEl.getAttribute('data-old-price') || oldEl.textContent || '');
        const newP = parsePriceRaw(newEl.getAttribute('data-new-price') || newEl.textContent || '');
        const percent = computePercent(oldP, newP);
        if(percent > 0){
          ensureBadge(container, newEl, percent);
        } else {
          hideBadgeIfAny(container);
        }
      });
    }
    if(document.readyState === 'loading'){
      document.addEventListener('DOMContentLoaded', transformAll);
    } else {
      transformAll();
    }
    const mo = new MutationObserver((mutations) => {
      let need = false;
      for(const m of mutations){
        if(m.addedNodes && m.addedNodes.length) { need = true; break; }
        if(m.type === 'attributes' && (m.attributeName === 'data-old-price' || m.attributeName === 'data-new-price' || m.attributeName === 'class' || m.attributeName === 'style')) { need = true; break; }
      }
      if(need){
        clearTimeout(window.__price_badge_fix_timer);
        window.__price_badge_fix_timer = setTimeout(transformAll, 80);
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-old-price','data-new-price','class','style'] });
    window.__priceBadgeFix = { run: transformAll };
  })();

  /* --------------------
     Logo viewer (append-safe)
     -------------------- */
  (function(){
    'use strict';
    if (window.__vash_logo_viewer_installed) return;
    window.__vash_logo_viewer_installed = true;
    const logoEl = document.querySelector('.bubble') || document.querySelector('.brand') || document.querySelector('.brand-name') || document.querySelector('.site-header .logo') || document.querySelector('.logo');
    if (!logoEl) return;
    function createViewer() {
      if (window.__vash_logo_viewer) return window.__vash_logo_viewer;
      const overlay = document.createElement('div');
      overlay.className = 'vash-logo-overlay';
      overlay.tabIndex = -1;
      const viewer = document.createElement('div');
      viewer.className = 'vash-logo-viewer';
      viewer.setAttribute('role','dialog');
      viewer.setAttribute('aria-modal','true');
      viewer.setAttribute('aria-label','Просмотр логотипа');
      const img = document.createElement('img');
      img.className = 'vash-logo-img';
      img.alt = 'Логотип';
      const closeBtn = document.createElement('button');
      closeBtn.className = 'vash-logo-close';
      closeBtn.type = 'button';
      closeBtn.innerText = 'Закрыть';
      viewer.appendChild(img);
      overlay.appendChild(viewer);
      overlay.appendChild(closeBtn);
      document.body.appendChild(overlay);
      function openWithSrc(src) {
        if (!src) return;
        img.src = src;
        overlay.classList.add('open');
        try { overlay.focus({preventScroll:true}); } catch(e){}
        document.body.classList.add('vash-logo-open');
      }
      function close() {
        overlay.classList.remove('open');
        document.body.classList.remove('vash-logo-open');
        setTimeout(()=> { try { img.src = ''; } catch(e){} }, 220);
      }
      overlay.addEventListener('click', function(e){
        if (e.target === overlay) close();
      });
      closeBtn.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); close(); });
      document.addEventListener('keydown', function(e){
        if (e.key === 'Escape' && overlay.classList.contains('open')) close();
      });
      overlay.addEventListener('focusout', function(e){
        if (!overlay.contains(document.activeElement)) {
          try { closeBtn.focus({preventScroll:true}); } catch(e){}
        }
      });
      const api = { overlay, viewer, img, openWithSrc, close };
      window.__vash_logo_viewer = api;
      return api;
    }
    function extractLogoSrc(el) {
      if (!el) return '';
      const img = el.querySelector && el.querySelector('img') ? el.querySelector('img') : null;
      if (img && (img.currentSrc || img.src)) return img.currentSrc || img.src;
      try {
        const cs = getComputedStyle(el);
        const bg = cs && cs.backgroundImage;
        if (bg && bg !== 'none') {
          const m = bg.match(/url\(["']?(.*?)["']?\)/);
          if (m && m[1]) return m[1];
        }
      } catch (e) {}
      return '';
    }
    logoEl.addEventListener('click', function(e){
      if (logoEl.getAttribute && logoEl.getAttribute('data-skip-view') === '1') {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      const src = extractLogoSrc(logoEl);
      const viewer = createViewer();
      if (src) {
        viewer.openWithSrc(src);
      } else {
        const fallback = logoEl.textContent && logoEl.textContent.trim() ? logoEl.textContent.trim() : 'Логотип';
        viewer.img.alt = fallback;
        viewer.openWithSrc('');
      }
    });
    if (!logoEl.hasAttribute('tabindex')) logoEl.setAttribute('tabindex','0');
    logoEl.addEventListener('keydown', function(e){
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        logoEl.click();
      }
    });
  })();

  /* --------------------
     Initialization
     -------------------- */
  function init(){
    initTheme();
    wireThemeToggle();
    initReveal();
    setHeaderHeightVar();
    window.addEventListener('resize', () => setTimeout(setHeaderHeightVar, 80));
  }
  if(document.readyState === 'loading'){ document.addEventListener('DOMContentLoaded', init); } else { init(); }

})();