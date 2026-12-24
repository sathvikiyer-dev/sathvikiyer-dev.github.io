(function () {
  var d = document, root = d.documentElement, $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  root.classList.add('js');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Phone menu: close with Escape, a tap outside, or a link.
  var menu = $('.menu');
  if (menu) {
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
    d.addEventListener('click', function (e) { if (menu.open && (!menu.contains(e.target) || e.target.closest('a'))) menu.open = false; });
  }

  // The sample pages scroll inside their windows as this page scrolls.
  var wins = $$('.win');
  if (wins.length && !still) {
    var queued = false, move = function () {
      queued = false;
      wins.forEach(function (w) {
        var r = w.getBoundingClientRect(), img = $('img', w);
        if (r.bottom < 0 || r.top > innerHeight) return;
        var start = Math.min(w.offsetTop, innerHeight * 0.72), p = Math.max(0, Math.min(1, (start - r.top) / (start + r.height)));
        img.style.transform = 'translate3d(0,' + -Math.round(p * Math.max(0, img.offsetHeight + (parseFloat(getComputedStyle(img).marginTop) || 0) - r.height)) + 'px,0)';
      });
    }, ask = function () { if (!queued) { queued = true; requestAnimationFrame(move); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); 
  }

  // Reveals, once each. Nothing is hidden unless it is still below the screen.
  if ('IntersectionObserver' in window && !still) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
    $$('.piece,.week').forEach(function (el) { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('wait'); io.observe(el); } });
  }

  // "Put your name on it": the two first screens, rewritten as you type.
  var ask2 = $('#try');
  if (ask2) {
    var n = $('#n'), c = $('#c'), t = $('#t'), open = $('#open');
    var base = { med_spas: ['Wrenfield Aesthetics', 'Round Rock'], roofers: ['Kettleman Roofing', 'Round Rock'] };
    var ruler = d.createElement('canvas').getContext('2d');
    var fit = function (e, text) { // each blank is as wide as what's in it
      var s = getComputedStyle(e); ruler.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily;
      e.style.width = Math.ceil(ruler.measureText(text).width * 0.97 + parseFloat(s.fontSize) * (e === t ? 0.8 : 0.25)) + 'px';
    };
    var draw = function () {
      fit(n, n.value || n.placeholder); fit(c, c.value || c.placeholder); fit(t, t.options[t.selectedIndex].text);
      var k = t.value, name = n.value.trim(), city = c.value.trim();
      $$('[data-pv]').forEach(function (p) {
        var b = base[p.getAttribute('data-pv')], on = p.getAttribute('data-pv') === k;
        p.toggleAttribute('data-off', !on);
        $$('[data-n]', p).forEach(function (e) { e.textContent = name || b[0]; });
        $$('[data-c]', p).forEach(function (e) { e.textContent = city || b[1]; });
      });
      var q = '?n=' + k + (name ? '&b=' + encodeURIComponent(name) : '') + (city ? '&c=' + encodeURIComponent(city) : '') + '&a=Symmy%20Tech';
      open.href = 'https://symmytech.online/go/' + q;
      open.textContent = name ? 'Open the whole site with your name' : 'Open the whole site';
    };
    [n, c, t].forEach(function (e) { e.addEventListener('input', draw); e.addEventListener('change', draw); });
    ask2.addEventListener('submit', function (e) { e.preventDefault(); $('.pv').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); if (d.activeElement) d.activeElement.blur(); });
    draw(); if (d.fonts) d.fonts.ready.then(draw); addEventListener('resize', draw);
    // Carry the name down to the request form.
    var fb = $('#f-business'); if (fb) n.addEventListener('change', function () { if (!fb.value || fb.dataset.auto) { fb.value = n.value; fb.dataset.auto = 1; } });
  }

  // The two clocks in the "who" line. Without the script the sentence still reads whole.
  var here = $('[data-here]'), you = $('[data-you]');
  if (here && window.Intl) {
    var clock = function (z) { return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: z }).format(new Date()).toLowerCase(); };
    var tick = function () {
      try {
        var mine = clock('Asia/Kolkata'), yours = clock(undefined);
        here.innerHTML = 'It’s <time>' + mine + '</time> here in Bengaluru, India' + (mine === yours ? '.' : ' and <time>' + yours + '</time> where you are.');
      } catch (e) { /* keep the written line */ }
    };
    tick(); setInterval(tick, 20000);
  }

  // Forms: say what is missing under the field, then let the browser post as written.
  $$('form[data-check]').forEach(function (f) {
    f.noValidate = true;
    var status = $('[role=status]', f), fields = $$('input,textarea,select', f).filter(function (e) { return e.id; });
    var msg = function (e) {
      if (e.validity.valueMissing) return 'Please add ' + (e.dataset.name || 'this') + '.';
      if (e.validity.typeMismatch) return e.type === 'email' ? 'That email needs an @, like name@business.com.' : 'Paste the whole link, starting with https://';
      return '';
    };
    var mark = function (e) {
      var err = d.getElementById(e.id + '-err'), bad = !e.checkValidity();
      if (bad) e.setAttribute('aria-invalid', 'true'); else e.removeAttribute('aria-invalid');
      if (err) err.textContent = bad ? msg(e) : '';
      return bad;
    };
    fields.forEach(function (e) { e.addEventListener('input', function () { if (e.getAttribute('aria-invalid')) mark(e); }); });
    f.addEventListener('submit', function (ev) {
      var bad = fields.filter(mark);
      if (bad.length) { ev.preventDefault(); bad[0].focus(); status.textContent = bad.length === 1 ? 'One field needs a fix.' : bad.length + ' fields need a fix.'; return; }
      if (root.hasAttribute('data-preview')) { ev.preventDefault(); status.textContent = 'This is a preview, so nothing was sent. On the live site this goes to your inbox.'; return; }
      status.textContent = 'Sending…';
    });
  });
})();
