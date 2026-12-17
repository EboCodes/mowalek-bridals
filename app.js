(() => {
  const WHATSAPP = '2347048520538';
  const EMAIL = 'mowalekbridals@gmail.com';

  document.getElementById('year').textContent = new Date().getFullYear();

  // Entrance: each part rises once; anything at or above the fold always shows.
  const parts = [...document.querySelectorAll('.show')];
  const reveal = () => parts.forEach((el) => {
    if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight * 0.92) el.classList.add('in');
  });
  parts.forEach((el, i) => { el.style.transitionDelay = `${(i % 3) * 80}ms`; });
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; reveal(); }); } }, { passive: true });
  addEventListener('hashchange', reveal);
  addEventListener('resize', reveal);
  requestAnimationFrame(reveal);

  // Colour of the day: the section takes the chosen aso-ebi, and the enquiry carries it.
  const section = document.getElementById('colour');
  const swatches = [...document.querySelectorAll('.swatches [role="radio"]')];
  const nameOut = document.getElementById('colour-name');
  const formOut = document.getElementById('form-colour');
  let colour = 'Coral';

  function pick(btn, focus) {
    swatches.forEach((b) => {
      const on = b === btn;
      b.setAttribute('aria-checked', on);
      b.tabIndex = on ? 0 : -1;
    });
    if (focus) btn.focus();
    section.style.setProperty('--asoebi', btn.dataset.hex);
    section.style.setProperty('--asoebi-ink', btn.dataset.ink);
    colour = btn.dataset.name;
    nameOut.textContent = colour.toLowerCase();
    formOut.textContent = colour;
  }
  swatches.forEach((b, i) => {
    b.tabIndex = i === 0 ? 0 : -1;
    b.addEventListener('click', () => pick(b, false));
    b.addEventListener('keydown', (e) => {
      const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      pick(swatches[(i + dir + swatches.length) % swatches.length], true);
    });
  });

  // Enquiry: build one message, send it by WhatsApp or email.
  const form = document.getElementById('enquiry');
  const err = document.getElementById('form-error');
  const nameIn = document.getElementById('f-name');
  const dateIn = document.getElementById('f-date');
  const now = new Date();
  dateIn.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  function message() {
    const needs = [...form.querySelectorAll('.needs input:checked')].map((c) => c.value);
    const guests = document.getElementById('f-guests').value;
    const extra = document.getElementById('f-message').value.trim();
    const when = new Date(`${dateIn.value}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    return [
      `Hello Mowalek Bridals, my name is ${nameIn.value.trim()}.`,
      `Occasion: ${document.getElementById('f-event').value}`,
      `Date: ${when}`,
      guests ? `Guests: about ${guests}` : null,
      `Colour of the day: ${colour}`,
      needs.length ? `I need: ${needs.join(', ')}` : null,
      extra ? `\n${extra}` : null,
    ].filter(Boolean).join('\n');
  }

  function valid() {
    const problems = [];
    nameIn.setAttribute('aria-invalid', String(!nameIn.value.trim()));
    dateIn.setAttribute('aria-invalid', String(!dateIn.value || dateIn.value < dateIn.min));
    if (!nameIn.value.trim()) problems.push('your name');
    if (!dateIn.value || dateIn.value < dateIn.min) problems.push('a date from today onward');
    if (problems.length) {
      err.textContent = `Please add ${problems.join(' and ')}.`;
      err.hidden = false;
      (nameIn.value.trim() ? dateIn : nameIn).focus();
      return false;
    }
    err.hidden = true;
    return true;
  }

  document.getElementById('send-whatsapp').addEventListener('click', () => {
    if (!valid()) return;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message())}`, '_blank', 'noopener');
  });
  document.getElementById('send-email').addEventListener('click', () => {
    if (!valid()) return;
    const subject = encodeURIComponent(`Event enquiry: ${document.getElementById('f-event').value}, ${dateIn.value}`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${encodeURIComponent(message())}`;
  });
})();
