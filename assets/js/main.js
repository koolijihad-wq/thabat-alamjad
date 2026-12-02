/* =========================================================
   THABAT AL-AMJAD — site interactions
   ========================================================= */
(function () {
  'use strict';
  var d = document;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header ---------- */
  var header = d.getElementById('header');
  var toTop = d.querySelector('.to-top');

  function onScroll() {
    var y = window.pageYOffset;
    if (header) header.classList.toggle('is-solid', y > 24);
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  /* ---------- mobile drawer ---------- */
  var burger = d.querySelector('.burger');
  var drawer = d.getElementById('drawer');

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (header) header.classList.remove('is-open');
    if (burger) {
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', burger.dataset.labelOpen || 'Open menu');
    }
    d.body.style.overflow = '';
  }

  if (burger && drawer) {
    burger.dataset.labelOpen = burger.getAttribute('aria-label');
    burger.addEventListener('click', function () {
      var open = !drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      header.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? (burger.dataset.labelClose || 'Close menu') : burger.dataset.labelOpen);
      d.body.style.overflow = open ? 'hidden' : '';
    });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeDrawer);
    });
  }
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeDrawer();
      closeLightbox();
    }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 980) closeDrawer();
  });

  /* ---------- reveal on scroll ---------- */
  var revealEls = d.querySelectorAll('[data-reveal]');
  if (revealEls.length) {
    if ('IntersectionObserver' in window && !reduced) {
      var ro = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            ro.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      revealEls.forEach(function (el) { ro.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-in'); });
    }
  }

  /* ---------- animated counters ---------- */
  var counters = d.querySelectorAll('[data-count]');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    if (reduced) { el.textContent = target; return; }
    var dur = 1500, t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (counters.length && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- project filters ---------- */
  var filterBar = d.querySelector('[data-filters]');
  if (filterBar) {
    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-btn');
      if (!btn) return;
      var f = btn.getAttribute('data-filter');
      filterBar.querySelectorAll('.filter-btn').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      var rows = d.querySelectorAll('[data-sector]');
      var shown = 0;
      rows.forEach(function (row) {
        var match = f === 'all' || row.getAttribute('data-sector') === f;
        row.hidden = !match;
        if (match) shown++;
      });
      var counter = d.getElementById('regCount');
      if (counter) counter.textContent = shown;
    });
  }

  /* ---------- lightbox ---------- */
  var lb = d.getElementById('lightbox');
  var lbImg, lbCap, items = [], idx = 0, lastFocus = null;

  function openLightbox(i) {
    if (!lb) return;
    idx = i;
    paint();
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    lastFocus = d.activeElement;
    d.body.style.overflow = 'hidden';
    var closeBtn = lb.querySelector('.lightbox__close');
    if (closeBtn) closeBtn.focus();
  }
  function closeLightbox() {
    if (!lb || !lb.classList.contains('is-open')) return;
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    d.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  function paint() {
    if (!lbImg || !items[idx]) return;
    lbImg.src = items[idx].src;
    lbImg.alt = items[idx].alt;
    if (lbCap) lbCap.textContent = items[idx].cap + '  ·  ' + (idx + 1) + ' / ' + items.length;
  }

  var galButtons = Array.prototype.slice.call(d.querySelectorAll('[data-lightbox]'));
  if (galButtons.length && lb) {
    lbImg = lb.querySelector('img');
    lbCap = lb.querySelector('.lightbox__cap');
    items = galButtons.map(function (b) {
      return {
        src: b.getAttribute('data-lightbox'),
        alt: b.querySelector('img') ? b.querySelector('img').alt : '',
        cap: b.getAttribute('data-caption') || ''
      };
    });
    galButtons.forEach(function (b, i) {
      b.addEventListener('click', function () { openLightbox(i); });
    });
    lb.querySelector('.lightbox__close').addEventListener('click', closeLightbox);
    lb.querySelectorAll('[data-lb-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dir = parseInt(btn.getAttribute('data-lb-nav'), 10);
        idx = (idx + dir + items.length) % items.length;
        paint();
      });
    });
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.classList.contains('lightbox__stage')) closeLightbox();
    });
    d.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'ArrowRight') { idx = (idx + 1) % items.length; paint(); }
      if (e.key === 'ArrowLeft') { idx = (idx - 1 + items.length) % items.length; paint(); }
    });
  }

  /* ---------- quote form ---------- */
  var form = d.getElementById('quoteForm');
  if (form) {
    var statusEl = d.getElementById('formStatus');
    var endpoint = form.getAttribute('data-endpoint') || '';
    var lang = d.documentElement.lang || 'ar';
    var MSG = {
      ar: {
        required: 'هذا الحقل مطلوب.',
        email: 'يرجى إدخال بريد إلكتروني صحيح.',
        phone: 'يرجى إدخال رقم جوال صحيح (مثال: 05XXXXXXXX).',
        sending: 'جارٍ إرسال الطلب…',
        okMail: 'تم تجهيز طلبك وفتح برنامج البريد. إن لم يُفتح تلقائياً فاستخدم زر واتساب لإرسال التفاصيل.',
        okWa: 'تم تجهيز طلبك وفتح واتساب. أرسل الرسالة لإتمام التواصل.',
        okServer: 'تم إرسال طلبك بنجاح. سيتواصل معك فريقنا خلال 24 ساعة عمل.',
        errServer: 'تعذّر إرسال الطلب عبر الخادم. سنفتح لك واتساب لإكمال الإرسال.',
        noEndpoint: 'تم تجهيز بياناتك — اختر إحدى طرق الإرسال أدناه لإتمام الطلب.'
      },
      en: {
        required: 'This field is required.',
        email: 'Please enter a valid email address.',
        phone: 'Please enter a valid Saudi mobile number (e.g. 05XXXXXXXX).',
        sending: 'Sending your request…',
        okMail: 'Your request is ready and your email app has been opened. If it did not open, use the WhatsApp button below.',
        okWa: 'Your request is ready and WhatsApp has been opened. Send the message to complete your enquiry.',
        okServer: 'Your request was sent successfully. Our team will contact you within 24 working hours.',
        errServer: 'The server could not receive your request. We will open WhatsApp so you can complete it.',
        noEndpoint: 'Your details are ready — choose one of the delivery options below to complete your request.'
      }
    }[lang];

    function fieldWrap(el) { return el.closest('.field'); }
    function setError(el, msg) {
      var w = fieldWrap(el);
      if (!w) return;
      w.classList.add('field--error');
      var e = w.querySelector('.field__err');
      if (e) e.textContent = msg;
    }
    function clearError(el) {
      var w = fieldWrap(el);
      if (w) w.classList.remove('field--error');
    }
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      el.addEventListener('input', function () { clearError(el); });
      el.addEventListener('change', function () { clearError(el); });
    });

    function validate() {
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (el) {
        var v = (el.value || '').trim();
        if (!v) { setError(el, MSG.required); ok = false; }
        else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setError(el, MSG.email); ok = false; }
        else if (el.type === 'tel' && !/^(?:\+9665|05)\d{8}$/.test(v.replace(/[\s-]/g, ''))) { setError(el, MSG.phone); ok = false; }
      });
      return ok;
    }

    function payload() {
      var o = {};
      new FormData(form).forEach(function (v, k) { o[k] = v; });
      o.page = window.location.href;
      o.lang = lang;
      return o;
    }

    function summarize(o) {
      var L = lang === 'ar' ? {
        title: 'طلب عرض سعر —',
        name: 'الاسم', phone: 'الجوال', email: 'البريد', company: 'الشركة', service: 'الخدمة', city: 'المدينة', msg: 'التفاصيل'
      } : {
        title: 'Quotation request —',
        name: 'Name', phone: 'Phone', email: 'Email', company: 'Company', service: 'Service', city: 'City', msg: 'Details'
      };
      return [
        L.title + ' ' + (o.name || ''),
        L.name + ': ' + (o.name || '-'),
        L.phone + ': ' + (o.phone || '-'),
        o.email ? L.email + ': ' + o.email : '',
        o.company ? L.company + ': ' + o.company : '',
        L.service + ': ' + (o.service || '-'),
        o.city ? L.city + ': ' + o.city : '',
        o.message ? L.msg + ': ' + o.message : ''
      ].filter(Boolean).join('\n');
    }

    function showStatus(type, text, withActions) {
      if (!statusEl) return;
      statusEl.className = 'form-status is-visible form-status--' + type;
      statusEl.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="' +
        (type === 'ok' ? 'm8 12.3 2.8 2.8L16.5 9' : 'M12 8v5M12 16.2v.1') + '"/></svg><div>' + text + '</div>';
      statusEl.setAttribute('role', 'status');
      statusEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (statusEl) statusEl.className = 'form-status';
      if (!validate()) {
        var firstErr = form.querySelector('.field--error input, .field--error select, .field--error textarea');
        if (firstErr) firstErr.focus();
        return;
      }
      var data = payload();
      var summary = summarize(data);
      var waNumber = form.getAttribute('data-whatsapp');
      var waURL = waNumber ? 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(summary) : '';
      var mailURL = 'mailto:' + (form.getAttribute('data-email') || '') +
        '?subject=' + encodeURIComponent((lang === 'ar' ? 'طلب عرض سعر — ' : 'Quotation request — ') + (data.name || '')) +
        '&body=' + encodeURIComponent(summary);

      var doFallback = function () {
        // No server endpoint configured: hand the request to the user's email client.
        window.location.href = mailURL;
        showStatus('ok', MSG.okMail + (waURL ? ' <a class="link-arrow" style="margin-inline-start:6px" href="' + waURL + '" target="_blank" rel="noopener">' + (lang === 'ar' ? 'إرسال عبر واتساب' : 'Send on WhatsApp') + '</a>' : ''));
      };

      if (!endpoint) { doFallback(); return; }

      var btn = form.querySelector('[type="submit"]');
      var original = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.innerHTML = MSG.sending; }
      showStatus('ok', MSG.sending);

      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json().catch(function () { return { ok: true }; });
      }).then(function (res) {
        if (res && res.ok === false) throw new Error('rejected');
        var panel = d.getElementById('requestSummary');
        if (panel) panel.hidden = true;
        showStatus('ok', MSG.okServer);
        form.reset();
      }).catch(function () {
        showStatus('err', MSG.errServer + (waURL ? ' <a class="link-arrow" style="margin-inline-start:6px" href="' + waURL + '" target="_blank" rel="noopener">' + (lang === 'ar' ? 'إرسال عبر واتساب' : 'Send on WhatsApp') + '</a>' : ''));
      }).finally(function () {
        if (btn) { btn.disabled = false; btn.innerHTML = original; }
      });
    });
  }

  /* ---------- deep-link highlight ---------- */
  if (window.location.hash) {
    var target = d.querySelector(window.location.hash);
    if (target && target.classList.contains('service-detail')) {
      target.style.outline = '2px solid #c9902e';
      setTimeout(function () { target.style.outline = 'none'; }, 2600);
    }
  }
})();

/* ---------- click-to-load map ---------- */
(function () {
  var card = document.getElementById('mapCard');
  var btn = document.getElementById('mapLoad');
  if (!card || !btn) return;
  btn.addEventListener('click', function () {
    var src = card.getAttribute('data-src');
    var frame = document.createElement('iframe');
    frame.src = src;
    frame.title = btn.getAttribute('data-title') || 'Map';
    frame.loading = 'lazy';
    frame.referrerPolicy = 'no-referrer-when-downgrade';
    frame.allowFullscreen = true;
    frame.style.height = '340px';
    card.innerHTML = '';
    card.appendChild(frame);
  });
})();

/* ---------- file:// protocol fallback ----------
   When the folder is opened directly from disk (no web server), Chromium can
   block <picture>/<source> negotiation and self-hosted fonts. Fall back to the
   JPG <img src> (resolved from the page's own base) and to system Arabic fonts. */
(function () {
  if (location.protocol !== 'file:') return;
  var html = document.documentElement;
  html.classList.add('is-file');

  function fixImages() {
    document.querySelectorAll('picture').forEach(function (pic) {
      var img = pic.querySelector('img');
      pic.querySelectorAll('source').forEach(function (s) { s.remove(); });
      if (!img) return;
      if (!img.complete || img.naturalWidth === 0) {
        if (!img.dataset.rawSrc) img.dataset.rawSrc = img.getAttribute('src');
        img.src = new URL(img.dataset.rawSrc, document.baseURI).href;
      }
    });
    document.querySelectorAll('img').forEach(function (img) {
      if (img.closest('picture')) return;
      if (!img.complete || img.naturalWidth === 0) {
        if (!img.dataset.rawSrc) img.dataset.rawSrc = img.getAttribute('src');
        img.src = new URL(img.dataset.rawSrc, document.baseURI).href;
      }
    });
  }
  fixImages();
  window.addEventListener('load', fixImages);
  setTimeout(fixImages, 700);
})();

/* ---------- measure the admin notice bar so the fixed header clears it ---------- */
(function () {
  function setNoticeH() {
    var bar = document.querySelector('.notice-bar');
    var h = bar ? bar.offsetHeight : 0;
    document.documentElement.style.setProperty('--notice-h', h + 'px');
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setNoticeH);
  } else { setNoticeH(); }
  window.addEventListener('resize', setNoticeH);
})();
