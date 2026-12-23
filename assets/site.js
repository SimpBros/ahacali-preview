(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const hd = $('[data-hd]'), mb = $('[data-mb]');
  const onScroll = () => hd.classList.toggle('st', scrollY > 24); onScroll(); addEventListener('scroll', onScroll, { passive: true });
  const menu = o => { hd.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); $('em', mb).textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; };
  mb.addEventListener('click', () => menu(!hd.classList.contains('open')));
  $$('.nav a').forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && hd.classList.contains('open')) { menu(false); mb.focus(); } });
  matchMedia('(min-width:961px)').addEventListener('change', () => menu(false));

  const tabs = $$('[role=tab]');
  const pick = (i, f) => { tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; t.classList.toggle('past', n < i); $('#s' + n).classList.toggle('on', n === i); }); if (f) tabs[i].focus(); };
  if (tabs.length) pick(1);
  tabs.forEach((t, i) => { t.addEventListener('click', () => pick(i)); t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); } }); });
  $$('[data-stage]').forEach(a => a.addEventListener('click', () => { $('#stage').value = a.dataset.stage; setTimeout(() => $('#name').focus({ preventScroll: true }), 600); }));

  $$('[data-form]').forEach(f => {
    const err = $('.rf-e', f), btn = $('button', f), ok = f.parentElement.querySelector('.ok');
    const now = new Date(); $('#sale_date', f).min = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const msg = el => el.id === 'phone' ? (el.value.replace(/\D/g, '').length >= 10 ? '' : 'Enter a 10-digit phone number') : el.validity.valueMissing || (el.required && !el.value.trim()) ? { name: 'Enter your name', email: 'Enter your email', stage: 'Choose a stage' }[el.id] : el.validity.typeMismatch ? 'Check this email address' : el.validity.rangeUnderflow ? 'This date has passed' : '';
    const check = el => { const m = msg(el), p = el.closest('.f'); let s = $('.m', p); p.classList.toggle('bad', !!m); el.setAttribute('aria-invalid', !!m); if (m) { if (!s) { s = document.createElement('span'); s.className = 'm'; s.id = el.id + '-m'; p.append(s); el.setAttribute('aria-describedby', s.id); } s.textContent = m; } else if (s) { s.remove(); el.removeAttribute('aria-describedby'); } return !m; };
    const els = $$('.f input,.f select', f);
    els.forEach(el => { el.addEventListener('blur', () => el.value && check(el)); el.addEventListener('input', () => el.closest('.f').classList.contains('bad') && check(el)); });
    const finish = (h, p) => { const H = f.offsetHeight; f.hidden = true; ok.style.minHeight = Math.min(H, 560) + 'px'; $('h2', ok).textContent = h; $('p', ok).textContent = p; ok.hidden = false; ok.focus(); };
    f.addEventListener('submit', async e => {
      e.preventDefault(); err.hidden = true;
      const bad = els.filter(el => !check(el)); if (bad.length) { bad[0].focus(); return; }
      const first = $('#name', f).value.trim().split(/\s+/)[0];
      if ('preview' in f.dataset) return finish('Thank you, ' + first + '.', 'This is a preview of the website, so nothing was sent. On the live site, your request goes straight to our advisors and this message confirms it.');
      btn.disabled = true; $('span', btn).textContent = 'Sending';
      try {
        const r = await fetch(f.action, { method: 'POST', body: new FormData(f), headers: { 'X-Requested-With': 'fetch' } }); const j = await r.json();
        if (!r.ok || !j.ok) throw Error(j.message); finish('Thank you, ' + first + '.', 'Your request is with our advisors. We will contact you directly. If your sale date is close, keep your phone nearby and your notices to hand.');
      } catch { err.textContent = 'Your request did not go through. Please try again, or email info@ahacali.com.'; err.hidden = false; btn.disabled = false; $('span', btn).textContent = 'Request my case review'; }
    });
  });
})();
