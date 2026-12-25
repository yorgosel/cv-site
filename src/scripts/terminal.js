// The page is complete without this file. It adds the working prompt.
(() => {
  const $ = (s) => document.querySelector(s);
  const form = $('#prompt'), input = $('#cmd'), log = $('#log'), session = $('#session');
  const main = $('#main');
  const ps = $('.ps').textContent;
  const sections = Object.fromEntries([...document.querySelectorAll('[data-cmd]')].map((s) => [s.dataset.cmd, s.cloneNode(true)]));
  const pdf = $('a[download]').getAttribute('href');
  const about = {
    about: 'Who I am', career: 'Timeline since 2001', work: 'Selected work and results',
    experience: 'Every role', skills: 'Tools and strengths', education: 'Degrees and certification',
    contact: 'Email and LinkedIn', pdf: 'Download the CV', theme: 'Switch colours: theme dark, theme blue, theme green', clear: 'Clear the screen', help: 'Show this list'
  };
  const alias = { whoami: 'about', ls: 'help', man: 'help', '?': 'help', cv: 'pdf', email: 'contact', history: 'career', cls: 'clear' };
  const names = Object.keys(about);
  const past = [];
  let at = 0;

  // Themes: the title bar icons and the "theme" command share setTheme.
  const root = document.documentElement;
  const buttons = [...document.querySelectorAll('[data-set]')];
  const themes = buttons.map((b) => b.dataset.set);
  function setTheme(name) {
    root.dataset.theme = themes.includes(name) ? name : 'blue';
    buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.set === root.dataset.theme));
    $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bar').trim();
  }
  buttons.forEach((b) => b.addEventListener('click', () => pick(b.dataset.set)));
  function pick(name) {
    setTheme(name);
    try { localStorage.setItem('theme', name); } catch { /* storage is blocked: the choice lasts until the page closes */ }
  }
  setTheme(root.dataset.theme);
  $('#themes').hidden = false;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  // Portrait: a block cursor types it one character at a time. Click it to finish early.
  const typingSeconds = 9;
  function typePortrait(box) {
    if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const layers = [...box.querySelectorAll('pre')];
    const text = layers.map((p) => p.textContent.split('\n'));
    const rows = Math.max(...text.map((t) => t.length));
    const cols = Math.max(...text.flat().map((l) => l.length));
    const cells = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (text.some((t) => (t[y]?.[x] ?? ' ') !== ' ')) cells.push([x, y]);
    const cursor = el('span', 'cursor');
    const clip = (v) => layers.forEach((p) => { p.style.clipPath = v; });
    let start = 0, over = false;
    clip('inset(0 0 100% 0)');
    box.append(cursor);
    const end = () => { over = true; clip(''); cursor.classList.add('done'); };
    const frame = (now) => {
      if (over || !box.isConnected) return;
      start ||= now;
      const n = Math.floor((now - start) / (typingSeconds * 1000) * cells.length);
      if (n >= cells.length) return end();
      const [x, y] = cells[n], w = box.clientWidth / cols, h = box.clientHeight / rows;
      const cx = x * w, top = y * h, low = top + h;
      clip(`polygon(0 0,100% 0,100% ${top}px,${cx}px ${top}px,${cx}px ${low}px,0 ${low}px)`);
      cursor.style.transform = `translate(${cx}px,${top}px)`;
      requestAnimationFrame(frame);
    };
    box.addEventListener('click', () => { if (!over) end(); }, { once: true });
    const seen = new IntersectionObserver((hits) => {
      if (!hits.some((h) => h.isIntersecting)) return;
      seen.disconnect();
      document.fonts.ready.then(() => requestAnimationFrame(frame));
    }, { threshold: 0.15 });
    seen.observe(box);
  }
  typePortrait($('.portrait'));

  function run(raw) {
    const typed = raw.trim();
    const word = typed.split(/\s+/)[0].toLowerCase();
    const name = alias[word] || word;
    if (name === 'clear') { session.hidden = true; log.replaceChildren(); main.scrollTop = 0; scrollTo(0, 0); return; }

    const out = el('section');
    const line = el('p', 'echo');
    line.append(el('span', 'ps', ps), ' ' + typed);
    out.append(line);

    if (sections[name]) {
      const copy = sections[name].cloneNode(true);
      copy.querySelector('h2').remove();
      copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
      if (name === 'career') copy.querySelectorAll('.lanes a').forEach((a) => a.replaceWith(...a.childNodes));
      out.append(...copy.childNodes);
    } else if (name === 'help') {
      const list = el('dl');
      names.forEach((n) => {
        const row = el('div'), dt = el('dt'), b = el('button', '', n);
        b.type = 'button';
        b.addEventListener('click', () => run(n));
        dt.append(b); row.append(dt, el('dd', '', about[n])); list.append(row);
      });
      out.append(list);
    } else if (name === 'pdf') {
      const a = el('a', '', pdf);
      a.href = pdf; a.download = '';
      const p = el('p'); p.append('Downloading ', a); out.append(p); a.click();
    } else if (name === 'theme') {
      const want = (typed.split(/\s+/)[1] || '').toLowerCase();
      if (themes.includes(want)) { pick(want); out.append(el('p', '', `Theme set to ${want}.`)); }
      else out.append(el('p', '', `Current theme: ${root.dataset.theme}. Type theme followed by ${themes.join(', ').replace(/, (\w+)$/, ' or $1')}.`));
    } else if (typed) {
      out.append(el('p', '', `zsh: command not found: ${typed.split(/\s+/)[0]}`), el('p', '', 'Type help to see the commands.'));
    }
    log.append(out);
    typePortrait(out.querySelector('.portrait'));
    out.scrollIntoView({ block: typed ? 'start' : 'nearest' });
  }

  // After "clear" the sections are hidden, so the menu prints the section instead.
  document.querySelectorAll('nav a').forEach((a) => a.addEventListener('click', (e) => {
    if (session.hidden) { e.preventDefault(); run(a.textContent.trim()); }
  }));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (input.value.trim()) past.push(input.value.trim());
    at = past.length;
    run(input.value);
    input.value = '';
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      at = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = past[at] || '';
    } else if (e.key === 'Tab' && !e.shiftKey && input.value) {
      const hits = names.filter((n) => n.startsWith(input.value.toLowerCase()));
      if (hits.length === 1 && hits[0] !== input.value) { e.preventDefault(); input.value = hits[0]; }
    } else if (e.ctrlKey && e.key === 'l') { e.preventDefault(); run('clear'); }
  });

  // On larger screens the content scrolls inside the window: let the wheel work outside it, and the keyboard work straight away.
  const framed = () => getComputedStyle(main).overflowY === 'auto';
  addEventListener('wheel', (e) => {
    if (framed() && !e.ctrlKey && !main.contains(e.target)) main.scrollBy({ top: e.deltaY * (e.deltaMode ? 24 : 1), behavior: 'instant' });
  }, { passive: true });
  if (framed() && document.activeElement === document.body) main.focus({ preventScroll: true });

  const size = () => {
    const cw = parseFloat(getComputedStyle(document.body).fontSize) * 0.602;
    $('#title').textContent = `yorgos — zsh — ${Math.floor($('#main').clientWidth / cw)}×${Math.floor(innerHeight / (cw * 2.6))}`;
  };
  addEventListener('resize', size);
  size();
  form.hidden = false;
})();
