export const DOGS = Object.freeze({
  lola: Object.freeze({
    id: 'lola',
    name: 'Lola',
    role: 'L’aimant',
    shortcut: '1',
    accent: '#c85d74',
    softAccent: '#f4dfe4',
    description: 'Les passants viennent spontanément la caresser.',
  }),
  simone: Object.freeze({
    id: 'simone',
    name: 'Simone',
    role: 'La perturbatrice',
    shortcut: '2',
    accent: '#b96c32',
    softAccent: '#f1ddca',
    description: 'Son aboiement décale tout le petit groupe.',
  }),
  bernard: Object.freeze({
    id: 'bernard',
    name: 'Bernard',
    role: 'Le finisseur',
    shortcut: '3',
    accent: '#3f6d72',
    softAccent: '#dbe8e6',
    description: 'Il fonce vers la nourriture et tend toute la laisse.',
  }),
});

export const DOG_IDS = Object.freeze(Object.keys(DOGS));

export const BOARD = Object.freeze({
  width: 1000,
  height: 620,
  walker: Object.freeze({ x: 500, y: 552 }),
  dogStarts: Object.freeze({
    lola: Object.freeze({ x: 422, y: 510 }),
    simone: Object.freeze({ x: 500, y: 505 }),
    bernard: Object.freeze({ x: 582, y: 510 }),
  }),
  dogActions: Object.freeze({
    lola: Object.freeze({ x: 365, y: 468 }),
    simone: Object.freeze({ x: 430, y: 500 }),
    bernard: Object.freeze({ x: 790, y: 165 }),
  }),
  food: Object.freeze({ x: 808, y: 148 }),
  barkVector: Object.freeze({ x: 150, y: -55 }),
  barkZone: Object.freeze({ minX: 390, maxX: 535, minY: 360, maxY: 510 }),
  sweep: Object.freeze({
    start: Object.freeze({ x: 500, y: 540 }),
    end: Object.freeze({ x: 790, y: 165 }),
    radius: 58,
  }),
});

export const INITIAL_PEDESTRIANS = Object.freeze([
  Object.freeze({
    id: 'iris', name: 'Iris', x: 250, y: 240, variant: 0,
    coat: '#835267', skin: '#c98b69', hair: '#372a2b', bag: '#d1a454',
  }),
  Object.freeze({
    id: 'nino', name: 'Nino', x: 320, y: 210, variant: 1,
    coat: '#516f7d', skin: '#9d684d', hair: '#25262a', bag: '#ba654d',
  }),
  Object.freeze({
    id: 'aya', name: 'Aya', x: 460, y: 395, variant: 2,
    coat: '#b8654f', skin: '#ddb08b', hair: '#3c2621', bag: '#5b7b72',
  }),
  Object.freeze({
    id: 'luc', name: 'Luc', x: 500, y: 380, variant: 3,
    coat: '#778455', skin: '#e0b795', hair: '#756256', bag: '#3f5d65',
  }),
  Object.freeze({
    id: 'mina', name: 'Mina', x: 690, y: 290, variant: 4,
    coat: '#6b597c', skin: '#a86f52', hair: '#2c2528', bag: '#c99c4a',
  }),
  Object.freeze({
    id: 'sam', name: 'Sam', x: 730, y: 235, variant: 5,
    coat: '#3e7270', skin: '#d8a47c', hair: '#4a3429', bag: '#a95748',
  }),
]);

const LOLA_TARGETS = Object.freeze({
  iris: Object.freeze({ x: 405, y: 470 }),
  nino: Object.freeze({ x: 440, y: 445 }),
});

function clonePedestrian(pedestrian) {
  return {
    ...pedestrian,
    startX: pedestrian.x,
    startY: pedestrian.y,
    knocked: false,
    hitOrder: null,
    moves: [],
  };
}

function insideBarkZone(point) {
  const zone = BOARD.barkZone;
  return point.x >= zone.minX && point.x <= zone.maxX && point.y >= zone.minY && point.y <= zone.maxY;
}

export function pointToSegment(point, start = BOARD.sweep.start, end = BOARD.sweep.end) {
  const segmentX = end.x - start.x;
  const segmentY = end.y - start.y;
  const pointX = point.x - start.x;
  const pointY = point.y - start.y;
  const segmentLengthSquared = segmentX * segmentX + segmentY * segmentY;
  const rawT = segmentLengthSquared === 0 ? 0 : (pointX * segmentX + pointY * segmentY) / segmentLengthSquared;
  const t = Math.max(0, Math.min(1, rawT));
  const closest = {
    x: start.x + segmentX * t,
    y: start.y + segmentY * t,
  };

  return {
    t,
    closest,
    distance: Math.hypot(point.x - closest.x, point.y - closest.y),
  };
}

function movePedestrian(pedestrian, to, dog) {
  const from = { x: pedestrian.x, y: pedestrian.y };
  pedestrian.x = to.x;
  pedestrian.y = to.y;
  pedestrian.moves.push({ dog, from, to: { ...to } });
  return { id: pedestrian.id, from, to: { ...to } };
}

function applyLola(pedestrians) {
  const changes = [];

  for (const [id, target] of Object.entries(LOLA_TARGETS)) {
    const pedestrian = pedestrians.find((candidate) => candidate.id === id);
    if (!pedestrian || pedestrian.knocked) continue;
    changes.push(movePedestrian(pedestrian, target, 'lola'));
  }

  return {
    dog: 'lola',
    type: 'setup',
    changes,
    affectedIds: changes.map((change) => change.id),
  };
}

function applySimone(pedestrians) {
  const affected = pedestrians.filter((pedestrian) => !pedestrian.knocked && insideBarkZone(pedestrian));
  const changes = affected.map((pedestrian) =>
    movePedestrian(
      pedestrian,
      {
        x: pedestrian.x + BOARD.barkVector.x,
        y: pedestrian.y + BOARD.barkVector.y,
      },
      'simone',
    ),
  );

  return {
    dog: 'simone',
    type: 'setup',
    changes,
    affectedIds: changes.map((change) => change.id),
  };
}

function applyBernard(pedestrians) {
  const hits = pedestrians
    .filter((pedestrian) => !pedestrian.knocked)
    .map((pedestrian) => ({
      id: pedestrian.id,
      ...pointToSegment(pedestrian),
    }))
    .filter((candidate) => candidate.distance <= BOARD.sweep.radius)
    .sort((left, right) => left.t - right.t);

  hits.forEach((hit, index) => {
    const pedestrian = pedestrians.find((candidate) => candidate.id === hit.id);
    pedestrian.knocked = true;
    pedestrian.hitOrder = index;
  });

  return {
    dog: 'bernard',
    type: 'finisher',
    changes: [],
    hits,
    affectedIds: hits.map((hit) => hit.id),
  };
}

const ACTIONS = Object.freeze({
  lola: applyLola,
  simone: applySimone,
  bernard: applyBernard,
});

export function simulateOrder(order = []) {
  const pedestrians = INITIAL_PEDESTRIANS.map(clonePedestrian);
  const events = [];
  const normalizedOrder = [];

  for (const dogId of order) {
    if (!ACTIONS[dogId] || normalizedOrder.includes(dogId)) continue;
    normalizedOrder.push(dogId);
    events.push(ACTIONS[dogId](pedestrians));
  }

  const knockedIds = pedestrians.filter((pedestrian) => pedestrian.knocked).map((pedestrian) => pedestrian.id);

  return {
    order: normalizedOrder,
    pedestrians,
    events,
    knockedIds,
    hitCount: knockedIds.length,
    isPerfect: knockedIds.length === INITIAL_PEDESTRIANS.length,
  };
}

export function permutations(items) {
  if (items.length <= 1) return [Array.from(items)];
  return items.flatMap((item, index) => {
    const rest = [...items.slice(0, index), ...items.slice(index + 1)];
    return permutations(rest).map((permutation) => [item, ...permutation]);
  });
}

export function explainForecast(order, result = simulateOrder(order)) {
  if (order.length === 0) {
    return 'Ajoutez un chien : le plateau montrera immédiatement ce qu’il va provoquer.';
  }

  if (!order.includes('bernard')) {
    if (order.join(',') === 'lola,simone') {
      return 'Les six passants sont maintenant alignés. Il manque seulement le grand passage de laisse.';
    }
    if (order[0] === 'simone') {
      return 'Simone déplace le premier groupe, mais les admirateurs de Lola arrivent trop tard pour son aboiement.';
    }
    return 'Lola rassemble ses admirateurs dans la zone où un autre chien pourra les déplacer.';
  }

  if (result.isPerfect) {
    return 'Tout s’enchaîne : Lola rassemble, Simone aligne, Bernard balaie les six passants.';
  }

  const bernardIndex = order.indexOf('bernard');
  const lolaIndex = order.indexOf('lola');
  const simoneIndex = order.indexOf('simone');

  if (bernardIndex === 0) {
    return 'Bernard part avant toute préparation : seuls les deux passants déjà alignés seront touchés.';
  }
  if (simoneIndex !== -1 && lolaIndex !== -1 && simoneIndex < lolaIndex) {
    return 'Simone aboie avant que Lola ait amené ses admirateurs : deux passants restent hors de la trajectoire.';
  }
  if (bernardIndex < simoneIndex || simoneIndex === -1) {
    return 'La laisse passe avant le déplacement de Simone : le groupe n’est pas encore aligné.';
  }
  return 'Une partie de la préparation arrive après le passage de la laisse.';
}

export function explainResult(order, result = simulateOrder(order)) {
  if (result.isPerfect) {
    return {
      title: 'La catastrophe parfaite.',
      copy: 'Lola les a rassemblés, Simone les a alignés, puis Bernard a fait exactement ce que Bernard fait de mieux.',
    };
  }

  const bernardIndex = order.indexOf('bernard');
  const lolaIndex = order.indexOf('lola');
  const simoneIndex = order.indexOf('simone');

  if (bernardIndex === 0) {
    return {
      title: 'Bernard est parti beaucoup trop tôt.',
      copy: 'Le passage de laisse a eu lieu avant que Lola et Simone ne préparent la rue.',
    };
  }

  if (simoneIndex !== -1 && lolaIndex !== -1 && simoneIndex < lolaIndex) {
    return {
      title: 'Deux admirateurs sont arrivés après l’aboiement.',
      copy: 'Lola les a bien déplacés, mais Simone avait déjà envoyé son groupe vers la trajectoire de Bernard.',
    };
  }

  if (bernardIndex < simoneIndex) {
    return {
      title: 'Simone a aboyé après le passage.',
      copy: 'Le groupe a bougé, mais la laisse de Bernard avait déjà traversé la rue.',
    };
  }

  return {
    title: 'La chaîne est presque là.',
    copy: 'Changez l’ordre pour que chaque chien prépare réellement l’action du suivant.',
  };
}
