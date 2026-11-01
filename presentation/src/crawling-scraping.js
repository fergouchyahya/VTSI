/* Trace pédagogique exécutée sur trois pages en mémoire, sans requête réseau. */
(() => {
  const slide = document.querySelector('section[data-number="2"]');
  const trace = slide?.querySelector('.crawl-trace');
  if (!trace || location.search.includes('print-pdf')) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pages = {
    '/annonces': '<a href="/fiche/NC-001">Vinyles</a><a href="/fiche/NC-002">Météo</a><a href="/fiche/NC-001">Voir aussi</a>',
    '/fiche/NC-001': '<article data-id="NC-001"><h2>Vinyles</h2><span class="amount">420</span></article>',
    '/fiche/NC-002': '<article data-id="NC-002"><h2>Balise météo</h2><span class="amount">180</span></article>',
  };
  const queue = [];
  const seen = new Set();
  const rows = [];
  let url = null;
  let page = null;
  let stage = 0;
  let timer = null;
  let printStage = null;

  const play = trace.querySelector('[data-trace-play]');
  const next = trace.querySelector('[data-trace-next]');
  const reset = trace.querySelector('[data-trace-reset]');
  const output = trace.querySelector('[data-trace-rows]');
  const queueView = trace.querySelector('[data-trace-queue]');
  const source = trace.querySelector('[data-trace-html]');

  function visit() {
    url = queue.shift();
    seen.add(url);
    page = parse(pages[url]);
  }

  function parse(html) {
    return new DOMParser().parseFromString(html, 'text/html');
  }

  function enqueueLinks(sourcePage, pending, visited) {
    for (const link of sourcePage.querySelectorAll('a[href]')) {
      const target = link.getAttribute('href');
      if (Object.hasOwn(pages, target) && !visited.has(target) && !pending.includes(target)) {
        pending.push(target);
      }
    }
  }

  function extractListing(sourcePage) {
    const article = sourcePage.querySelector('article[data-id]');
    const title = sourcePage.querySelector('h2');
    const amount = sourcePage.querySelector('.amount');
    if (article && title && amount) {
      return { id: article.dataset.id, title: title.textContent, amount: Number(amount.textContent) };
    }
    return null;
  }

  function extract() {
    const row = extractListing(page);
    if (row) rows.push(row);
  }

  const steps = [
    { code: [1, 2], label: 'Préparer la file : une adresse de départ.', run: () => queue.push('/annonces') },
    { code: [3, 4, 5], label: 'Crawling : visiter l’index des annonces.', run: visit },
    { code: [6], label: 'Découvrir trois liens, garder deux URL distinctes.', run: () => enqueueLinks(page, queue, seen) },
    { code: [3, 4, 5], label: 'Crawling : prendre la première fiche dans la file.', run: visit },
    { code: [7, 8], label: 'Scraping : lire h2 et .amount, créer une première ligne.', run: extract },
    { code: [3, 4, 5], label: 'Crawling : visiter la seconde fiche, vider la file.', run: visit },
    { code: [7, 8], label: 'Scraping : extraire la seconde ligne. Parcours terminé.', run: extract },
  ];

  function render() {
    trace.dataset.step = String(stage);
    trace.dataset.playing = String(timer !== null);
    trace.querySelector('[data-trace-status]').textContent = `Étape ${stage + 1}/${steps.length} · ${steps[stage].label}`;
    trace.querySelector('[data-trace-visited]').textContent = `${seen.size} page${seen.size === 1 ? '' : 's'} visitée${seen.size === 1 ? '' : 's'}`;
    trace.querySelector('[data-trace-count]').textContent = `${rows.length} ligne${rows.length === 1 ? '' : 's'} extraite${rows.length === 1 ? '' : 's'}`;
    queueView.replaceChildren();
    for (const target of queue) {
      const token = document.createElement('span');
      token.textContent = target;
      queueView.append(token);
    }
    if (!queue.length) queueView.textContent = 'File vide';
    for (const node of trace.querySelectorAll('[data-trace-page]')) {
      const target = node.dataset.tracePage;
      node.classList.toggle('is-current', target === url);
      node.classList.toggle('is-visited', seen.has(target));
      node.querySelector('[data-page-state]').textContent = target === url ? 'EN LECTURE' : seen.has(target) ? 'VISITÉE' : 'À VISITER';
    }
    for (const edge of trace.querySelectorAll('[data-trace-edge]')) {
      edge.classList.toggle('is-discovered', stage >= 2);
      edge.classList.toggle('is-followed', seen.has(edge.dataset.traceEdge));
    }
    for (const line of trace.querySelectorAll('[data-code-line]')) {
      const active = steps[stage].code.includes(Number(line.dataset.codeLine));
      line.classList.toggle('is-active', active);
      if (active) line.setAttribute('aria-current', 'step');
      else line.removeAttribute('aria-current');
    }
    source.replaceChildren();
    const lines = url === '/annonces'
      ? ['<a href="/fiche/NC-001">…</a>', '<a href="/fiche/NC-002">…</a>', '<a href="/fiche/NC-001">…</a>']
      : page
        ? [`<h2>${page.querySelector('h2').textContent}</h2>`, `<span class="amount">${page.querySelector('.amount').textContent}</span>`]
        : ['La page apparaît après sa visite.'];
    for (const text of lines) {
      const line = document.createElement('span');
      line.textContent = text;
      line.classList.toggle('is-selected', [4, 6].includes(stage));
      source.append(line);
    }
    output.replaceChildren();
    for (const row of rows) {
      const tr = document.createElement('tr');
      tr.dataset.recordId = row.id;
      for (const value of [row.id, row.title, row.amount]) {
        const td = document.createElement('td');
        td.textContent = String(value);
        tr.append(td);
      }
      output.append(tr);
    }
    if (!rows.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 3;
      td.className = 'trace-empty';
      td.textContent = 'Aucune ligne avant l’extraction.';
      tr.append(td);
      output.append(tr);
    }
    next.disabled = stage === steps.length - 1;
    play.disabled = reducedMotion || stage === steps.length - 1;
    play.textContent = reducedMotion ? 'Mode pas à pas' : timer !== null ? 'Pause' : 'Lancer';
    play.setAttribute('aria-pressed', String(timer !== null));
    play.title = reducedMotion ? 'Mouvement réduit : utiliser Étape suivante.' : 'Lecture automatique de la trace';
  }

  function pause() {
    if (timer !== null) clearInterval(timer);
    timer = null;
    render();
  }

  function advance() {
    if (stage >= steps.length - 1) return;
    steps[++stage].run();
    if (stage === steps.length - 1) pause();
    else render();
  }

  function restart(target = 0) {
    if (timer !== null) clearInterval(timer);
    timer = null;
    queue.length = 0;
    seen.clear();
    rows.length = 0;
    url = null;
    page = null;
    stage = 0;
    steps[0].run();
    while (stage < target) steps[++stage].run();
    render();
  }

  play.addEventListener('click', () => {
    if (timer !== null) return pause();
    if (reducedMotion || stage === steps.length - 1) return;
    timer = setInterval(advance, 1800);
    render();
  });
  next.addEventListener('click', () => { pause(); advance(); });
  reset.addEventListener('click', () => restart());
  // Reveal associe Espace à la slide suivante ; préserver l’activation native des boutons.
  trace.querySelector('.trace-controls').addEventListener('keydown', event => {
    if (event.target instanceof HTMLButtonElement && [' ', 'Enter'].includes(event.key)) {
      event.stopPropagation();
    }
  });
  Reveal.on('slidechanged', event => { if (event.currentSlide !== slide) pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('beforeprint', () => { printStage = stage; restart(steps.length - 1); });
  window.addEventListener('afterprint', () => { if (printStage !== null) restart(printStage); printStage = null; });
  restart();
})();
