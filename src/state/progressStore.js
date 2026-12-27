/**
 * Client-side persistence store (localStorage) for learner progress, theme, and JSON backup.
 */

const STORAGE_KEY = 'telcoroute_lab_progress_v1';

const DEFAULT_STATE = {
  theme: 'dark',
  completedModules: [],
  moduleQuizAnswers: {},
  solvedWorkOrders: [],
  bestExamScore: null,
  lastExamDomainStats: null,
  drillsSolved: 0
};

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
      solvedWorkOrders: Array.isArray(parsed.solvedWorkOrders) ? parsed.solvedWorkOrders : [],
      moduleQuizAnswers: parsed.moduleQuizAnswers && typeof parsed.moduleQuizAnswers === 'object' ? parsed.moduleQuizAnswers : {}
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveProgress(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function markModuleDone(state, moduleId) {
  if (!state.completedModules.includes(moduleId)) {
    state.completedModules.push(moduleId);
    saveProgress(state);
  }
}

export function markWorkOrderSolved(state, woId) {
  if (!state.solvedWorkOrders.includes(woId)) {
    state.solvedWorkOrders.push(woId);
    saveProgress(state);
    return true;
  }
  return false;
}

export function recordExamResult(state, percentage, domainStats) {
  if (state.bestExamScore === null || percentage > state.bestExamScore) {
    state.bestExamScore = percentage;
  }
  state.lastExamDomainStats = domainStats;
  saveProgress(state);
}

export function exportProgressJson(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `telcoroute-progress-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function resetProgressState() {
  saveProgress(DEFAULT_STATE);
  return { ...DEFAULT_STATE };
}
