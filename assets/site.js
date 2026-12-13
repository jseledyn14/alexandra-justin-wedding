// Single source of truth for the page list. The header tabs are built from this, so adding / renaming / reordering a page is a one-line change here.
const PAGES = [
  { "id": "events",   "title": "Itinerary",            "tab": "Itinerary", "kicker": "the plan, day by day" },
  { "id": "stay",     "title": "Accommodations",       "tab": "Stay",      "kicker": "our wedding-week hotel" },
  { "id": "travel",   "title": "Travel",               "tab": "Travel",    "kicker": "getting to Barcelona" },
  { "id": "map",      "title": "Barcelona Handbook",   "tab": "Handbook",  "kicker": "the map, and the city" },
  { "id": "qa",       "title": "Queries and Answers",  "tab": "Q & A",     "kicker": "dress codes and the rest" },
  { "id": "registry", "title": "Registry",             "tab": "Registry",  "kicker": "a note on gifts" },
  { "id": "rsvp",     "title": "RSVP",                 "tab": "RSVP",      "kicker": "let us know" }
];

const iconSvg = (inner) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

// fake page numbers for the contents, like a printed book
const PAGE_NO = { events: 3, stay: 9, travel: 15, map: 21, qa: 29, registry: 35, rsvp: 39 };
const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X'];

(function renderBook() {
  const nav = document.getElementById('sidebar');
  const cur = document.body.dataset.page;
  const pages = document.querySelectorAll('.text-page, .chapter-panel');
  const small = matchMedia('(max-width:1100px)').matches;
  const host = (small && document.querySelector('.spread')) || document.querySelector('[data-tabs]') || pages[pages.length - 1];
  // thumb-index tabs on the fore-edge of the page
  if (nav && host) {
    nav.className = 'thumbs';
    nav.setAttribute('aria-label', 'Sections');
    const tabs = [{ id: '', tab: 'Contents' }].concat(PAGES.map((p, i) => ({ ...p, n: ROMAN[i] })));
    nav.innerHTML = `<ul>${tabs.map(p => { const on = (p.id || 'home') === cur;
      return `<li><a href="/${p.id ? p.id + '/' : ''}" class="${on ? 'active' : ''}"${on ? ' aria-current="page"' : ''}>${p.n ? `<span class="n">${p.n}</span>` : ''}${p.tab || p.title}</a></li>`; }).join('')}</ul>`;
    host.prepend(nav);
    const a = nav.querySelector('a.active'), ul = nav.querySelector('ul');
    if (a && ul.scrollWidth > ul.clientWidth) ul.scrollLeft = a.offsetLeft - ul.clientWidth / 2 + a.clientWidth / 2;
  }
  // running head and folio on each page
  const me = PAGES.find(p => p.id === cur);
  pages.forEach((pg, i) => {
    const rh = document.createElement('div'); rh.className = 'runhead';
    rh.innerHTML = `<a href="/">Alexandra &amp; Justin</a><span>${me ? me.title : 'Contents'}</span>`;
    pg.prepend(rh);
    const fo = document.createElement('div'); fo.className = 'folio';
    fo.textContent = me ? PAGE_NO[me.id] : 'i';
    pg.append(fo);
  });
  // the contents list on the opening page
  const toc = document.getElementById('toc');
  if (toc) toc.innerHTML = PAGES.map((p, i) => `<li><a href="/${p.id}/"><span class="t">${p.title}</span><span class="dots"></span><span class="pg">${PAGE_NO[p.id]}</span></a></li>`).join('');
})();
