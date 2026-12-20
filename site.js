/* Symmy Tech - the small shared script: menu sheet, work filter, the two clocks, form checks, the year. */
(function () {
  'use strict';
  var doc = document, html = doc.documentElement;

  /* ---- the year (the deploy script also fills <span data-year>) */
  doc.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---- menu sheet: one button, aria-expanded, Escape and any link close it */
  var toggle = doc.querySelector('.nav__toggle'), sheet = doc.getElementById('sheet');
  if (toggle && sheet) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu');
      sheet.classList.toggle('is-open', open);
      sheet.inert = !open;
      html.classList.toggle('menu-open', open);
    };
    sheet.inert = true;
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    sheet.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (m) { if (m.matches) setOpen(false); });
  }

  /* ---- motion: a sticky-nav shadow, and each block below the screen rises in once as it scrolls into view.
     Only this script ever hides anything, only below the first screen, never under reduced motion; the hero and the
     [data-moment] sections keep their own motion. Looks are in site.css (.nav.stuck, .mi). */
  var nav = doc.querySelector('.nav');
  if (nav && window.IntersectionObserver) {
    var mark = doc.createElement('i');
    mark.setAttribute('aria-hidden', 'true'); mark.style.cssText = 'position:absolute;top:0;height:8px;width:1px';
    doc.body.prepend(mark);
    new IntersectionObserver(function (e) { nav.classList.toggle('stuck', !e[0].isIntersecting); }).observe(mark);
  }
  if (window.IntersectionObserver && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var SPLIT = '.head, .feature, .designs, .timeline, .cols, .next';   // these move as their children, one after another
    var parts = [];
    doc.querySelectorAll('main > section:not(.hero):not([data-moment]) > .wrap, .closing .close-row').forEach(function (w) {
      Array.prototype.forEach.call(w.children, function (c) {
        if (c.matches(SPLIT)) parts.push.apply(parts, c.children); else parts.push(c);
        c.querySelectorAll('.estimate .rows > li').forEach(function (li) { li.classList.add('m-slide'); parts.push(li); });
      });
    });
    var fold = innerHeight;
    parts = parts.filter(function (el) { return el.getBoundingClientRect().top >= fold; });   // measured first, changed after
    var delay = function (i) { return Math.round(420 * (1 - Math.pow(0.84, i))); };   // gaps shrink, so a group moves as one wave
    var count = function (el) {   // "$1,000": counts up, then the exact text is put back
      var t = Array.prototype.find.call(el.childNodes, function (n) { return n.nodeType === 3 && /\d/.test(n.data); });
      var goal = t && Number(t.data.replace(/[^\d.]/g, ''));
      if (!goal || goal < 100) return;
      var end = t.data, span = doc.createElement('span'), t0 = performance.now();
      span.textContent = end; t.replaceWith(span);
      span.style.cssText = 'display:inline-block;min-width:' + span.offsetWidth + 'px';
      (function step(now) {
        var k = Math.min(1, (now - t0) / 1100), e = 1 - Math.pow(1 - k, 4);
        span.textContent = k === 1 ? end : end.replace(/[\d,]+(\.\d+)?/, Math.round(goal * e).toLocaleString('en-US'));
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    };
    var seen = new IntersectionObserver(function (list) {
      var i = 0;
      list.forEach(function (e) {
        if (!e.isIntersecting) return;
        parts.slice(0, parts.indexOf(e.target)).forEach(show);   // blocks a jump scrolled past appear at once
        seen.unobserve(e.target);
        e.target.style.setProperty('--d', delay(i++) + 'ms');
        e.target.classList.add('in');
        if (e.target.matches('.big-price, .amt')) count(e.target);
        e.target.querySelectorAll('.big-price, .rows > li > .amt').forEach(count);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    var show = function (el) { if (!el.classList.contains('in')) { seen.unobserve(el); el.classList.add('in', 'm-now'); } };
    parts.forEach(function (el) { el.classList.add('mi'); seen.observe(el); });
    doc.addEventListener('focusin', function (e) {   // tabbing into a block that has not played yet shows it at once
      for (var el = e.target.closest('.mi'); el; el = el.parentElement && el.parentElement.closest('.mi')) show(el);
    });
  }

  /* ---- work filter: All / Trades / Health & beauty, instant, the count read out */
  var chips = doc.querySelectorAll('[data-filter]');
  if (chips.length) {
    var cards = doc.querySelectorAll('[data-cat]'), status = doc.getElementById('filter-status');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.getAttribute('data-filter'), n = 0;
        chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        cards.forEach(function (card) {
          var show = f === 'all' || card.getAttribute('data-cat') === f;
          card.classList.remove('is-shown');
          if (show) { n++; if (card.hidden) { card.hidden = false; card.classList.add('is-shown'); } }
          else card.hidden = true;
        });
        if (status) status.textContent = 'Showing ' + n + ' of ' + cards.length + ' designs';
      });
    });
  }

  /* ---- clocks: the visitor's time beside Bengaluru's */
  var clocks = doc.querySelectorAll('[data-clock]');
  if (clocks.length && window.Intl) {
    var fmt = function (tz) { return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz }); };
    var off = function (tz, d) { return (new Date(d.toLocaleString('en-US', { timeZone: tz })) - new Date(d.toLocaleString('en-US', { timeZone: 'UTC' }))) / 36e5; };
    var tick = function () {
      var d = new Date(), you;
      try { you = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { you = 'America/New_York'; }
      clocks.forEach(function (c) {
        var y = c.querySelector('[data-t="you"]'), b = c.querySelector('[data-t="blr"]'), note = c.querySelector('[data-t="diff"]');
        if (y) y.textContent = fmt(you).format(d).toLowerCase();
        if (b) b.textContent = fmt('Asia/Kolkata').format(d).toLowerCase();
        c.querySelectorAll('[data-tz]').forEach(function (z) { z.textContent = fmt(z.getAttribute('data-tz')).format(d).toLowerCase(); });
        if (note) {
          var diff = off('Asia/Kolkata', d) - off(you, d);
          if (diff > 0) note.textContent = 'Bengaluru is ' + String(diff).replace('.5', '½') + ' hours ahead of you. Your morning is my evening, so your email is answered the same day you send it.';
          else if (diff === 0) note.textContent = 'You are on Bengaluru time too.';
        }
      });
    };
    try { tick(); setInterval(tick, 30000); } catch (e) { /* the written times stand */ }
  }

  /* ---- forms: check on submit, errors under their fields, then the browser posts to Web3Forms as written */
  doc.querySelectorAll('form[data-check]').forEach(function (form) {
    form.setAttribute('novalidate', '');
    var status = form.querySelector('[data-form-status]') || (form.id && doc.querySelector('[data-form-status="' + form.id + '"]'));
    var fields = function () { return Array.prototype.filter.call(form.elements, function (el) { return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName); }); };
    var msg = function (el) {
      var name = el.getAttribute('data-name') || 'this field';
      if (el.validity.valueMissing) return 'Write ' + name + '.';
      if (el.validity.typeMismatch && el.type === 'email') return 'Write an email address with an @, like name@business.com.';
      if (el.validity.typeMismatch && el.type === 'url') return 'Paste the whole link, starting with https://';
      return '';
    };
    var clear = function (el) {
      var err = doc.getElementById(el.id + '-err');
      if (err) err.textContent = '';
      el.removeAttribute('aria-invalid');
    };
    fields().forEach(function (el) {
      if (!el.id || el.type === 'hidden' || el.classList.contains('hp')) return;
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true' && el.checkValidity()) clear(el); });
    });
    form.addEventListener('submit', function (e) {
      var bad = [];
      fields().forEach(function (el) {
        if (!el.id || el.type === 'hidden' || el.classList.contains('hp')) return;
        var err = doc.getElementById(el.id + '-err');
        if (!el.checkValidity()) {
          bad.push(el);
          el.setAttribute('aria-invalid', 'true');
          if (err) err.textContent = msg(el);
        } else clear(el);
      });
      if (bad.length) {
        e.preventDefault();
        bad[0].focus();
        if (status) status.textContent = bad.length === 1 ? 'One field needs a fix.' : bad.length + ' fields need a fix.';
        return;
      }
      var btn = form.querySelector('[type="submit"]') || (form.id && doc.querySelector('[type="submit"][form="' + form.id + '"]'));
      setTimeout(function () { if (status) status.textContent = 'Sending…'; if (btn) btn.setAttribute('aria-disabled', 'true'); }, 300);
    });
  });
})();
