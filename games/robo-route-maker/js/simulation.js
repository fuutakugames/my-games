import { DIRS, MAX_STEPS } from './constants.js';

export function cellKey(x, y) {
  return `${x},${y}`;
}

export function isInside(stage, x, y) {
  return x >= 0 && y >= 0 && x < stage.size && y < stage.size;
}

export function getCellObstacle(stage, x, y) {
  if (stage.rocks.some((r) => r.x === x && r.y === y)) return 'rock';
  if (stage.holes.some((h) => h.x === x && h.y === y)) return 'hole';
  return null;
}

export function getFixedPart(stage, x, y) {
  const found = (stage.fixedParts || []).find((p) => p.x === x && p.y === y);
  return found ? found.type : null;
}

export function canPlacePartOnCell(stage, x, y) {
  if (!isInside(stage, x, y)) return false;
  if (stage.start.x === x && stage.start.y === y) return false;
  if (stage.goal.x === x && stage.goal.y === y) return false;
  if (getCellObstacle(stage, x, y)) return false;
  if (getFixedPart(stage, x, y)) return false;
  return true;
}

/**
 * Computes the next single step from a robot state.
 * @param {object} stage
 * @param {Map<string, string>} placedParts Map of "x,y" -> partType
 * @param {{x: number, y: number, dir: string}} current
 */
export function computeNextStep(stage, placedParts, current) {
  const key = cellKey(current.x, current.y);
  const fixedType = getFixedPart(stage, current.x, current.y);
  const tilePart = fixedType || placedParts.get(key) || null;

  let nextDir = current.dir;
  let isJump = false;

  if (tilePart === 'jump') {
    isJump = true;
  } else if (tilePart && DIRS[tilePart]) {
    nextDir = tilePart;
  }

  const vec = DIRS[nextDir];
  const dist = isJump ? 2 : 1;
  const toX = current.x + vec.dx * dist;
  const toY = current.y + vec.dy * dist;

  let outcome = 'move';
  let failReason = null;

  if (!isInside(stage, toX, toY)) {
    outcome = 'fail';
    failReason = 'wall';
  } else {
    const obs = getCellObstacle(stage, toX, toY);
    if (obs === 'rock') {
      outcome = 'fail';
      failReason = 'rock';
    } else if (obs === 'hole') {
      outcome = 'fail';
      failReason = 'hole';
    } else if (toX === stage.goal.x && toY === stage.goal.y) {
      outcome = 'goal';
    }
  }

  return {
    fromX: current.x,
    fromY: current.y,
    toX,
    toY,
    dir: nextDir,
    turned: nextDir !== current.dir,
    isJump,
    outcome,
    failReason,
    triggeredPart: tilePart,
  };
}

/**
 * Runs a full deterministic simulation of a stage given placedParts.
 * Used both for testing/verification and optional preview checks.
 */
export function simulateStage(stage, placedParts) {
  let current = {
    x: stage.start.x,
    y: stage.start.y,
    dir: stage.start.dir,
  };
  const collectedStars = new Set();
  const steps = [];

  for (let i = 0; i < MAX_STEPS; i++) {
    const step = computeNextStep(stage, placedParts, current);
    steps.push(step);

    if (step.outcome === 'fail') {
      return {
        cleared: false,
        reason: step.failReason,
        steps,
        collectedStars: collectedStars.size,
        totalStars: stage.stars.length,
      };
    }

    current = { x: step.toX, y: step.toY, dir: step.dir };

    const starIdx = stage.stars.findIndex((s) => s.x === current.x && s.y === current.y);
    if (starIdx !== -1) {
      collectedStars.add(starIdx);
    }

    if (step.outcome === 'goal') {
      return {
        cleared: true,
        reason: 'goal',
        steps,
        collectedStars: collectedStars.size,
        totalStars: stage.stars.length,
      };
    }
  }

  return {
    cleared: false,
    reason: 'loop',
    steps,
    collectedStars: collectedStars.size,
    totalStars: stage.stars.length,
  };
}
