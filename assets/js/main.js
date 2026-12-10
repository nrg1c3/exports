// NRG Exports — mobile menu, gentle reveal, enquiry form. The site works without it
// except for sending the form.
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');

  // mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    var close = function () { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  // reveal
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());

  // enquiry form -> api.nrg-egypt.com
  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = form.querySelector('.form-status');
  var submit = form.querySelector('button[type="submit"]');
  var T = {
    sending: 'Sending…',
    ok: 'Thanks. We received your enquiry and will get back to you.',
    name: 'Please enter your name (at least 2 letters).',
    email: 'Please enter a valid email address.',
    product: 'Please choose a product category.',
    message: 'Please write a short message.',
    consent: 'Please agree to us using your name and email to reply.',
    too_many: 'Too many requests. Please try again shortly or message us on WhatsApp.',
    fail: 'Your message did not arrive. Try again or message us on WhatsApp.'
  };
  var say = function (msg, cls, wa) {
    status.textContent = msg;
    status.className = 'form-status ' + (cls || '');
    if (wa) {
      var a = document.createElement('a');
      a.href = 'https://wa.me/201093633343'; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'Open WhatsApp';
      status.appendChild(document.createTextNode(' '));
      status.appendChild(a);
    }
  };

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    if (f.name.value.trim().length < 2) { say(T.name, 'err'); f.name.focus(); return; }
    if (!f.email.checkValidity() || !f.email.value.trim()) { say(T.email, 'err'); f.email.focus(); return; }
    if (!f.product.value) { say(T.product, 'err'); f.product.focus(); return; }
    if (f.message.value.trim().length < 5) { say(T.message, 'err'); f.message.focus(); return; }
    if (!f.consent.checked) { say(T.consent, 'err'); f.consent.focus(); return; }

    var data = {
      site: 'exports',
      type: 'Agricultural export',
      lang: 'en',
      page: location.pathname,
      name: f.name.value.trim(),
      company: f.company.value.trim(),
      email: f.email.value.trim(),
      country: f.country.value.trim(),
      product: f.product.value,
      message: f.message.value.trim(),
      website: f.website.value
    };
    submit.disabled = true;
    say(T.sending);
    var ctrl = 'AbortController' in window ? new AbortController() : null;
    var timer = ctrl && setTimeout(function () { ctrl.abort(); }, 15000);
    fetch(form.getAttribute('data-endpoint'), {
      method: 'POST',
      signal: ctrl ? ctrl.signal : undefined,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (res && res.ok) { form.reset(); say(T.ok, 'ok'); }
      else {
        var k = res && res.error;
        say(T[k] || T.fail, 'err', !T[k] || k === 'too_many');
      }
    }).catch(function () { say(T.fail, 'err', true); })
      .then(function () { clearTimeout(timer); submit.disabled = false; });
  });
})();
