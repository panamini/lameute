import {
  BOARD,
  DOGS,
  DOG_IDS,
  INITIAL_PEDESTRIANS,
  explainForecast,
  explainResult,
  simulateOrder,
} from './model.js';
import {
  actionBadgeMarkup,
  boardDefsMarkup,
  dogBoardMarkup,
  dogPortraitMarkup,
  environmentMarkup,
  leashMarkup,
  pedestrianMarkup,
} from './art.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const motionFactor = reducedMotion ? 0.12 : 1;

const elements = {
  board: document.querySelector('#game-board'),
  boardFrame: document.querySelector('#board-frame'),
  defs: document.querySelector('#board-defs'),
  environment: document.querySelector('#environment-layer'),
  previewZones: document.querySelector('#preview-zone-layer'),
  previewPaths: document.querySelector('#preview-path-layer'),
  pedestrians: document.querySelector('#pedestrian-layer'),
  leashes: document.querySelector('#leash-layer'),
  dogs: document.querySelector('#dog-layer'),
  effects: document.querySelector('#effect-layer'),
  dogPicker: document.querySelector('#dog-picker'),
  orderSlots: [...document.querySelectorAll('.order-slot')],
  swapButtons: [...document.querySelectorAll('.swap-button')],
  execute: document.querySelector('#execute-button'),
  clear: document.querySelector('#clear-order'),
  status: document.querySelector('#stage-status'),
  forecastCopy: document.querySelector('#forecast-copy'),
  forecastScore: document.querySelector('#forecast-score'),
  firstUseNudge: document.querySelector('#first-use-nudge'),
  resultPanel: document.querySelector('#result-panel'),
  resultIllustration: document.querySelector('#result-illustration'),
  resultEyebrow: document.querySelector('#result-eyebrow'),
  resultTitle: document.querySelector('#result-title'),
  resultCopy: document.querySelector('#result-copy'),
  resultScore: document.querySelector('#result-score'),
  resultPrimary: document.querySelector('#result-primary'),
  resultReplay: document.querySelector('#result-replay'),
  soundToggle: document.querySelector('#sound-toggle'),
  soundIcon: document.querySelector('#sound-icon'),
};

const state = {
  order: [],
  mode: 'planning',
  activeStep: null,
  soundEnabled: true,
  audioContext: null,
  currentPositions: new Map(),
  dogPositions: new Map(),
  lastResult: null,
};

function initializeWorld() {
  elements.defs.innerHTML = boardDefsMarkup();
  elements.environment.innerHTML = environmentMarkup();
  elements.pedestrians.innerHTML = INITIAL_PEDESTRIANS.map(pedestrianMarkup).join('');
  elements.leashes.innerHTML = DOG_IDS.map(leashMarkup).join('');
  elements.dogs.innerHTML = DOG_IDS.map(dogBoardMarkup).join('');
  elements.dogPicker.innerHTML = DOG_IDS.map((id) => {
    const dog = DOGS[id];
    return `
      <button
        class="dog-choice"
        type="button"
        data-dog-choice="${id}"
        style="--dog-accent:${dog.accent};--dog-soft:${dog.softAccent}"
        aria-label="Ajouter ${dog.name}, ${dog.role}, à l’ordre"
        aria-pressed="false"
      >
        <span class="dog-portrait">${dogPortraitMarkup(id)}</span>
        <span class="dog-choice-copy">
          <strong>${dog.name}</strong>
          <em>${dog.role}</em>
          <span>${dog.description}</span>
        </span>
        <span class="dog-choice-status" aria-hidden="true">${dog.shortcut}</span>
      </button>
    `;
  }).join('');

  INITIAL_PEDESTRIANS.forEach((pedestrian) => {
    state.currentPositions.set(pedestrian.id, { x: pedestrian.x, y: pedestrian.y });
  });
  DOG_IDS.forEach((id) => state.dogPositions.set(id, { ...BOARD.dogStarts[id] }));

  bindEvents();
  renderPlanner();
  applyPreview();
}

function bindEvents() {
  elements.dogPicker.addEventListener('click', (event) => {
    const button = event.target.closest('[data-dog-choice]');
    if (!button || state.mode !== 'planning') return;
    toggleDog(button.dataset.dogChoice);
  });

  elements.clear.addEventListener('click', () => {
    if (state.mode !== 'planning') return;
    setOrder([]);
    playCue('remove');
  });

  elements.swapButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (state.mode !== 'planning') return;
      const index = Number(button.dataset.swap);
      if (!state.order[index] || !state.order[index + 1]) return;
      const next = [...state.order];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      setOrder(next);
      playCue('swap');
    });
  });

  elements.execute.addEventListener('click', () => {
    void executePlan();
  });

  elements.resultPrimary.addEventListener('click', () => {
    if (state.lastResult?.isPerfect) {
      closeResult();
      state.mode = 'planning';
      setOrder([]);
      elements.dogPicker.querySelector('[data-dog-choice="lola"]')?.focus();
      return;
    }

    closeResult();
    enterPlanningMode({ preserveOrder: true });
    const suggestedSwap = elements.swapButtons.find((button) => !button.disabled);
    (suggestedSwap ?? elements.dogPicker.querySelector('[data-dog-choice]'))?.focus();
  });

  elements.resultReplay.addEventListener('click', () => {
    closeResult();
    state.mode = 'planning';
    void executePlan({ replay: true });
  });

  elements.soundToggle.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    elements.soundToggle.setAttribute('aria-pressed', String(state.soundEnabled));
    elements.soundToggle.setAttribute('aria-label', state.soundEnabled ? 'Couper le son' : 'Activer le son');
    elements.soundIcon.textContent = state.soundEnabled ? '♪' : '×';
    if (state.soundEnabled) playCue('select');
  });

  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented) return;

    if (event.key === 'Escape' && !elements.resultPanel.hidden) {
      closeResult();
      enterPlanningMode({ preserveOrder: true });
      return;
    }

    if (state.mode !== 'planning' || event.metaKey || event.ctrlKey || event.altKey) return;
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;

    const dog = DOG_IDS.find((id) => DOGS[id].shortcut === event.key);
    if (dog) {
      event.preventDefault();
      toggleDog(dog);
      return;
    }

    if (event.key === 'Backspace' && state.order.length > 0) {
      event.preventDefault();
      setOrder(state.order.slice(0, -1));
      playCue('remove');
    }
  });
}

function toggleDog(id) {
  if (!DOGS[id]) return;
  const existingIndex = state.order.indexOf(id);
  if (existingIndex !== -1) {
    setOrder(state.order.filter((dogId) => dogId !== id));
    playCue('remove');
    return;
  }
  if (state.order.length >= DOG_IDS.length) return;
  setOrder([...state.order, id]);
  playCue('select');
}

function setOrder(order) {
  state.order = [...new Set(order)].filter((id) => DOGS[id]).slice(0, DOG_IDS.length);
  state.activeStep = null;
  elements.firstUseNudge.classList.toggle('is-hidden', state.order.length > 0);
  renderPlanner();
  applyPreview();
}

function renderPlanner() {
  elements.orderSlots.forEach((slot, index) => {
    const id = state.order[index];
    const ordinal = ['1ER', '2E', '3E'][index];

    if (!id) {
      slot.innerHTML = `
        <button class="slot-button" type="button" disabled aria-label="Emplacement ${index + 1} vide">
          <span class="slot-order">${index + 1}</span>
          <span class="slot-empty-label">
            <strong>${ordinal}</strong>
            <span>choisissez un chien</span>
          </span>
        </button>
      `;
      return;
    }

    const dog = DOGS[id];
    slot.innerHTML = `
      <button
        class="slot-button is-filled${state.activeStep === index ? ' is-active' : ''}"
        type="button"
        data-remove-slot="${index}"
        style="--dog-accent:${dog.accent};--dog-soft:${dog.softAccent}"
        ${state.mode !== 'planning' ? 'disabled' : ''}
        aria-label="${dog.name} est en position ${index + 1}. Retirer de l’ordre"
      >
        <span class="slot-order">${index + 1}</span>
        <span class="slot-remove" aria-hidden="true">×</span>
        <span class="slot-dog-portrait">${dogPortraitMarkup(id)}</span>
        <span class="slot-dog-name"><strong>${dog.name}</strong><span>${dog.role}</span></span>
      </button>
    `;

    slot.querySelector('[data-remove-slot]')?.addEventListener('click', () => {
      if (state.mode !== 'planning') return;
      setOrder(state.order.filter((_, orderIndex) => orderIndex !== index));
      playCue('remove');
    });
  });

  elements.swapButtons.forEach((button, index) => {
    button.disabled = state.mode !== 'planning' || !state.order[index] || !state.order[index + 1];
  });

  elements.dogPicker.querySelectorAll('[data-dog-choice]').forEach((button) => {
    const id = button.dataset.dogChoice;
    const selectedIndex = state.order.indexOf(id);
    const selected = selectedIndex !== -1;
    button.classList.toggle('is-selected', selected);
    button.disabled = state.mode !== 'planning' || (!selected && state.order.length >= DOG_IDS.length);
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute(
      'aria-label',
      selected ? `Retirer ${DOGS[id].name} de l’ordre` : `Ajouter ${DOGS[id].name}, ${DOGS[id].role}, à l’ordre`,
    );
    const status = button.querySelector('.dog-choice-status');
    if (status) status.textContent = selected ? String(selectedIndex + 1) : DOGS[id].shortcut;
  });

  elements.dogPicker.classList.toggle('is-empty', state.mode === 'planning' && state.order.length === 0);
  elements.clear.disabled = state.mode !== 'planning' || state.order.length === 0;
  elements.execute.disabled = state.mode !== 'planning' || state.order.length !== DOG_IDS.length;
  elements.execute.querySelector('.execute-label').textContent = state.mode === 'executing'
    ? 'LA MEUTE EST PARTIE…'
    : 'LANCER LA MEUTE';
}

function applyPreview() {
  if (state.mode !== 'planning') return;

  const result = simulateOrder(state.order);
  state.lastResult = result;
  elements.boardFrame.classList.remove('is-executing', 'is-impacting');
  elements.previewPaths.innerHTML = previewPathsMarkup(result);
  elements.previewZones.innerHTML = previewZonesMarkup(result);
  elements.effects.innerHTML = '';

  result.pedestrians.forEach((pedestrian) => {
    const group = getPedestrianElement(pedestrian.id);
    if (!group) return;
    group.classList.remove('is-down', 'is-recoiling', 'is-noticing', 'is-moving');
    group.classList.toggle('is-preview-moved', pedestrian.moves.length > 0);
    group.classList.toggle('is-preview-hit', pedestrian.knocked);
    setPedestrianPosition(pedestrian.id, pedestrian, { track: true });
  });

  DOG_IDS.forEach((id) => {
    const orderIndex = state.order.indexOf(id);
    const selected = orderIndex !== -1;
    const position = selected ? BOARD.dogActions[id] : BOARD.dogStarts[id];
    setDogPosition(id, position, { taut: id === 'bernard' && selected });
    const group = getDogElement(id);
    group?.classList.toggle('is-selected-preview', selected);
    group?.classList.remove('is-active', 'is-anticipating', 'is-happy', 'is-proud', 'is-targeting', 'is-crouching', 'is-eating');
    const badge = group?.querySelector('.dog-order-badge');
    if (badge) {
      badge.classList.toggle('is-visible', selected);
      const text = badge.querySelector('text');
      if (text) text.textContent = String(orderIndex + 1);
    }
  });

  elements.forecastCopy.textContent = explainForecast(state.order, result);
  updateForecastScore(result);
  updateStageStatus(result);
}

function previewPathsMarkup(result) {
  const paths = [];
  let pathIndex = 0;

  result.events.forEach((event) => {
    event.changes.forEach((change) => {
      const d = curvedPath(change.from, change.to, pathIndex);
      paths.push(`
        <path class="motion-path motion-${event.dog}" d="${d}" marker-end="url(#arrow-${event.dog})" />
        <circle class="motion-start motion-start-${event.dog}" cx="${change.from.x}" cy="${change.from.y}" r="5" />
      `);
      pathIndex += 1;
    });
  });

  if (result.order.includes('bernard')) {
    const sweep = BOARD.sweep;
    paths.push(`
      <path class="sweep-band" d="M${sweep.start.x} ${sweep.start.y}L${sweep.end.x} ${sweep.end.y}" />
      <path class="sweep-line" d="M${sweep.start.x} ${sweep.start.y}L${sweep.end.x} ${sweep.end.y}" marker-end="url(#arrow-bernard)" />
    `);
  }

  result.order.forEach((id, index) => {
    const position = BOARD.dogActions[id];
    paths.push(actionBadgeMarkup(id, index, position.x, position.y - (id === 'bernard' ? 62 : 50)));
  });

  return paths.join('');
}

function previewZonesMarkup(result) {
  const zones = [];
  const moved = result.pedestrians.filter((pedestrian) => pedestrian.moves.length > 0);
  moved.forEach((pedestrian) => {
    zones.push(`<ellipse class="preview-floor preview-floor-moved" cx="${pedestrian.x}" cy="${pedestrian.y + 28}" rx="39" ry="22" />`);
  });
  result.pedestrians.filter((pedestrian) => pedestrian.knocked).forEach((pedestrian) => {
    zones.push(`<ellipse class="preview-floor preview-floor-hit" cx="${pedestrian.x}" cy="${pedestrian.y + 28}" rx="42" ry="24" />`);
  });

  if (result.order.includes('lola')) {
    zones.push(`<circle class="lola-aura" cx="${BOARD.dogActions.lola.x + 16}" cy="${BOARD.dogActions.lola.y - 4}" r="70" />`);
  }
  if (result.order.includes('simone')) {
    zones.push(`
      <path class="bark-preview" d="M${BOARD.dogActions.simone.x + 28} ${BOARD.dogActions.simone.y - 8}q78-55 148-42" />
      <path class="bark-preview bark-preview-secondary" d="M${BOARD.dogActions.simone.x + 32} ${BOARD.dogActions.simone.y + 4}q82-35 154-18" />
    `);
  }

  return zones.join('');
}

function curvedPath(from, to, index = 0) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.max(1, Math.hypot(dx, dy));
  const direction = index % 2 === 0 ? 1 : -1;
  const bend = Math.min(34, length * 0.16) * direction;
  const normalX = -dy / length;
  const normalY = dx / length;
  const midX = (from.x + to.x) / 2 + normalX * bend;
  const midY = (from.y + to.y) / 2 + normalY * bend;
  return `M${from.x} ${from.y}Q${midX.toFixed(1)} ${midY.toFixed(1)} ${to.x} ${to.y}`;
}

function updateForecastScore(result) {
  const label = elements.forecastScore.querySelector('strong');
  if (!label) return;

  if (state.order.length === 0) {
    label.textContent = '—';
    elements.forecastScore.classList.remove('is-ready', 'is-perfect');
    return;
  }

  if (!state.order.includes('bernard')) {
    const movedCount = result.pedestrians.filter((pedestrian) => pedestrian.moves.length > 0).length;
    label.textContent = state.order.join(',') === 'lola,simone' ? 'PRÊT' : `${movedCount} BOUGENT`;
    elements.forecastScore.classList.toggle('is-ready', state.order.join(',') === 'lola,simone');
    elements.forecastScore.classList.remove('is-perfect');
    return;
  }

  label.textContent = `${result.hitCount} / 6`;
  elements.forecastScore.classList.remove('is-ready');
  elements.forecastScore.classList.toggle('is-perfect', result.isPerfect);
}

function updateStageStatus(result) {
  if (state.order.length === 0) {
    elements.status.textContent = 'Construisez l’ordre';
    elements.status.className = 'stage-status';
    return;
  }
  if (state.order.length < DOG_IDS.length) {
    elements.status.textContent = `Aperçu ${state.order.length} / 3`;
    elements.status.className = 'stage-status is-previewing';
    return;
  }
  elements.status.textContent = result.isPerfect ? '6 / 6 prévus' : `${result.hitCount} / 6 prévus`;
  elements.status.className = `stage-status ${result.isPerfect ? 'is-perfect' : 'is-warning'}`;
}

async function executePlan({ replay = false } = {}) {
  if (state.mode !== 'planning' || state.order.length !== DOG_IDS.length) return;

  const result = simulateOrder(state.order);
  state.lastResult = result;
  state.mode = 'executing';
  state.activeStep = null;
  closeResult();
  renderPlanner();
  elements.boardFrame.classList.add('is-executing');
  elements.firstUseNudge.classList.add('is-hidden');
  elements.previewPaths.innerHTML = '';
  elements.previewZones.innerHTML = '';
  elements.effects.innerHTML = '';
  resetWorldToStart();
  setStageStatus('La rue retient son souffle…');

  await wait(replay ? 160 : 280);

  for (let index = 0; index < result.events.length; index += 1) {
    const event = result.events[index];
    state.activeStep = index;
    renderPlanner();
    clearActiveDogs();
    getDogElement(event.dog)?.classList.add('is-active');

    if (event.dog === 'lola') await runLola(event);
    if (event.dog === 'simone') await runSimone(event);
    if (event.dog === 'bernard') await runBernard(event);
  }

  clearActiveDogs();
  state.activeStep = null;
  await wait(360);
  showResult(result);
}

function resetWorldToStart() {
  INITIAL_PEDESTRIANS.forEach((pedestrian) => {
    const group = getPedestrianElement(pedestrian.id);
    group?.classList.remove('is-preview-moved', 'is-preview-hit', 'is-down', 'is-recoiling', 'is-noticing', 'is-moving');
    setPedestrianPosition(pedestrian.id, pedestrian, { track: true });
  });

  DOG_IDS.forEach((id) => {
    const group = getDogElement(id);
    group?.classList.remove('is-selected-preview', 'is-active', 'is-anticipating', 'is-happy', 'is-proud', 'is-targeting', 'is-crouching', 'is-eating');
    const badge = group?.querySelector('.dog-order-badge');
    badge?.classList.remove('is-visible');
    setDogPosition(id, BOARD.dogStarts[id]);
  });
}

async function runLola(event) {
  setStageStatus('Lola attire ses admirateurs…');
  const dog = getDogElement('lola');
  dog?.classList.add('is-anticipating');
  setDogPosition('lola', BOARD.dogActions.lola);
  event.affectedIds.forEach((id) => getPedestrianElement(id)?.classList.add('is-noticing'));
  addHeartBurst(BOARD.dogActions.lola.x + 22, BOARD.dogActions.lola.y - 28);
  playCue('lola');
  await wait(430);

  event.affectedIds.forEach((id) => getPedestrianElement(id)?.classList.remove('is-noticing'));
  event.changes.forEach((change) => {
    getPedestrianElement(change.id)?.classList.add('is-moving');
    setPedestrianPosition(change.id, change.to, { track: true });
  });
  addTransientMotionPaths(event);
  await wait(680);

  event.affectedIds.forEach((id) => getPedestrianElement(id)?.classList.remove('is-moving'));
  dog?.classList.remove('is-anticipating');
  dog?.classList.add('is-happy');
  addHeartBurst(BOARD.dogActions.lola.x + 12, BOARD.dogActions.lola.y - 30, 5);
  playCue('settle');
  await wait(420);
  dog?.classList.remove('is-happy');
  clearTransientPaths();
}

async function runSimone(event) {
  setStageStatus('Simone prend une grande inspiration…');
  const dog = getDogElement('simone');
  dog?.classList.add('is-anticipating');
  setDogPosition('simone', BOARD.dogActions.simone);
  await wait(310);

  setStageStatus('WOUF — tout le monde fait un pas de côté.');
  addBarkWave();
  playCue('bark');
  event.affectedIds.forEach((id) => getPedestrianElement(id)?.classList.add('is-recoiling'));
  await wait(180);

  event.changes.forEach((change) => setPedestrianPosition(change.id, change.to, { track: true }));
  addTransientMotionPaths(event);
  await wait(570);

  event.affectedIds.forEach((id) => getPedestrianElement(id)?.classList.remove('is-recoiling'));
  dog?.classList.remove('is-anticipating');
  dog?.classList.add('is-proud');
  playCue('settle');
  await wait(430);
  dog?.classList.remove('is-proud');
  clearTransientPaths();
}

async function runBernard(event) {
  const dog = getDogElement('bernard');
  setStageStatus('Bernard a vu les croquettes.');
  dog?.classList.add('is-targeting');
  addFoodGaze();
  playCue('target');
  await wait(460);

  setStageStatus('Trois… deux… Bernard.');
  dog?.classList.remove('is-targeting');
  dog?.classList.add('is-crouching');
  await wait(260);

  dog?.classList.remove('is-crouching');
  setStageStatus('WHOOSH !');
  playCue('charge');
  setDogPosition('bernard', BOARD.dogActions.bernard, { taut: true });
  getLeashElement('bernard')?.classList.add('is-taut');
  addChargeStreaks();

  await wait(340);
  for (const hit of event.hits) {
    const pedestrian = getPedestrianElement(hit.id);
    pedestrian?.classList.add('is-down');
    addImpact(state.currentPositions.get(hit.id));
    elements.boardFrame.classList.remove('is-impacting');
    void elements.boardFrame.offsetWidth;
    elements.boardFrame.classList.add('is-impacting');
    playCue('impact');
    await wait(145);
  }

  await wait(380);
  dog?.classList.add('is-eating');
  addCrumbBurst(BOARD.food.x, BOARD.food.y - 10);
  getLeashElement('bernard')?.classList.remove('is-taut');
  playCue(event.hits.length === INITIAL_PEDESTRIANS.length ? 'success' : 'settle');
  await wait(430);
  clearTransientPaths();
}

function addTransientMotionPaths(event) {
  elements.previewPaths.innerHTML = event.changes.map((change, index) => `
    <path class="motion-path motion-${event.dog} is-live" d="${curvedPath(change.from, change.to, index)}" marker-end="url(#arrow-${event.dog})" />
  `).join('');
}

function clearTransientPaths() {
  elements.previewPaths.innerHTML = '';
}

function addHeartBurst(x, y, count = 4) {
  const hearts = Array.from({ length: count }, (_, index) => {
    const offsetX = (index - (count - 1) / 2) * 16;
    const offsetY = index % 2 === 0 ? 0 : 9;
    return `
      <g class="heart-particle" style="--heart-delay:${index * 55}ms" transform="translate(${x + offsetX} ${y + offsetY})">
        <circle r="21" fill="url(#heart-glow)" />
        <path d="M0 10C-17-1-13-16-3-14 1-13 3-9 4-6 7-13 16-15 21-9 28 1 14 12 4 20Z" fill="#c85d74" transform="scale(.48) translate(-4 -8)" />
      </g>
    `;
  }).join('');
  elements.effects.insertAdjacentHTML('beforeend', hearts);
}

function addBarkWave() {
  const x = BOARD.dogActions.simone.x + 28;
  const y = BOARD.dogActions.simone.y - 7;
  elements.effects.insertAdjacentHTML('beforeend', `
    <g class="bark-effect">
      <path d="M${x} ${y}q60-45 118-34" />
      <path d="M${x + 5} ${y + 10}q67-27 131-10" />
      <path d="M${x + 8} ${y + 20}q72-8 139 16" />
      <text x="${x + 83}" y="${y - 45}" text-anchor="middle">WOUF!</text>
    </g>
  `);
}

function addFoodGaze() {
  const start = state.dogPositions.get('bernard') ?? BOARD.dogStarts.bernard;
  elements.effects.insertAdjacentHTML('beforeend', `
    <g class="gaze-effect">
      <path d="M${start.x + 30} ${start.y - 17}Q${(start.x + BOARD.food.x) / 2} ${start.y - 90} ${BOARD.food.x - 18} ${BOARD.food.y + 9}" />
      <circle cx="${BOARD.food.x}" cy="${BOARD.food.y}" r="41" />
      <path d="M${BOARD.food.x - 43} ${BOARD.food.y - 15}l-16-8M${BOARD.food.x + 39} ${BOARD.food.y - 22}l15-12M${BOARD.food.x + 44} ${BOARD.food.y + 9}l17 3" />
    </g>
  `);
}

function addChargeStreaks() {
  const { start, end } = BOARD.sweep;
  elements.previewPaths.innerHTML = `
    <path class="charge-band" d="M${start.x} ${start.y}L${end.x} ${end.y}" />
    <path class="charge-line" d="M${start.x} ${start.y}L${end.x} ${end.y}" />
    <path class="charge-streak" d="M${start.x - 25} ${start.y + 4}L${end.x - 75} ${end.y + 96}" />
    <path class="charge-streak is-second" d="M${start.x + 28} ${start.y + 20}L${end.x - 26} ${end.y + 88}" />
  `;
}

function addImpact(position) {
  if (!position) return;
  elements.effects.insertAdjacentHTML('beforeend', `
    <g class="impact-effect" transform="translate(${position.x} ${position.y})">
      <path d="M0-41L5-18M31-28L16-11M42 3L19 1M-35-26L-17-10M-43 9L-19 5" />
      <circle r="28" />
      <text x="0" y="-48" text-anchor="middle">THUMP</text>
    </g>
  `);
}

function addCrumbBurst(x, y) {
  const crumbs = [
    [-30, -18, 5], [-12, -34, 4], [11, -31, 5], [31, -12, 4], [24, 15, 3], [-22, 14, 4],
  ].map(([dx, dy, radius], index) => `
    <circle class="crumb" style="--crumb-delay:${index * 45}ms" cx="${x + dx}" cy="${y + dy}" r="${radius}" />
  `).join('');
  elements.effects.insertAdjacentHTML('beforeend', `<g class="crumb-burst">${crumbs}</g>`);
}

function setPedestrianPosition(id, point, { track = false } = {}) {
  const group = getPedestrianElement(id);
  if (!group) return;
  group.style.transform = `translate(${point.x}px, ${point.y}px)`;
  if (track) state.currentPositions.set(id, { x: point.x, y: point.y });
}

function setDogPosition(id, point, { taut = false } = {}) {
  const group = getDogElement(id);
  if (!group) return;
  group.style.transform = `translate(${point.x}px, ${point.y}px)`;
  state.dogPositions.set(id, { x: point.x, y: point.y });
  updateLeash(id, point, { taut });
}

function updateLeash(id, point, { taut = false } = {}) {
  const leash = getLeashElement(id);
  if (!leash) return;
  const startX = BOARD.walker.x;
  const startY = BOARD.walker.y - 10;
  if (taut) {
    leash.setAttribute('d', `M${startX} ${startY}L${point.x} ${point.y + 4}`);
    leash.classList.add('is-preview-taut');
    return;
  }
  const bendMap = { lola: -34, simone: 4, bernard: 38 };
  const middleX = (startX + point.x) / 2 + bendMap[id];
  const middleY = Math.max(startY, point.y) + 25;
  leash.setAttribute('d', `M${startX} ${startY}Q${middleX} ${middleY} ${point.x} ${point.y + 5}`);
  leash.classList.remove('is-preview-taut');
}

function enterPlanningMode({ preserveOrder = true } = {}) {
  state.mode = 'planning';
  state.activeStep = null;
  elements.boardFrame.classList.remove('is-executing', 'is-impacting');
  if (!preserveOrder) state.order = [];
  renderPlanner();
  applyPreview();
}

function showResult(result) {
  state.mode = 'result';
  state.lastResult = result;
  const message = explainResult(state.order, result);
  const success = result.isPerfect;

  elements.resultPanel.hidden = false;
  elements.resultPanel.classList.toggle('is-success', success);
  elements.resultPanel.classList.toggle('is-failure', !success);
  elements.resultEyebrow.textContent = success ? 'PROMENADE TERMINÉE' : 'ENCORE UN PETIT RÉGLAGE';
  elements.resultTitle.textContent = message.title;
  elements.resultCopy.textContent = message.copy;
  elements.resultScore.textContent = `${result.hitCount} / 6 PASSANTS RENVERSÉS`;
  elements.resultPrimary.textContent = success ? 'Rejouer depuis zéro' : 'Ajuster l’ordre';
  elements.resultIllustration.innerHTML = success ? successIconMarkup() : failureIconMarkup();
  renderPlanner();
  playCue(success ? 'success' : 'failure');
  elements.resultPrimary.focus();
}

function closeResult() {
  elements.resultPanel.hidden = true;
  elements.resultPanel.classList.remove('is-success', 'is-failure');
}

function successIconMarkup() {
  return `
    <svg viewBox="0 0 88 88" aria-hidden="true">
      <path d="M24 51C15 40 20 26 31 26c8 0 12 7 13 13 2-8 8-14 16-13 13 2 15 18 6 28-7 8-16 13-22 19-5-7-13-13-20-22Z" fill="#4f806b" />
      <circle cx="25" cy="23" r="8" fill="#6f9a87" /><circle cx="43" cy="17" r="8" fill="#6f9a87" />
      <circle cx="61" cy="23" r="8" fill="#6f9a87" />
    </svg>
  `;
}

function failureIconMarkup() {
  return `
    <svg viewBox="0 0 88 88" aria-hidden="true">
      <path d="M20 48C13 33 23 21 36 25 41 13 59 13 64 27 78 28 81 44 70 53 66 67 48 72 38 62 27 66 16 59 20 48Z" fill="#bf7054" />
      <path d="M32 40l8 8M40 40l-8 8M51 40l8 8M59 40l-8 8" stroke="#fff0df" stroke-width="4" stroke-linecap="round" />
      <path d="M34 58Q44 51 56 58" fill="none" stroke="#fff0df" stroke-width="4" stroke-linecap="round" />
    </svg>
  `;
}

function setStageStatus(copy) {
  elements.status.textContent = copy;
  elements.status.className = 'stage-status is-live';
}

function clearActiveDogs() {
  DOG_IDS.forEach((id) => getDogElement(id)?.classList.remove('is-active'));
}

function getPedestrianElement(id) {
  return elements.pedestrians.querySelector(`[data-ped="${id}"]`);
}

function getDogElement(id) {
  return elements.dogs.querySelector(`[data-dog="${id}"]`);
}

function getLeashElement(id) {
  return elements.leashes.querySelector(`[data-leash="${id}"]`);
}

function wait(milliseconds) {
  return new Promise((resolve) => window.setTimeout(resolve, Math.max(16, milliseconds * motionFactor)));
}

function ensureAudioContext() {
  if (!state.soundEnabled) return null;
  try {
    if (!state.audioContext) {
      const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContextClass) return null;
      state.audioContext = new AudioContextClass();
    }
    if (state.audioContext.state === 'suspended') void state.audioContext.resume();
    return state.audioContext;
  } catch {
    return null;
  }
}

function playTone(frequency, duration, { type = 'sine', gain = 0.035, delay = 0, slideTo = null } = {}) {
  const context = ensureAudioContext();
  if (!context) return;
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(gain, start + Math.min(0.035, duration / 4));
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(volume);
  volume.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function playCue(name) {
  if (!state.soundEnabled) return;
  if (name === 'select') {
    playTone(420, 0.09, { type: 'triangle', gain: 0.024, slideTo: 560 });
  } else if (name === 'remove') {
    playTone(330, 0.09, { type: 'triangle', gain: 0.02, slideTo: 250 });
  } else if (name === 'swap') {
    playTone(360, 0.08, { type: 'triangle', gain: 0.02, slideTo: 520 });
    playTone(520, 0.08, { type: 'triangle', gain: 0.018, delay: 0.07, slideTo: 380 });
  } else if (name === 'lola') {
    [560, 710, 840].forEach((frequency, index) => playTone(frequency, 0.16, { type: 'sine', gain: 0.018, delay: index * 0.07 }));
  } else if (name === 'bark') {
    playTone(180, 0.18, { type: 'sawtooth', gain: 0.045, slideTo: 95 });
    playTone(105, 0.21, { type: 'square', gain: 0.017, delay: 0.05, slideTo: 70 });
  } else if (name === 'target') {
    playTone(620, 0.12, { type: 'sine', gain: 0.018, slideTo: 980 });
  } else if (name === 'charge') {
    playTone(150, 0.42, { type: 'sawtooth', gain: 0.03, slideTo: 420 });
  } else if (name === 'impact') {
    playTone(95, 0.14, { type: 'square', gain: 0.045, slideTo: 55 });
  } else if (name === 'settle') {
    playTone(390, 0.11, { type: 'triangle', gain: 0.014, slideTo: 470 });
  } else if (name === 'success') {
    [392, 523, 659, 784].forEach((frequency, index) => playTone(frequency, 0.25, { type: 'triangle', gain: 0.021, delay: index * 0.09 }));
  } else if (name === 'failure') {
    playTone(280, 0.22, { type: 'triangle', gain: 0.022, slideTo: 190 });
  }
}

initializeWorld();
