// Single source of truth for the page list. The header tabs are built from this, so adding / renaming / reordering a page is a one-line change here.
const PAGES = [
  { "id": "events",   "title": "Itinerary",            "tab": "Itinerary", "kicker": "the plan, day by day" },
  { "id": "stay",     "title": "Accommodations",       "tab": "Stay",      "kicker": "our wedding-week hotel" },
  { "id": "travel",   "title": "Travel",               "tab": "Travel",    "kicker": "getting to Barcelona" },
  { "id": "map",      "title": "Barcelona Handbook",   "tab": "Handbook",  "kicker": "the map, and the city" },
  { "id": "qa",       "title": "Queries and Answers",  "tab": "Q & A",     "kicker": "dress codes and the rest" },
  { "id": "registry", "title": "Registry",             "tab": "Registry",  "kicker": "a note on gifts" },
  { "id": "rsvp",     "title": "Rsvp",                 "tab": "Rsvp",      "kicker": "let us know" }
];

// Felix Titling has no lowercase, so 'Rsvp' is set as a capital R and small capitals
const label = t => t === 'Rsvp' ? 'R<span class="sc">svp</span>' : t;

const iconSvg = (inner) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

// fake page numbers for the contents, like a printed book
const PAGE_NO = { events: 3, stay: 9, travel: 15, map: 21, qa: 29, registry: 35, rsvp: 39 };
const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X'];

(function renderBook() {
  const nav = document.getElementById('sidebar');
  const cur = document.body.dataset.page;
  const small = matchMedia('(max-width:1100px)').matches;
  const host = small ? document.querySelector('.app-main') : document.body;
  // thumb-index tabs cut into the fore-edge of the book
  if (nav && cur === 'home') nav.remove();
  if (nav && host && cur !== 'home') {
    nav.className = 'thumbs';
    nav.setAttribute('aria-label', 'Sections');
    const tabs = [{ id: '', title: 'Table of Contents' }].concat(PAGES);
    nav.innerHTML = `<ul>${tabs.map(p => { const on = (p.id || 'home') === cur;
      return `<li><a href="/${p.id ? p.id + '/' : ''}" class="${on ? 'active' : ''}"${on ? ' aria-current="page"' : ''}>${label(p.title)}</a></li>`; }).join('')}</ul>`;
    host.prepend(nav);
    const place = () => {
      const sp = document.querySelector('.spread'); if (!sp || small) return;
      const r = sp.getBoundingClientRect(), gutter = innerWidth - r.right;
      nav.style.right = 'auto';
      nav.style.left = Math.round(r.right + (gutter - nav.offsetWidth) / 2) + 'px';
    };
    place(); addEventListener('resize', place);
    if (document.fonts) document.fonts.ready.then(place);
    const a = nav.querySelector('a.active'), ul = nav.querySelector('ul');
    if (a && ul.scrollWidth > ul.clientWidth) ul.scrollLeft = a.offsetLeft - ul.clientWidth / 2 + a.clientWidth / 2;
  }
  // phones: a sticky bar with the current section and a menu that drops down
  if (cur && cur !== 'home') {
    const tabs = [{ id: '', title: 'Table of Contents' }].concat(PAGES);
    const here = PAGES.find(p => p.id === cur);
    const bar = document.createElement('header');
    bar.className = 'mnav';
    bar.innerHTML = `<a class="mnav-home" href="/">A &amp; J</a><span class="mnav-here">${here ? label(here.title) : ''}</span>` +
      `<button class="mnav-btn" aria-expanded="false" aria-controls="mnav-list">Menu<span class="mnav-ico" aria-hidden="true"></span></button>` +
      `<nav class="mnav-sheet" id="mnav-list" aria-label="Sections"><ul>${tabs.map(p => { const on = (p.id || 'home') === cur;
        return `<li><a href="/${p.id ? p.id + '/' : ''}"${on ? ' class="active" aria-current="page"' : ''}>${label(p.title)}</a></li>`; }).join('')}</ul></nav>`;
    document.body.prepend(bar);
    const btn = bar.querySelector('.mnav-btn');
    const set = open => { bar.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); document.documentElement.classList.toggle('mnav-lock', open); };
    btn.onclick = () => set(!bar.classList.contains('open'));
    bar.querySelector('.mnav-sheet').addEventListener('click', e => { if (e.target === e.currentTarget) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }
  const toc = document.getElementById('toc');
  if (toc) toc.innerHTML = PAGES.map(p => `<li><a href="/${p.id}/">${label(p.title)}</a></li>`).join('');
})();

/* the page title sits in the top-left corner like a chapter head, on every page of the section */
(function runningHead() {
  const page = document.querySelector('.text-page'), h = page && page.querySelector('.flow > h1, .inner h1');
  if (!h) return;
  h.classList.add('chead'); h.innerHTML = `<span>${h.innerHTML}</span>`; page.prepend(h);
  // line it up with the text's left margin, whatever the screen
  const inner = page.querySelector('.inner');
  const align = () => { if (inner) h.style.left = parseFloat(getComputedStyle(inner).paddingLeft) + 'px'; };
  align(); addEventListener('resize', align);
})();

/* A book page doesn't scroll. Text flows into page-sized columns and you turn
   pages with the corner arrows, the arrow keys, or a swipe. */
(function paginate() {
  const page = document.querySelector('.text-page');
  if (!page || page.classList.contains('whole')) return;
  const inner = page.querySelector('.inner'), flow = page.querySelector('.flow');
  if (!flow) return;
  const bar = document.createElement('div'); bar.className = 'turn';
  bar.innerHTML = '<button class="prev"><span aria-hidden="true">&larr;</span> Previous</button><span class="pn"></span><button class="next">Next page <span aria-hidden="true">&rarr;</span></button>';
  page.append(bar);
  let n = 1, i = 0, step = 0;
  function layout() {
    const w = inner.clientWidth - parseFloat(getComputedStyle(inner).paddingLeft) - parseFloat(getComputedStyle(inner).paddingRight);
    const gap = 80;
    flow.style.width = w + 'px'; flow.style.columnWidth = w + 'px'; flow.style.columnGap = gap + 'px';
    step = w + gap;
    n = Math.max(1, Math.round((flow.scrollWidth + gap) / step));
    i = Math.min(i, n - 1); go(i, true);
  }
  function go(k, instant) {
    i = Math.max(0, Math.min(n - 1, k));
    flow.style.transition = instant ? 'none' : '';
    flow.style.transform = `translateX(${-i * step}px)`;
    bar.hidden = n < 2;
    bar.querySelector('.pn').textContent = `${i + 1} / ${n}`;
    bar.querySelector('.prev').disabled = i === 0; bar.querySelector('.next').disabled = i === n - 1;
  }
  bar.querySelector('.prev').onclick = () => go(i - 1);
  bar.querySelector('.next').onclick = () => go(i + 1);
  addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); });
  let x0 = null;
  page.addEventListener('touchstart', e => { x0 = e.touches[0].clientX }, { passive: true });
  page.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); x0 = null });
  addEventListener('resize', layout);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(layout);
  layout();
})();
