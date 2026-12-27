import { EXAM_QUESTIONS } from '../data/examQuestions.js';
import { recordExamResult } from '../state/progressStore.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function renderCertExamView(container, ctx) {
  const domains = ['Semua Domain', ...new Set(EXAM_QUESTIONS.map((q) => q.domain))];
  const st = ctx.examState || (ctx.examState = {
    mode: 'practice',
    domain: 'Semua Domain',
    answers: {},
    submitted: false
  });

  const visibleQuestions = st.mode === 'mock'
    ? EXAM_QUESTIONS
    : EXAM_QUESTIONS.filter((q) => st.domain === 'Semua Domain' || q.domain === st.domain);

  let scoreHtml = '';
  if (st.mode === 'mock' && st.submitted) {
    let totalRight = 0;
    const stats = {};
    for (const q of EXAM_QUESTIONS) {
      if (!stats[q.domain]) stats[q.domain] = { right: 0, total: 0 };
      stats[q.domain].total += 1;
      if (st.answers[q.id] === q.correct) {
        totalRight += 1;
        stats[q.domain].right += 1;
      }
    }
    const pct = Math.round((totalRight / EXAM_QUESTIONS.length) * 100);
    const passed = pct >= 80;
    scoreHtml = `
      <div class="callout ${passed ? 'callout-success' : 'callout-warn'} mb-12">
        <div class="callout-label">Hasil Simulasi Ujian CCNA &amp; Fixed Telco</div>
        <p style="font-size:15px"><strong>Skor Anda: ${totalRight}/${EXAM_QUESTIONS.length} (${pct}%)</strong> &mdash; ${passed ? 'SIAP mengambil ujian sertifikasi dasar!' : 'Terus ulangi domain yang skornya masih di bawah 80%.'}</p>
        <div class="stat-grid mt-12">
          ${Object.entries(stats).map(([dom, val]) => `
            <div class="stat-card">
              <div class="stat-label">${esc(dom)}</div>
              <div class="stat-value">${val.right}/${val.total} (${Math.round((val.right / val.total) * 100)}%)</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  const answeredCount = visibleQuestions.filter((q) => st.answers[q.id] !== undefined).length;

  container.innerHTML = `
    <div class="view-header">
      <div>
        <h2 class="view-title">Bank Soal Skenario CCNA 200-301 &amp; Kasus Corporate Fixed Telco</h2>
        <p class="view-desc">Uji pemahaman membaca tabel routing, subnetting WAN, failover OSPF/Static, L2VPN vs MPLS L3VPN, serta kebijakan BGP On-Net CDN vs Uplink Internasional.</p>
      </div>
      ${ctx.progress.bestExamScore !== null ? `<span class="badge badge-up">Skor Terbaik: ${ctx.progress.bestExamScore}%</span>` : ''}
    </div>

    <section class="panel mb-12">
      <div class="panel-header">
        <div class="filter-row">
          <button id="btn-mode-practice" class="btn ${st.mode === 'practice' ? 'btn-primary' : 'btn-secondary'} btn-sm" type="button">Mode Latihan (Umpan Balik Langsung)</button>
          <button id="btn-mode-mock" class="btn ${st.mode === 'mock' ? 'btn-primary' : 'btn-secondary'} btn-sm" type="button">Mode Ujian Lengkap (${EXAM_QUESTIONS.length} Soal)</button>
        </div>

        <div class="filter-row">
          ${st.mode === 'practice' ? `
            <select id="exam-domain-select" class="select-input" aria-label="Filter topik ujian">
              ${domains.map((d) => `<option value="${esc(d)}" ${st.domain === d ? 'selected' : ''}>${esc(d)}</option>`).join('')}
            </select>
          ` : `
            <span class="badge badge-connected">Terjawab: ${answeredCount}/${EXAM_QUESTIONS.length}</span>
            <button id="btn-submit-mock" class="btn btn-success btn-sm" type="button">Kumpulkan &amp; Hitung Skor</button>
          `}
          <button id="btn-reset-exam" class="btn btn-secondary btn-sm" type="button">Ulangi Jawaban</button>
        </div>
      </div>
    </section>

    ${scoreHtml}

    <div style="display:flex;flex-direction:column;gap:14px">
      ${visibleQuestions.map((q, idx) => {
        const picked = st.answers[q.id];
        const showEval = (st.mode === 'practice' && picked !== undefined) || (st.mode === 'mock' && st.submitted);
        return `
          <article class="panel">
            <div class="panel-body">
              <div class="filter-row mb-12" style="justify-content:space-between">
                <span class="badge badge-static">Soal ${idx + 1}</span>
                <span class="badge badge-connected">${esc(q.domain)}</span>
              </div>
              <p style="white-space:pre-line;font-weight:600;margin-bottom:10px">${esc(q.question)}</p>
              <div class="quiz-options">
                ${q.options.map((opt, optIdx) => {
                  let cls = '';
                  if (showEval) {
                    if (optIdx === q.correct) cls = 'is-correct';
                    else if (optIdx === picked) cls = 'is-wrong';
                  } else if (picked === optIdx) {
                    cls = 'is-active';
                  }
                  const activeStyle = (!showEval && picked === optIdx) ? 'border-color:var(--accent-primary);background:var(--accent-primary-soft);font-weight:600;' : '';
                  return `<button class="quiz-option-btn exam-opt-btn ${cls}" style="${activeStyle}" data-qid="${q.id}" data-opt="${optIdx}" type="button">${esc(opt)}</button>`;
                }).join('')}
              </div>
              ${showEval ? `
                <div class="quiz-explanation">
                  <strong>${picked === q.correct ? 'Benar!' : (picked === undefined ? 'Belum dijawab.' : 'Kurang tepat.')}</strong>
                  ${esc(q.explanation)}
                </div>
              ` : ''}
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;

  container.querySelector('#btn-mode-practice')?.addEventListener('click', () => {
    st.mode = 'practice';
    st.submitted = false;
    renderCertExamView(container, ctx);
  });

  container.querySelector('#btn-mode-mock')?.addEventListener('click', () => {
    st.mode = 'mock';
    st.submitted = false;
    renderCertExamView(container, ctx);
  });

  container.querySelector('#exam-domain-select')?.addEventListener('change', (e) => {
    st.domain = e.target.value;
    renderCertExamView(container, ctx);
  });

  container.querySelector('#btn-reset-exam')?.addEventListener('click', () => {
    st.answers = {};
    st.submitted = false;
    renderCertExamView(container, ctx);
  });

  container.querySelector('#btn-submit-mock')?.addEventListener('click', () => {
    st.submitted = true;
    let right = 0;
    const domainStats = {};
    for (const q of EXAM_QUESTIONS) {
      if (!domainStats[q.domain]) domainStats[q.domain] = { right: 0, total: 0 };
      domainStats[q.domain].total += 1;
      if (st.answers[q.id] === q.correct) {
        right += 1;
        domainStats[q.domain].right += 1;
      }
    }
    const pct = Math.round((right / EXAM_QUESTIONS.length) * 100);
    recordExamResult(ctx.progress, pct, domainStats);
    ctx.onProgressChange();
    ctx.showToast(`Skor ujian disimpan: ${pct}% (${right}/${EXAM_QUESTIONS.length}).`, pct >= 80 ? 'success' : 'warn');
    renderCertExamView(container, ctx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  container.querySelectorAll('.exam-opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (st.mode === 'mock' && st.submitted) return;
      st.answers[btn.dataset.qid] = Number(btn.dataset.opt);
      renderCertExamView(container, ctx);
    });
  });
}
