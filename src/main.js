import './styles/tokens.css';
import './styles/layout.css';
import './styles/components.css';

import { CURRICULUM_MODULES } from './data/curriculum.js';
import { WORK_ORDERS } from './data/workOrders.js';
import { exportProgressJson, loadProgress, resetProgressState, saveProgress } from './state/progressStore.js';
import { renderRoadmapView } from './components/RoadmapView.js';
import { createSimulatorController } from './components/TopologySimulator.js';
import { renderCliRosettaView } from './components/CliRosettaView.js';
import { renderSubnetWorkbench } from './components/SubnetWorkbench.js';
import { renderCertExamView } from './components/CertExamView.js';
import { disposeActiveStage } from './three/stageManager.js';

const progress = loadProgress();
let currentView = 'roadmap';

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const icon = document.getElementById('theme-toggle-icon');
  if (icon) icon.innerHTML = theme === 'dark' ? '&#9788;' : '&#9790;';
}

function updateMasteryHeader() {
  const modEl = document.getElementById('mastery-modules');
  const woEl = document.getElementById('mastery-wo');
  const exEl = document.getElementById('mastery-exam');
  if (modEl) modEl.textContent = `${progress.completedModules.length}/${CURRICULUM_MODULES.length} Modul`;
  if (woEl) woEl.textContent = `${progress.solvedWorkOrders.length}/${WORK_ORDERS.length} WO`;
  if (exEl) exEl.textContent = progress.bestExamScore !== null ? `Ujian ${progress.bestExamScore}%` : 'Ujian —';
}

function showToast(message, variant = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast ${variant === 'success' ? 'is-success' : (variant === 'warn' ? 'is-warn' : '')}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

const appCtx = {
  progress,
  selectedModuleId: CURRICULUM_MODULES[0].id,
  onProgressChange: updateMasteryHeader,
  showToast,
  onOpenSimulator: (topoId, woId = null) => {
    simulator.openTopology(topoId, woId);
    switchView('simulator');
  }
};

const simulator = createSimulatorController(appCtx);
const mainEl = document.getElementById('main-content');

function switchView(viewName) {
  disposeActiveStage();
  if (currentView === 'simulator' && viewName !== 'simulator') {
    simulator.dispose();
  }
  currentView = viewName;

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.view === viewName);
  });

  if (viewName === 'roadmap') renderRoadmapView(mainEl, appCtx);
  else if (viewName === 'simulator') simulator.render(mainEl);
  else if (viewName === 'rosetta') renderCliRosettaView(mainEl, appCtx);
  else if (viewName === 'subnet') renderSubnetWorkbench(mainEl, appCtx);
  else if (viewName === 'exam') renderCertExamView(mainEl, appCtx);

  window.scrollTo({ top: 0, behavior: 'auto' });
}

document.querySelectorAll('.nav-tab').forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

document.getElementById('theme-toggle')?.addEventListener('click', () => {
  progress.theme = progress.theme === 'dark' ? 'light' : 'dark';
  saveProgress(progress);
  applyTheme(progress.theme);
});

// Backup modal wiring
const modal = document.getElementById('backup-modal');
const feedback = document.getElementById('backup-feedback');
document.getElementById('btn-progress-backup')?.addEventListener('click', () => {
  feedback.textContent = '';
  modal.hidden = false;
});
document.getElementById('backup-modal-close')?.addEventListener('click', () => {
  modal.hidden = true;
});
modal?.addEventListener('click', (e) => {
  if (e.target === modal) modal.hidden = true;
});

document.getElementById('btn-export-progress')?.addEventListener('click', () => {
  exportProgressJson(progress);
  feedback.textContent = 'File backup JSON berhasil diunduh.';
});

document.getElementById('input-import-progress')?.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    Object.assign(progress, parsed);
    saveProgress(progress);
    applyTheme(progress.theme || 'dark');
    updateMasteryHeader();
    switchView(currentView);
    feedback.textContent = 'Progres belajar berhasil dipulihkan!';
    showToast('Progres belajar berhasil di-import.', 'success');
  } catch {
    feedback.textContent = 'File JSON tidak valid.';
  }
  e.target.value = '';
});

document.getElementById('btn-reset-progress')?.addEventListener('click', () => {
  const fresh = resetProgressState();
  Object.assign(progress, fresh);
  applyTheme(progress.theme);
  updateMasteryHeader();
  switchView(currentView);
  feedback.textContent = 'Seluruh progres telah di-reset.';
});

// Initial bootstrap
applyTheme(progress.theme || 'dark');
updateMasteryHeader();
switchView('roadmap');
