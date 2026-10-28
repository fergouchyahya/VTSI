import './style.css';

type RecordRow = { id: string; titre: string; secteur: string; montant: number; date: string };
type Run = {
  raw_output?: string; run_id?: string; method: string; mode: string; layout: string; success: boolean; schema_valid: boolean;
  duration_ms: number; recorded_duration_ms?: number; correct: number; expected: number;
  extracted: number; records: RecordRow[]; errors: string[];
  provenance?: { model?: string; created_at?: string; source_sha256?: string; raw_response?: unknown; source_text?: string };
};
type HttpEvent = { id: number; at: string; client: string; status: number; decision: string; count: number; score: number; signals: string[]; run_id?: string };
type ScenarioName = 'reader' | 'monitor' | 'burst' | 'false-positive';
type ScenarioRun = { run_id: string; scenario: ScenarioName; duration_ms: number; requests: number; allowed: number; blocked: number; statuses: number[]; events: HttpEvent[]; mode: string; potential_false_positive: boolean };
type Operation = { run_id: string; kind: string; method?: string; scenario?: ScenarioName; status: string; phase: string; raw_output: string; messages: {ms: number; text: string}[]; events: HttpEvent[] };
type Snapshot = { operation: Operation | null; act: number; layout: string; reset_id: number; mode: string; busy: boolean; recording: boolean; totals: { requests: number; allowed: number; blocked: number }; events: HttpEvent[]; runs: Run[]; last_scenario: ScenarioRun | null };
const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const esc = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const stages = [
  { title: 'Lire une page stable.', objective: 'Retrouver les cinq annonces à partir des classes HTML.', question: 'Un sélecteur retrouve-t-il les bons champs ?', label: 'EXTRACTION', expected: '5 annonces exactes sur 5', next: 'Changer la structure →' },
  { title: 'Même sens. Autre structure.', objective: 'Comparer les anciens sélecteurs et une extraction IA sur les cinq mêmes annonces.', question: 'Que reste-t-il quand les classes disparaissent ?', label: 'ADAPTATION', expected: 'Comparer le résultat et le temps', next: 'Réguler les accès →' },
  { title: 'Décider qui peut passer.', objective: 'Tester une politique d’accès, puis observer son effet sur un seul trafic.', question: 'Une règle peut-elle aussi gêner un lecteur ?', label: 'PROTECTION', expected: 'Observer les vraies réponses HTTP', next: 'Terminer l’expérience →' },
];
const scenarios: Record<ScenarioName, { label: string; explanation: string; expected: string }> = {
  reader: { label: 'Lecteur ordinaire', explanation: 'Trois visites espacées, sous le seuil normal.', expected: 'Avec la protection normale : trois réponses 200.' },
  monitor: { label: 'Moniteur déclaré', explanation: 'Trois visites d’un robot accepté par la convention du laboratoire.', expected: 'L’exception déclarative autorise les trois visites.' },
  burst: { label: 'Scraper rapide', explanation: 'Neuf requêtes rapprochées vers la même archive.', expected: 'Avec la protection normale : cinq 200, puis quatre 429.' },
  'false-positive': { label: 'Faux positif', explanation: 'Trois visites d’un lecteur sous un seuil temporairement agressif.', expected: 'Une réponse 200, deux 429 ; la politique précédente est ensuite restaurée.' },
};
function chrome(stage: string) {
  return `<a class="skip" href="#main">Aller au contenu</a><header class="sitebar"><a href="/" class="name" aria-label="Accueil"><b>N</b><span>THE BEBOP PROTOCOL</span></a><span class="journey-position">${stage}</span><details class="journey-menu"><summary>Parcours <span aria-hidden="true">☰</span></summary><nav aria-label="Parcours de présentation"><a href="/">01 · Accueil</a><a href="/presentation/">02 · Présentation</a><a href="/archive">03 · NEON ARCHIVE</a><a href="/control">04 · Expérience</a><a href="/reports">Rapports et export</a></nav></details></header>`;
}
async function api<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(300000),
  });
  if (!response.ok) {
    const failure = await response.json().catch(() => ({ detail: 'Serveur inaccessible.' }));
    throw Error(typeof failure.detail === 'string' ? failure.detail : `Requête refusée (${response.status}).`);
  }
  return response.json();
}
function landing() {
  $('#app').innerHTML = chrome('01 / EN ATTENTE') + `<main id="main" class="landing"><div class="landing-copy"><p class="eyebrow">INFO5 · VEILLE TECHNOLOGIQUE / SESSION 042</p><h1>THE BEBOP<br><span>PROTOCOL</span></h1><p class="lead">L’intelligence extrait.<br>Qui décide de l’accès ?</p><a class="journey-cta start" href="/presentation/">Commencer la présentation <span aria-hidden="true">→</span></a><div class="credits">YAHYA FERGOUCH <span>×</span> MATTHIEU MULLER<br><small>POLYTECH GRENOBLE</small></div></div><div class="city" aria-hidden="true"><div class="city-halo"></div><img src="/presentation/assets/illustrations/neon-city.svg" alt=""><span class="city-coordinate mono">NEON CITY / 2071<br>TRANSMISSION EN ATTENTE <i class="standby-light"></i></span></div><footer class="landing-bottom"><span>EXTRACTION ≠ AUTORISATION</span><span>042 / THE VANISHING INDEX</span></footer></main>`;
}
let snapshot: Snapshot | undefined;
let busy = false;
let visibleAct = 0;
let visibleReset = -1;
let poll: ReturnType<typeof setTimeout>;
let renderedRuns = '';
let renderedScenario = '';
let selectedScenario: ScenarioName = 'reader';
let dismissedRun: string | undefined;
let outputView = 'table';
let liveSignature = '';
let lessonGeneration = -1;
let ignoredOperationRun: string | undefined;
let pinnedOutputRun: string | undefined;
function notice(message: string, bad = false) {
  $('#notice').textContent = message;
  $('#notice').className = bad ? 'notice error' : 'notice';
}
function controls() {
  const locked = busy || !!snapshot?.busy;
  document.querySelectorAll<HTMLButtonElement | HTMLSelectElement>('[data-action]').forEach(control => { control.disabled = locked; });
  $('#previous').toggleAttribute('disabled', locked || visibleAct <= 1);
  if (visibleAct) $<HTMLSelectElement>('#act-jump').value = String(visibleAct);
  $('#experiment').setAttribute('aria-busy', String(locked));
  $('#pending').hidden = !locked;
  document.querySelectorAll<HTMLAnchorElement>('.sitebar a, .control a').forEach(a => a.setAttribute('aria-disabled', String(locked)));
}
async function action(operation: () => Promise<void>) {
  if (busy || snapshot?.busy) return;
  busy = true; controls();
  try { await operation(); await refresh(); }
  catch (error) { notice(error instanceof Error ? error.message : 'Erreur locale.', true); }
  finally { busy = false; controls(); }
}
async function prepare(act: number) {
  await api('/api/prepare', { act });
  notice(`Étape ${act} prête. Les résultats précédents restent dans l’historique des requêtes.`);
}
function dashboard() {
  $('#app').innerHTML = chrome('04 / EXPÉRIENCE') + `<main id="main" class="control"><header class="control-heading"><div><p class="eyebrow">CASE FILE 042 / THE VANISHING INDEX</p><h1>L’INDEX QUI S’EFFACE</h1></div><div class="heading-actions"><span id="server-status" class="mono">Connexion…</span><button data-action id="reset" class="quiet">Réinitialiser</button></div></header><nav class="step-nav" aria-label="Étapes de l’expérience"><button data-action id="previous" class="quiet">← Précédent</button><div class="step-position"><span id="step-count" class="eyebrow">ÉTAPE 1 / 3</span><span class="step-track" aria-hidden="true"><i></i><i></i><i></i></span><label class="jump-label">Aller à <select id="act-jump" data-action aria-label="Choisir une étape">${stages.map((s, i) => `<option value="${i + 1}">${i + 1} · ${s.label}</option>`).join('')}</select></label></div><button data-action id="next" class="journey-cta">Changer la structure →</button></nav><section id="experiment" aria-busy="false"></section><div id="pending" class="pending" hidden role="status"><span class="spinner" aria-hidden="true"></span>Exécution en cours. Attendez le résultat avant de changer d’étape.</div><div id="notice" class="notice" role="status">Connexion au laboratoire…</div><footer class="step-footer"><a href="/archive">← Revoir NEON ARCHIVE</a></footer></main>`;
  $('#previous').onclick = () => action(() => prepare(visibleAct - 1));
  $('#next').onclick = () => {
    if (visibleAct < 3) void action(() => prepare(visibleAct + 1));
    else location.href = '/reports';
  };
  $('#act-jump').onchange = () => {
    const act = Number($<HTMLSelectElement>('#act-jump').value);
    void action(() => prepare(act));
  };
  $('#reset').onclick = () => action(async () => { await api('/api/reset', {}); notice('État réinitialisé. Commencez par l’extraction classique.'); });
  $('#app').addEventListener('click', event => {
    const link = (event.target as Element).closest('a');
    if ((busy || snapshot?.busy) && link && !link.classList.contains('skip')) event.preventDefault();
  });
  void startDashboard();
}
async function startDashboard() {
  if (new URLSearchParams(location.search).get('start') === '1') {
    busy = true; controls();
    try {
      await api('/api/reset', {});
      history.replaceState(null, '', '/control');
    } catch (error) { notice(error instanceof Error ? error.message : 'Préparation impossible.', true); }
    finally { busy = false; }
  }
  await refresh();
}
function detailsMarkup() {
  return `<details id="technical-details" class="technical-details"><summary>Détails · source, réponse et mesures</summary><div class="details-content"><div id="technical-output"></div><details id="source-details"><summary>Voir le HTML et la page source</summary><div id="source-content"></div></details><p><a href="/reports">Consulter l’historique complet et exporter →</a></p></div></details>`;
}
function showAct(fresh: Snapshot) {
  visibleAct = fresh.act; visibleReset = fresh.reset_id;
  renderedRuns = ''; renderedScenario = ''; dismissedRun = undefined; liveSignature = ''; outputView = fresh.operation?.status === 'running' ? 'raw' : 'table'; ignoredOperationRun = undefined; pinnedOutputRun = undefined;
  selectedScenario = fresh.last_scenario?.scenario ?? 'reader';
  const stage = stages[visibleAct - 1];
  $('#step-count').textContent = `ÉTAPE ${visibleAct} / 3 · ${stage.label}`;
  document.querySelectorAll('.step-track i').forEach((node, i) => node.classList.toggle('active', i < visibleAct));
  $<HTMLSelectElement>('#act-jump').value = String(visibleAct);
  $('#next').textContent = stage.next;
  $('#experiment').innerHTML = `<div class="experiment-intro"><p class="eyebrow">${stage.question}</p><h2>${stage.title}</h2><p>${stage.objective}</p></div><section class="panel experiment-panel ${visibleAct === 3 ? 'defense-panel' : ''}"><div class="windowbar"><span>${visibleAct === 3 ? 'THE GATEKEEPER / ACCÈS' : 'THE RUNNER / EXTRACTION'}</span><span>${visibleAct === 2 ? 'DOM V2' : visibleAct === 1 ? 'DOM V1' : 'HTTP / FENÊTRE 2 S'}</span></div><div class="pane-content">${visibleAct < 3 ? extractionMarkup() : defenseMarkup()}</div></section>${detailsMarkup()}`;
  $('#technical-details').ontoggle = () => {
    if ($<HTMLDetailsElement>('#technical-details').open) updateTechnical();
  };
  $('#source-details').ontoggle = async () => {
    if (!$<HTMLDetailsElement>('#source-details').open || $('#source-content').childElementCount) return;
    const container = $('#source-content');
    const generation = visibleReset;
    container.textContent = 'Chargement de la source…';
    try {
      const response = await fetch('/lab/archive');
      const html = await response.text();
      if (generation !== visibleReset || !container.isConnected) return;
      container.innerHTML = `<iframe title="Page NEON ARCHIVE actuellement servie" sandbox="allow-same-origin" src="/lab/archive"></iframe><pre>${esc(html)}</pre>`;
    } catch { container.textContent = 'Source indisponible. Vérifiez le serveur local.'; }
  };
  bindOutputViews();
  if (visibleAct === 2) {
    $('#show-code').onclick = () => setLessonView('code');
    $('#show-run').onclick = () => setLessonView('run');
    $('#review-code').onclick = () => setLessonView('code');
    $('#explain-next').onclick = () => setLessonView('run');
    setLessonView(fresh.runs.length || fresh.operation ? 'run' : 'code');
    void loadExplanation(visibleReset);
  }
  if (visibleAct < 3) {
    for (const [id, method] of [['run-classical', 'classical'], ['run-ai', 'ai'], ['backup', 'recorded']]) {
      const button = document.getElementById(id);
      if (button) button.onclick = () => action(async () => {
        startOutput();
        notice(method === 'ai' ? 'Réception de la sortie réelle du modèle. La validation attend la réponse complète.' : method === 'recorded' ? 'Relecture et vérification de la capture réelle…' : 'Lecture HTTP et extraction en cours…');
        const result = await api<Run>('/api/run', { method });
        notice(result.success ? `${result.correct}/${result.expected} annonces exactes · ${result.duration_ms} ms${result.mode === 'enregistrement' ? ' de relecture ; inférence enregistrée signalée ci-dessus' : ''}.` : result.errors[0] ?? 'Extraction incomplète.', !result.success);
      });
    }
    if (visibleAct === 2) void checkModel(visibleReset);
  } else {
    $<HTMLSelectElement>('#scenario').value = selectedScenario;
    updateScenarioDescription();
    $('#scenario').onchange = () => {
      selectedScenario = $<HTMLSelectElement>('#scenario').value as ScenarioName;
      dismissedRun = snapshot?.last_scenario?.run_id;
      liveSignature = ''; renderedScenario = ''; renderScenario(); updateScenarioDescription(); $('#live-console').hidden = true; setOutputView('table');
      notice('Nouvel essai sélectionné. Lancez-le pour afficher ses propres mesures.');
    };
    $('#run-scenario').onclick = () => action(async () => {
      dismissedRun = snapshot?.last_scenario?.run_id;
      renderedScenario = ''; renderScenario();
      startOutput();
      notice(`${scenarios[selectedScenario].label} : requêtes réelles en cours…`);
      const result = await api<ScenarioRun>('/api/scenario', { scenario: selectedScenario });
      notice(result.potential_false_positive ? 'Faux positif observé : le lecteur a été limité. Politique précédente restaurée.' : `Essai terminé : ${result.allowed} réponses 200 et ${result.blocked} réponses 429.`);
    });
    $('#protection').onclick = () => action(async () => {
      await api('/api/policy', { mode: snapshot?.mode === 'off' ? 'protect' : 'off' });
      dismissedRun = snapshot?.last_scenario?.run_id;
      renderedScenario = ''; renderScenario();
      notice('Politique mise à jour. Relancez l’essai pour en mesurer l’effet.');
    });
    $('#policy').onchange = () => action(async () => {
      await api('/api/policy', { mode: $<HTMLSelectElement>('#policy').value });
      dismissedRun = snapshot?.last_scenario?.run_id;
      renderedScenario = ''; renderScenario();
      notice('Politique modifiée. Relancez l’essai pour comparer son effet.');
    });
  }
  notice(`Étape ${visibleAct} prête. ${stage.expected}.`);
}
function outputMarkup() {
  return `<div class="output-switch" role="group" aria-label="Affichage du résultat"><button id="table-view" data-output-view="table" aria-pressed="true">Tableaux et mesures</button><button id="raw-view" data-output-view="raw" aria-pressed="false">Sortie brute en direct</button></div><section id="live-console" class="live-console" hidden><header><h3>Sortie réelle de l’expérience</h3><span id="live-state" class="mono">EN ATTENTE</span></header><p id="live-caption"></p><ol id="live-journal" aria-label="Journal de l’exécution"></ol><pre id="live-output" tabindex="0">Lancez une expérience pour voir sa sortie réelle.</pre><p class="micro" id="live-verdict"></p></section>`;
}
function extractionMarkup() {
  return `${visibleAct === 2 ? `<nav class="lesson-nav" aria-label="Comprendre puis expérimenter"><button data-action id="show-code">1 · Le changement HTML</button><button data-action id="show-run">2 · Tester et lire la sortie</button></nav><section id="code-lesson"><div class="code-comparison" id="code-comparison">Chargement des extraits…</div><p class="code-reason"><strong>Pourquoi le parseur échoue :</strong> il cherche <code>article.listing</code> puis <code>.title</code>. En v2, ces balises et classes n’existent plus. Le texte des annonces reste identique. On pourrait aussi corriger les sélecteurs manuellement.</p><p class="code-reason"><strong>Comment l’IA aborde le changement :</strong> elle reçoit le texte nettoyé et le schéma. Elle associe « Rétribution en crédits » au champ <code>montant</code>, puis le programme valide le JSON et compare les cinq annonces. Cette réussite n’est pas garantie sur d’autres pages.</p><details><summary>Voir le vrai code Python et le texte envoyé à l’IA</summary><pre id="parser-code"></pre><pre id="ai-input"></pre></details><button data-action class="primary" id="explain-next">J’ai compris, tester →</button></section><div id="execution-view">` : ''}<div class="experiment-toolbar"><button data-action class="primary" id="run-classical">${visibleAct === 2 ? 'Tester les anciens sélecteurs' : 'Lancer le scraper classique'}</button>${visibleAct === 2 ? '<button data-action class="ai" id="run-ai">Lancer l’IA locale</button><button data-action class="quiet" id="backup">Mode secours</button><button id="review-code" data-action class="quiet">Revoir le HTML</button><p id="model-state" class="micro">Vérification du modèle local…</p>' : '<p class="toolbar-hint">HTML → sélecteurs → champs vérifiés</p>'}</div><div id="extraction-results" class="extraction-results ${visibleAct === 2 ? 'comparison' : ''}"></div>${outputMarkup()}${visibleAct === 2 ? '</div>' : ''}`;
}
function defenseMarkup() {
  return `<div class="defense-controls"><label>Trafic à tester<select id="scenario" data-action>${Object.entries(scenarios).map(([key, value]) => `<option value="${key}">${value.label}</option>`).join('')}</select></label><button data-action class="primary" id="run-scenario">Lancer cet essai</button><div class="protection-control"><span id="policy-state" class="policy-badge"></span><button data-action class="quiet" id="protection">Activer la protection</button></div></div><p id="scenario-description" class="scenario-description"></p><div id="scenario-results"></div>${outputMarkup()}<details class="policy-details"><summary>Ajuster la politique</summary><label>Politique appliquée <select id="policy" data-action><option value="off">Désactivée</option><option value="observe">Observation</option><option value="protect">5 requêtes / 2 s</option><option value="aggressive">1 requête / 2 s</option></select></label><p class="micro">Observer : signaler les dépassements tout en servant les pages (HTTP 200). Protéger : répondre 429 au-delà du seuil. Score à règles, sans apprentissage ; exception déclarative du moniteur.</p></details>`;
}
function updateScenarioDescription() {
  const selected = scenarios[selectedScenario];
  $('#scenario-description').innerHTML = `${esc(selected.explanation)} <span>${esc(selected.expected)}</span>`;
}
function emptyResult(label: string) {
  return `<div class="empty-result"><span class="crosshair" aria-hidden="true">＋</span><h3>${label}</h3><p>Le résultat apparaîtra après l’exécution.</p></div>`;
}
function resultCard(run: Run | undefined, label: string) {
  if (!run) return `<article class="result-card"><h3 class="result-label">${label}</h3>${emptyResult('À vous de lancer le test.')}</article>`;
  return `<article class="result-card result-arrived"><h3 class="result-label">${label}<button class="raw-result-button" data-record-json="${esc(run.run_id)}">JSON brut ↗</button></h3>${run.mode === 'enregistrement' ? '<div class="recorded-banner">MODE SECOURS : EXÉCUTION ENREGISTRÉE</div>' : ''}<div class="result-summary"><strong class="${run.success ? 'status-good' : 'status-bad'}">${run.correct}/${run.expected}</strong><p>annonces intégralement exactes<span>${run.duration_ms} ms${run.mode === 'enregistrement' ? ' de relecture' : ''} · ${run.schema_valid ? 'Schéma valide' : 'Schéma non validé'}</span>${run.recorded_duration_ms ? `<span>Inférence enregistrée : ${run.recorded_duration_ms} ms</span>` : ''}</p></div>${run.records.length ? `<div class="records-scroll"><table><caption class="sr-only">${label} : champs extraits</caption><thead><tr><th>ID</th><th>Titre</th><th>Secteur</th><th>Crédits</th><th>Date</th></tr></thead><tbody>${run.records.map(record => `<tr><td>${esc(record.id)}</td><td>${esc(record.titre)}</td><td>${esc(record.secteur)}</td><td>${record.montant}</td><td>${esc(record.date)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="failure-detail"><code>${run.method === 'classical' ? `article.listing → ${run.extracted} résultat` : 'Inférence indisponible ou non validée'}</code><p>${esc(run.errors[0] ?? 'Aucune annonce retournée.')}</p></div>`}<p class="result-footnote">${run.success ? 'Les cinq champs correspondent à la source de référence.' : 'Les annonces sont toujours présentes dans la page.'}</p></article>`;
}
function renderExtraction(fresh: Snapshot) {
  const key = JSON.stringify(fresh.runs);
  if (key === renderedRuns) return;
  renderedRuns = key;
  const classical = fresh.runs.find(run => run.method === 'classical');
  const ai = fresh.runs.find(run => run.method === 'ai' || run.method === 'recorded');
  $('#extraction-results').innerHTML = resultCard(classical, 'Sélecteurs classiques') + (visibleAct === 2 ? resultCard(ai, 'Extraction IA') : '');
  document.querySelectorAll<HTMLButtonElement>('[data-record-json]').forEach(button => button.onclick = () => { pinnedOutputRun = button.dataset.recordJson; liveSignature = ''; setOutputView('raw'); $('#live-output').scrollTop = 0; });
  if ($<HTMLDetailsElement>('#technical-details').open) updateTechnical();
}
function renderScenario(result?: ScenarioRun) {
  if (!result) {
    $('#scenario-results').innerHTML = emptyResult('Un trafic. Un résultat.');
    if ($<HTMLDetailsElement>('#technical-details').open) updateTechnical();
    return;
  }
  $('#scenario-results').innerHTML = `<div class="scenario-output result-arrived"><div class="scenario-result-heading"><h3>${esc(scenarios[result.scenario].label)}</h3><span class="mono">${result.duration_ms} ms · ${result.mode === 'off' ? 'sans protection' : result.mode === 'aggressive' ? 'seuil 1 / 2 s' : result.mode === 'observe' ? 'observation' : 'seuil 5 / 2 s'}</span></div><div class="counters"><div><strong id="requests">${result.requests}</strong><span>requêtes de cet essai</span></div><div><strong id="allowed" class="status-good">${result.allowed}</strong><span>HTTP 200 · servies</span></div><div><strong id="blocked" class="status-bad">${result.blocked}</strong><span>HTTP 429 · limitées</span></div></div><ol class="request-timeline" aria-label="Réponses de cet essai">${result.events.map((event, i) => `<li class="${event.status === 429 ? 'limited' : 'served'}"><span>REQ. ${String(i + 1).padStart(2, '0')}</span><b>${event.status}</b><small>${esc(event.decision)}</small></li>`).join('')}</ol><p class="scenario-conclusion">${result.potential_false_positive ? 'Le seuil a gêné un lecteur légitime : faux positif observé. La politique précédente a été restaurée.' : result.blocked ? 'Le seuil est dépassé : le serveur limite les requêtes suivantes.' : result.mode === 'observe' ? 'Les visites sont observées sans blocage.' : 'Le serveur a servi toutes les requêtes de cet essai.'}</p></div>`;
  if ($<HTMLDetailsElement>('#technical-details').open) updateTechnical();
}
function setLessonView(view: string) {
  $('#code-lesson').hidden = view !== 'code';
  $('#execution-view').hidden = view !== 'run';
  $<HTMLElement>('.lesson-nav').hidden = view === 'run';
  $('#show-code').setAttribute('aria-pressed', String(view === 'code'));
  $('#show-run').setAttribute('aria-pressed', String(view === 'run'));
}
async function loadExplanation(generation: number) {
  lessonGeneration = generation;
  try {
    const lesson = await api<{before_html: string; after_html: string; parser_code: string; text_for_ai: string}>('/api/explanation');
    if (visibleAct !== 2 || visibleReset !== generation || lessonGeneration !== generation) return;
    $('#code-comparison').innerHTML = `<article><h3>Avant · HTML v1</h3><pre>${esc(lesson.before_html)}</pre><p>Le sélecteur trouve <code>article.listing</code> et <code>.title</code>.</p></article><article><h3>Après · HTML v2</h3><pre>${esc(lesson.after_html)}</pre><p>Le contenu passe dans <code>section.dispatch</code> et <code>h2 &gt; em</code>.</p></article>`;
    $('#parser-code').textContent = lesson.parser_code;
    $('#ai-input').textContent = lesson.text_for_ai;
  } catch {
    if (visibleAct === 2 && visibleReset === generation) $('#code-comparison').textContent = 'Extraits indisponibles. Vérifiez le serveur.';
  }
}
function bindOutputViews() {
  document.querySelectorAll<HTMLButtonElement>('[data-output-view]').forEach(button => {
    button.onclick = () => { pinnedOutputRun = undefined; liveSignature = ''; setOutputView(button.dataset.outputView!); };
  });
  setOutputView(outputView);
}
function setOutputView(view: string) {
  outputView = view;
  document.querySelectorAll<HTMLButtonElement>('[data-output-view]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.outputView === view)));
  const result = document.querySelector<HTMLElement>('#extraction-results, #scenario-results');
  if (result) result.hidden = view !== 'table';
  $('#live-console').hidden = view !== 'raw';
  if (snapshot) renderLive(snapshot);
}
function startOutput() {
  pinnedOutputRun = undefined;
  ignoredOperationRun = snapshot?.operation?.run_id;
  liveSignature = '';
  setOutputView('raw');
  $('#live-state').textContent = 'EN COURS'; $('#live-output').textContent = 'En attente de la première sortie…';
  $('#live-journal').innerHTML = ''; $('#live-verdict').textContent = 'Exécution en cours ; aucun résultat final annoncé.';
}
function renderLive(fresh: Snapshot) {
  const pinned = fresh.runs.find(run => run.run_id === pinnedOutputRun);
  const operation: Operation | null = pinned ? {run_id: pinned.run_id!, kind: 'extraction', method: pinned.method, status: pinned.success ? 'done' : 'failed', phase: 'finished', raw_output: pinned.raw_output ?? '', messages: [], events: []} : fresh.operation;
  const relevant = operation && (pinned || operation.run_id !== ignoredOperationRun) && (visibleAct < 3 ? operation.kind === 'extraction' : operation.scenario === selectedScenario && operation.run_id !== dismissedRun);
  if (!relevant) {
    if (!busy) {
      $('#live-output').textContent = 'Lancez cet essai pour voir sa sortie réelle.';
      $('#live-journal').innerHTML = ''; $('#live-verdict').textContent = '';
      $('#live-state').textContent = 'EN ATTENTE'; $('#live-caption').textContent = '';
    }
    return;
  }
  const signature = JSON.stringify(operation);
  if (signature === liveSignature) return;
  liveSignature = signature;
  $('#live-state').textContent = operation.status === 'running' ? 'EN COURS' : operation.status === 'done' ? 'TERMINÉ' : 'ÉCHEC MESURÉ';
  $('#live-caption').textContent = operation.method === 'recorded' ? 'Capture authentique relue en une fois ; aucune nouvelle inférence.' : operation.method === 'ai' ? 'Texte reçu d’Ollama, fragment par fragment. Le JSON est partiel tant que le modèle travaille.' : operation.kind === 'scenario' ? 'Réponses HTTP effectivement reçues ; le rapport JSON complet arrive à la fin.' : 'Objet JSON produit par le parseur classique, avant la comparaison aux valeurs attendues.';
  $('#live-journal').innerHTML = operation.messages.map(message => `<li><time>${message.ms} ms</time>${esc(message.text)}</li>`).join('');
  const output = $('#live-output');
  const follow = output.scrollHeight - output.scrollTop - output.clientHeight < 40;
  output.textContent = operation.raw_output || 'En attente de la première sortie…';
  if (follow && operation.status === 'running' && operation.method === 'ai') output.scrollTop = output.scrollHeight;
  const result = fresh.runs.find(run => run.run_id === operation.run_id);
  $('#live-verdict').textContent = operation.status === 'running' ? 'Exécution en cours ; aucun résultat final annoncé.' : result ? `${result.correct}/${result.expected} annonces exactes · ${result.schema_valid ? 'schéma valide' : 'sortie non validée'} · ${result.duration_ms} ms${result.recorded_duration_ms ? ` de relecture ; inférence enregistrée ${result.recorded_duration_ms} ms` : ''}` : fresh.last_scenario?.run_id === operation.run_id ? `${fresh.last_scenario.requests} requêtes · ${fresh.last_scenario.allowed} réponses 200 · ${fresh.last_scenario.blocked} réponses 429` : 'Consultez le journal pour le résultat de cet essai.';
}
function updateTechnical() {
  if (!snapshot) return;
  const last = snapshot.last_scenario;
  const current = visibleAct === 3 ? (last?.scenario === selectedScenario && last.run_id !== dismissedRun ? last : null) : snapshot.runs;
  $('#technical-output').innerHTML = `<p class="micro">Mesures locales sur données synthétiques. ${visibleAct === 3 ? 'Le run_id distingue les requêtes de chaque essai. Une identité déclarée ne constitue pas une authentification.' : 'Comparaison stricte des cinq champs. Ce petit échantillon ne mesure pas la robustesse générale.'}</p><pre>${esc(JSON.stringify(current, null, 2))}</pre>`;
}
async function checkModel(generation: number) {
  try {
    const model = await api<{ available: boolean; model: string; timeout_seconds?: number }>('/api/model');
    if (generation !== visibleReset || visibleAct !== 2) return;
    $('#model-state').textContent = `${model.available ? '● Disponible' : '○ Indisponible'} : ${model.model} · 5 annonces pour chaque méthode · délai max. ${model.timeout_seconds ?? 120} s`;
  } catch {
    if (generation === visibleReset && visibleAct === 2) $('#model-state').textContent = 'Ollama inaccessible. Le secours relit une vraie capture.';
  }
}
async function refresh() {
  clearTimeout(poll);
  try {
    const fresh = await api<Snapshot>('/api/status');
    if (fresh.reset_id >= visibleReset) {
      snapshot = fresh;
      if (fresh.reset_id !== visibleReset || fresh.act !== visibleAct) showAct(fresh);
      $('#server-status').textContent = '● API CONNECTÉE';
      $('#server-status').className = 'mono status-good';
      if (visibleAct < 3) renderExtraction(fresh);
      else {
        $('#policy-state').textContent = ({ off: 'Protection désactivée', observe: 'Observation', protect: 'Protection · 5 / 2 s', aggressive: 'Seuil agressif · 1 / 2 s' }[fresh.mode] ?? fresh.mode);
        $<HTMLSelectElement>('#policy').value = fresh.mode;
        $('#protection').textContent = fresh.mode === 'off' ? 'Activer la protection' : 'Désactiver la protection';
        const result = fresh.last_scenario;
        const key = result && result.run_id !== dismissedRun && result.scenario === selectedScenario ? result.run_id : 'empty';
        if (key !== renderedScenario) { renderedScenario = key; renderScenario(key === 'empty' ? undefined : result!); }
      }
      renderLive(fresh);
      controls();
    }
  } catch {
    $('#server-status').textContent = '○ API INACCESSIBLE';
    $('#server-status').className = 'mono status-bad';
    notice('Connexion perdue. Vérifiez le serveur, rechargez la page puis relancez l’essai.', true);
  }
  poll = setTimeout(() => void refresh(), busy || snapshot?.busy ? 200 : 650);
}
async function reports() {
  $('#app').innerHTML = chrome('RAPPORTS / MESURES') + `<main class="reports" id="main"><p class="eyebrow">NEON ARCHIVE / RAPPORTS</p><h1>LES TRACES RESTENT.</h1><p>Historique complet des expériences. Les mesures affichées dans la démo sont propres à chaque essai.</p><div class="action-row"><a href="/control">← Revenir à l’expérience</a><button id="download" class="primary">Exporter le rapport JSON</button></div><pre id="report-output" class="panel">Chargement…</pre></main>`;
  try {
    const report = await api('/api/export');
    $('#report-output').textContent = JSON.stringify(report, null, 2);
    $('#download').onclick = () => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a'); link.href = url; link.download = 'neon-archive-report.json'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
  } catch { $('#report-output').textContent = 'API indisponible. Lancez make demo.'; }
}
if (location.pathname === '/control') dashboard();
else if (location.pathname === '/reports') void reports();
else landing();
