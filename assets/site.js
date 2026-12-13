// Single source of truth for the page list. The header tabs are built from this, so adding / renaming / reordering a page is a one-line change here.
const PAGES = [
  {
    "id": "events",
    "num": "I",
    "title": "Events",
    "kicker": "the plan",
    "icon": "<path d=\"M12 4v6l4 2\"/><circle cx=\"12\" cy=\"12\" r=\"8.5\"/>"
  },
  {
    "id": "map",
    "num": "II",
    "title": "The Map",
    "kicker": "where it all happens",
    "icon": "<path d=\"M4 6.5l5-2 6 2 5-2v13l-5 2-6-2-5 2z\"/><path d=\"M9 4.5v13M15 6.5v13\"/>"
  },
  {
    "id": "stay",
    "num": "III",
    "title": "Stay",
    "kicker": "where to stay",
    "icon": "<path d=\"M4 20v-9a2 2 0 0 1 2-2h5v6\"/><path d=\"M4 15h16v5\"/><path d=\"M11 9a3 3 0 0 1 3-3h4a2 2 0 0 1 2 2v3\"/><circle cx=\"7.5\" cy=\"12.5\" r=\"1\"/>"
  },
  {
    "id": "travel",
    "num": "IV",
    "title": "Travel",
    "kicker": "getting there",
    "icon": "<path d=\"M12 3l1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8L12 3Z\"/>"
  },
  {
    "id": "style",
    "num": "V",
    "title": "Dress & Style",
    "kicker": "what to wear",
    "icon": "<path d=\"M12 7a2 2 0 1 1 2 2c-1.2.4-2 1-2 2v1\"/><path d=\"M12 12L3.5 17.5a1 1 0 0 0 .6 1.8h15.8a1 1 0 0 0 .6-1.8z\"/>"
  },
  {
    "id": "qa",
    "num": "VI",
    "title": "Questions & Answers",
    "tab": "Q & A",
    "kicker": "good to know",
    "icon": "<path d=\"M12 17.5v.01\"/><path d=\"M9 9.3a3 3 0 1 1 4.2 2.7c-1 .5-1.2 1-1.2 2\"/><circle cx=\"12\" cy=\"12\" r=\"8.5\"/>"
  },
  {
    "id": "rsvp",
    "num": "VII",
    "title": "RSVP",
    "kicker": "let us know",
    "icon": "<rect x=\"3.5\" y=\"6\" width=\"17\" height=\"12.5\" rx=\"0.5\"/><path d=\"M3.5 6.5 12 13l8.5-6.5\"/><circle cx=\"17.5\" cy=\"16\" r=\"2.6\"/><path d=\"M16.4 16 17.2 16.8 18.7 15.2\"/>"
  },
  {
    "id": "registry",
    "num": "VIII",
    "title": "Registry",
    "kicker": "a note on gifts",
    "icon": "<rect x=\"4\" y=\"9\" width=\"16\" height=\"4\" rx=\"0.5\"/><rect x=\"5\" y=\"13\" width=\"14\" height=\"7\" rx=\"0.5\"/><path d=\"M12 9v11\"/><path d=\"M12 9C10.5 5.5 6 6 6 8.5S9.5 9 12 9Z\"/><path d=\"M12 9c1.5-3.5 6-3 6-0.5S14.5 9 12 9Z\"/>"
  }
];

const iconSvg = (inner) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

(function renderHeader() {
  const nav = document.getElementById('sidebar');   // the header element on every page
  if (!nav) return;
  nav.className = 'topnav';
  nav.setAttribute('aria-label', 'Site');
  const cur = document.body.dataset.page;
  const tabs = [{ id: '', title: 'Home', tab: 'Home' }].concat(PAGES);
  nav.innerHTML = `
    <a class="brand" href="/">Alexandra &amp; Justin</a>
    <div class="place">Barcelona · September 2027</div>
    <ul class="tabs">
      ${tabs.map(p => { const on = (p.id || 'home') === cur;
        return `<li><a href="/${p.id ? p.id + '/' : ''}" class="${on ? 'active' : ''}"${on ? ' aria-current="page"' : ''}>${p.tab || p.title}</a></li>`; }).join('')}
    </ul>`;
  const a = nav.querySelector('.tabs a.active'), ul = nav.querySelector('.tabs');
  if (a && ul.scrollWidth > ul.clientWidth) ul.scrollLeft = a.offsetLeft - ul.clientWidth / 2 + a.clientWidth / 2;
})();
