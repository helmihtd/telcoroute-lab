import { CURRICULUM_MODULES } from '../data/curriculum.js';
import { markModuleDone, saveProgress } from '../state/progressStore.js';
import { renderModuleIllustration } from './ModuleIllustrations.js';
import { renderRoutingTableExplorer } from './RoutingTableExplorer.js';

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function formatBullet(text) {
  const idx = text.indexOf(':');
  if (idx > 0 && idx <= 56) {
    return `<strong class="bullet-lead">${escapeHtml(text.slice(0, idx + 1))}</strong>${escapeHtml(text.slice(idx + 1))}`;
  }
  return escapeHtml(text);
}

export function renderRoadmapView(container, ctx) {
  const { progress, onOpenSimulator, onProgressChange, showToast } = ctx;
  const activeId = ctx.selectedModuleId || CURRICULUM_MODULES[0].id;
  const activeModule = CURRICULUM_MODULES.find((m) => m.id === activeId) || CURRICULUM_MODULES[0];
  const doneCount = progress.completedModules.length;
  const pct = Math.round((doneCount / CURRICULUM_MODULES.length) * 100);
  const isDone = progress.completedModules.includes(activeModule.id);

  container.innerHTML = `
    <div class="view-header">
      <div>
        <h2 class="view-title">Roadmap Belajar Fixed Telecom: Dasar hingga Corporate &amp; Carrier Edge</h2>
        <p class="view-desc">Semua 8 modul terbuka bebas sejak awal. Ikuti urutan yang direkomendasikan dari analogi lapangan menuju bedah teknis standar CCNA, lalu langsung uji alur paketnya di Simulator Topologi.</p>
      </div>
    </div>

    <div class="roadmap-layout">
      <aside class="roadmap-sidebar" aria-label="Daftar modul kurikulum">
        <div class="roadmap-progress-box">
          <div class="roadmap-progress-meta">
            <span>Progres Kurikulum</span>
            <strong class="mono">${doneCount}/${CURRICULUM_MODULES.length} (${pct}%)</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${pct}%"></div>
          </div>
        </div>
        <div class="module-list">
          ${CURRICULUM_MODULES.map((m) => {
            const mDone = progress.completedModules.includes(m.id);
            const mActive = m.id === activeModule.id;
            return `
              <button
                id="roadmap-mod-${m.id}"
                class="module-item ${mActive ? 'is-active' : ''} ${mDone ? 'is-done' : ''}"
                data-mod-id="${m.id}"
                type="button"
              >
                <span class="module-num">${mDone ? '&#10003;' : m.number}</span>
                <span>
                  <div class="module-item-title">${escapeHtml(m.title)}</div>
                  <div class="module-item-meta">${escapeHtml(m.level)} &middot; ${escapeHtml(m.duration)}</div>
                </span>
              </button>
            `;
          }).join('')}
        </div>
      </aside>

      <article class="roadmap-article">
        <div class="article-top-meta">
          <span class="badge badge-static">Modul ${activeModule.number} / ${CURRICULUM_MODULES.length}</span>
          <span class="badge badge-connected">${escapeHtml(activeModule.level)}</span>
          <span class="badge badge-connected">${escapeHtml(activeModule.duration)}</span>
          ${isDone ? '<span class="badge badge-up">Selesai</span>' : ''}
        </div>

        <h2 class="article-title">${escapeHtml(activeModule.title)}</h2>
        <p class="article-subtitle">${escapeHtml(activeModule.subtitle)}</p>

        <div class="callout">
          <div class="callout-label">Analogi Lapangan Fixed Telco</div>
          <p>${escapeHtml(activeModule.analogy)}</p>
        </div>

        <div id="module-illustration-mount" class="mt-16"></div>

        ${activeModule.sections.map((sec) => `
          <section class="article-section">
            <h3>${escapeHtml(sec.heading)}</h3>
            ${sec.paragraphs ? sec.paragraphs.map((p) => `<p class="article-para">${escapeHtml(p)}</p>`).join('') : ''}
            ${sec.bullets ? `<ul class="article-list">${sec.bullets.map((b) => `<li>${formatBullet(b)}</li>`).join('')}</ul>` : ''}
            ${sec.table ? `
              <div class="table-wrap mt-12">
                <table class="data-table">
                  <thead>
                    <tr>${sec.table.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
                  </thead>
                  <tbody>
                    ${sec.table.rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}
                  </tbody>
                </table>
              </div>
            ` : ''}
            ${sec.tip ? `
              <div class="callout callout-warn mt-12">
                <div class="callout-label">${escapeHtml(sec.tip.label)}</div>
                <p>${escapeHtml(sec.tip.text)}</p>
              </div>
            ` : ''}
          </section>
        `).join('')}

        ${activeModule.id === 'mod-2' ? '<div id="mod2-rt-explorer-mount" class="mt-16"></div>' : ''}

        <section class="article-section">
          <h3>Contoh Konfigurasi / Output CLI (Acuan Cisco IOS)</h3>
          <pre class="code-block">${escapeHtml(activeModule.cliSnippet)}</pre>
        </section>

        <div class="article-cta-bar">
          <div>
            <strong>Siap lihat alur paketnya secara langsung?</strong>
            <div class="text-secondary" style="font-size:12.5px">Buka topologi terkait di Simulator Interaktif &amp; Packet X-Ray.</div>
          </div>
          <div class="filter-row">
            <button id="btn-open-mod-sim" class="btn btn-primary" type="button" data-topo="${activeModule.targetTopologyId}">Praktikkan di Simulator &rarr;</button>
            <button id="btn-toggle-mod-done" class="btn ${isDone ? 'btn-success' : 'btn-secondary'}" type="button">
              ${isDone ? '&#10003; Modul Selesai' : 'Tandai Selesai'}
            </button>
          </div>
        </div>

        <section class="module-quiz-card">
          <h3>Cek Pemahaman Cepat (Modul ${activeModule.number})</h3>
          ${activeModule.quizzes.map((q, qIdx) => {
            const savedIdx = progress.moduleQuizAnswers[q.id];
            const answered = savedIdx !== undefined;
            return `
              <div class="quiz-question-box">
                <p style="white-space:pre-line"><strong>${qIdx + 1}.</strong> ${escapeHtml(q.question)}</p>
                <div class="quiz-options">
                  ${q.options.map((opt, optIdx) => {
                    let cls = '';
                    if (answered) {
                      if (optIdx === q.correct) cls = 'is-correct';
                      else if (optIdx === savedIdx) cls = 'is-wrong';
                    }
                    return `
                      <button
                        class="quiz-option-btn ${cls}"
                        data-qid="${q.id}"
                        data-opt="${optIdx}"
                        data-correct="${q.correct}"
                        type="button"
                      >${escapeHtml(opt)}</button>
                    `;
                  }).join('')}
                </div>
                ${answered ? `
                  <div class="quiz-explanation">
                    <strong>${savedIdx === q.correct ? 'Tepat!' : 'Kurang tepat.'}</strong>
                    ${escapeHtml(q.explanation)}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </section>
      </article>
    </div>
  `;

  renderModuleIllustration(container.querySelector('#module-illustration-mount'), activeModule.id, ctx);
  if (activeModule.id === 'mod-2') {
    renderRoutingTableExplorer(container.querySelector('#mod2-rt-explorer-mount'), ctx);
  }

  container.querySelectorAll('.module-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.selectedModuleId = btn.dataset.modId;
      renderRoadmapView(container, ctx);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  container.querySelector('#btn-open-mod-sim')?.addEventListener('click', (e) => {
    const topoId = e.currentTarget.dataset.topo;
    onOpenSimulator(topoId);
  });

  container.querySelector('#btn-toggle-mod-done')?.addEventListener('click', () => {
    if (progress.completedModules.includes(activeModule.id)) {
      progress.completedModules = progress.completedModules.filter((id) => id !== activeModule.id);
      saveProgress(progress);
      showToast(`Modul ${activeModule.number} ditandai belum selesai.`);
    } else {
      markModuleDone(progress, activeModule.id);
      showToast(`Modul ${activeModule.number} selesai! Progres tersimpan.`, 'success');
    }
    onProgressChange();
    renderRoadmapView(container, ctx);
  });

  container.querySelectorAll('.quiz-option-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qid = btn.dataset.qid;
      const optIdx = Number(btn.dataset.opt);
      progress.moduleQuizAnswers[qid] = optIdx;
      saveProgress(progress);

      const allRight = activeModule.quizzes.every((q) => progress.moduleQuizAnswers[q.id] === q.correct);
      if (allRight && !progress.completedModules.includes(activeModule.id)) {
        markModuleDone(progress, activeModule.id);
        showToast(`Semua kuis Modul ${activeModule.number} benar! Modul otomatis selesai.`, 'success');
      }
      onProgressChange();
      renderRoadmapView(container, ctx);
    });
  });
}
