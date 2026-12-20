import { isExercisePassed } from './progress.mjs';

export function getDomainState(pack, progress) {
  const passedIds = new Set();
  for (const exercise of pack.allExercises) {
    if (isExercisePassed(progress, pack.id, exercise.id)) {
      passedIds.add(exercise.id);
    }
  }

  const corePassed = pack.coreExercises.filter((exercise) => passedIds.has(exercise.id)).length;
  const extensionPassed = pack.extensionExercises.filter((exercise) => passedIds.has(exercise.id)).length;
  const coreTotal = pack.coreExercises.length;
  const extensionTotal = pack.extensionExercises.length;
  const coreComplete = coreTotal > 0 && corePassed === coreTotal;
  const extensionUnlocked = coreComplete;
  const hasExtensions = extensionTotal > 0;

  let nextExercise = pack.coreExercises.find((exercise) => !passedIds.has(exercise.id)) ?? null;
  let nextTier = nextExercise ? 'core' : null;
  if (!nextExercise && coreComplete && hasExtensions) {
    nextExercise = pack.extensionExercises.find((exercise) => !passedIds.has(exercise.id)) ?? null;
    nextTier = nextExercise ? 'extension' : null;
  }

  const complete = coreComplete && extensionPassed === extensionTotal;
  return {
    coreTotal,
    corePassed,
    coreComplete,
    extensionTotal,
    extensionPassed,
    extensionUnlocked,
    hasExtensions,
    passedIds,
    nextExercise,
    nextTier,
    complete,
  };
}

export function canVerifyExercise(pack, state, exercise) {
  if (!exercise) {
    return { allowed: false, message: 'Exercise not found' };
  }
  if (exercise.stage === 'extension' && !state.extensionUnlocked) {
    return {
      allowed: false,
      message: '80% Extension is locked until all 20% Core exercises pass',
    };
  }
  return { allowed: true, message: '' };
}
