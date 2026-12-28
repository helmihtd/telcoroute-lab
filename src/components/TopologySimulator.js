import { TOPOLOGIES, cloneTopologyState } from '../data/topologies.js';
import { WORK_ORDERS } from '../data/workOrders.js';
import { tracePacketFlow } from '../engine/routingEngine.js';
import { markWorkOrderSolved } from '../state/progressStore.js';
import { renderPacketXRay } from './PacketXRayInspector.js';
import { executeCliCommand, renderMiniCli } from './MiniCliTerminal.js';
import { mountTopology3D } from '../three/topology3dView.js';
import { disposeActiveStage } from '../three/stageManager.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function getNodeColor(role) {
  if (role === 'cdn') return 'var(--status-up)';
  if (role === 'ixp') return 'var(--status-warn)';
  if (role === 'igw' || role === 'mpls-core') return 'var(--accent-mpls)';
  if (role === 'l2-switch') return 'var(--accent-qinq)';
  if (role === 'pe') return 'var(--accent-primary)';
  return 'var(--border-strong)';
}

function getLinkGeom(fromNode, toNode, curve = 0) {
  const dx = toNode.x - fromNode.x;
  const dy = toNode.y - fromNode.y;
  const isHorizontal = Math.abs(dx) >= Math.abs(dy);
  if (!curve) {
    return {
      d: `M ${fromNode.x} ${fromNode.y} L ${toNode.x} ${toNode.y}`,
      mx: (fromNode.x + toNode.x) / 2,
      my: (fromNode.y + toNode.y) / 2 + (isHorizontal ? 42 : 0)
    };
  }
  const cx = (fromNode.x + toNode.x) / 2;
  const cy = (fromNode.y + toNode.y) / 2 + curve;
  return {
    d: `M ${fromNode.x} ${fromNode.y} Q ${cx} ${cy} ${toNode.x} ${toNode.y}`,
    mx: cx,
    my: cy + (curve > 0 ? 18 : -16)
  };
}

function renderIsoHardwareIcon(role, color) {
  if (role === 'cpe' || role === 'l2-switch') {
    // Isometric 1U Router / Switch chassis with RJ45/SFP ports & LEDs
    return `
      <g transform="translate(-32, -20)">
        <polygon points="8,10 54,10 62,18 16,18" fill="${color}" opacity="0.35" stroke="${color}" stroke-width="1.4"></polygon>
        <rect x="8" y="18" width="46" height="18" rx="3" fill="var(--bg-elevated)" stroke="${color}" stroke-width="1.6"></rect>
        <polygon points="54,18 62,18 62,31 54,36" fill="var(--bg-panel)" stroke="${color}" stroke-width="1.2"></polygon>
        <rect x="13" y="23" width="6" height="7" rx="1" fill="var(--accent-mpls)"></rect>
        <rect x="21" y="23" width="6" height="7" rx="1" fill="var(--accent-mpls)"></rect>
        <rect x="29" y="23" width="6" height="7" rx="1" fill="var(--bg-subtle)"></rect>
        <rect x="40" y="23" width="10" height="7" rx="1" fill="var(--status-warn)"></rect>
        <circle cx="16" cy="21" r="1.4" fill="var(--status-up)"></circle>
      </g>
    `;
  }
  if (role === 'host' || role === 'cdn' || role === 'ixp' || role === 'cloud') {
    // Isometric Server Rack / Building tower
    return `
      <g transform="translate(-22, -30)">
        <polygon points="6,8 34,2 44,8 16,14" fill="${color}" opacity="0.35" stroke="${color}" stroke-width="1.4"></polygon>
        <rect x="6" y="10" width="28" height="36" rx="3" fill="var(--bg-elevated)" stroke="${color}" stroke-width="1.6"></rect>
        <polygon points="34,10 44,6 44,40 34,46" fill="var(--bg-panel)" stroke="${color}" stroke-width="1.3"></polygon>
        <rect x="10" y="16" width="20" height="5" rx="1" fill="var(--bg-subtle)"></rect>
        <rect x="10" y="24" width="20" height="5" rx="1" fill="var(--bg-subtle)"></rect>
        <rect x="10" y="32" width="20" height="5" rx="1" fill="var(--bg-subtle)"></rect>
        <circle cx="27" cy="18.5" r="1.5" fill="var(--status-up)"></circle>
        <circle cx="27" cy="26.5" r="1.5" fill="${color}"></circle>
      </g>
    `;
  }
  // Carrier PE / P-Core / IGW modular chassis
  return `
    <g transform="translate(-26, -28)">
      <polygon points="6,9 40,2 50,8 16,15" fill="${color}" opacity="0.38" stroke="${color}" stroke-width="1.4"></polygon>
      <rect x="6" y="11" width="34" height="33" rx="3" fill="var(--bg-elevated)" stroke="${color}" stroke-width="1.7"></rect>
      <polygon points="40,11 50,7 50,37 40,44" fill="var(--bg-panel)" stroke="${color}" stroke-width="1.3"></polygon>
      <rect x="10" y="16" width="5" height="22" rx="1" fill="${color}" opacity="0.55"></rect>
      <rect x="17" y="16" width="5" height="22" rx="1" fill="${color}" opacity="0.55"></rect>
      <rect x="24" y="16" width="5" height="22" rx="1" fill="${color}" opacity="0.55"></rect>
      <rect x="31" y="16" width="5" height="22" rx="1" fill="var(--bg-subtle)"></rect>
      <circle cx="12.5" cy="19" r="1.3" fill="var(--status-up)"></circle>
      <circle cx="19.5" cy="19" r="1.3" fill="var(--status-up)"></circle>
      <circle cx="26.5" cy="19" r="1.3" fill="var(--status-up)"></circle>
    </g>
  `;
}

function buildSvgMarkup(topoState, trace, currentHopIdx, selectedDeviceId) {
  const hops = trace?.hops || [];
  const activeHop = hops[currentHopIdx] || null;
  const activeLinkSet = new Set(trace?.traversedLinkIds || []);
  const isMplsTrace = hops.some((h) => h.header?.mplsLabel != null);
  const isQinQTrace = hops.some((h) => h.plane === 'L2-QinQ');

  const nodeEls = topoState.nodes.map((node) => {
    const color = getNodeColor(node.role);
    const isSelected = node.id === selectedDeviceId;
    const isCurrent = activeHop && activeHop.nodeId === node.id;
    const isDrop = isCurrent && activeHop.status === 'drop';
    let cls = 'svg-node';
    if (isSelected) cls += ' is-selected';
    if (isCurrent) cls += isDrop ? ' is-drop-hop' : ' is-current-hop';

    const rawSub = node.subtitle || node.role.toUpperCase();
    const subText = rawSub.length > 22 ? `${rawSub.slice(0, 21)}…` : rawSub;
    return `
      <g class="${cls}" data-node-id="${esc(node.id)}" transform="translate(${node.x}, ${node.y})">
        ${isCurrent ? `<ellipse cx="0" cy="18" rx="44" ry="12" fill="none" stroke="${isDrop ? 'var(--status-down)' : 'var(--status-up)'}" stroke-width="2.5"></ellipse>` : ''}
        ${renderIsoHardwareIcon(node.role, isDrop ? 'var(--status-down)' : color)}
        <text x="0" y="34" text-anchor="middle" fill="var(--text-primary)" font-size="10.5" font-weight="700">${esc(node.label)}</text>
        <text x="0" y="47" text-anchor="middle" fill="var(--text-muted)" font-size="8.6" font-family="var(--font-mono)">${esc(subText)}</text>
      </g>
    `;
  }).join('');

  const linkPaths = [];
  const linkLabels = [];
  topoState.links.forEach((link) => {
    const a = topoState.nodes.find((n) => n.id === link.from);
    const b = topoState.nodes.find((n) => n.id === link.to);
    if (!a || !b) return;
    const geom = getLinkGeom(a, b, link.curve || 0);
    const isTraversed = activeLinkSet.has(link.id);
    const isDown = link.status !== 'up';
    let cls = 'svg-link';
    if (isDown) cls += ' is-down';
    else if (isTraversed) {
      if (link.isBackup) cls += ' is-backup-active';
      else if (isMplsTrace) cls += ' is-mpls-path';
      else if (isQinQTrace) cls += ' is-qinq-path';
      else cls += ' is-active-path';
    }
    const displayLabel = (isDown ? 'PUTUS: ' : '') + link.label;
    const pillW = Math.min(126, Math.max(58, displayLabel.length * 6 + 12));
    linkPaths.push(`<g class="svg-link-group" data-link-id="${esc(link.id)}"><path d="${geom.d}" class="${cls}" /></g>`);
    linkLabels.push(`
      <g class="svg-link-group" data-link-id="${esc(link.id)}" style="cursor:pointer">
        <rect x="${geom.mx - pillW / 2}" y="${geom.my - 9}" width="${pillW}" height="17" rx="4" fill="var(--bg-panel)" stroke="var(--border-subtle)" opacity="0.97"></rect>
        <text x="${geom.mx}" y="${geom.my + 2.5}" text-anchor="middle" fill="${isDown ? 'var(--status-down)' : 'var(--text-secondary)'}" font-size="8.8" font-family="var(--font-mono)" font-weight="600">${esc(displayLabel.length > 18 ? `${displayLabel.slice(0, 17)}…` : displayLabel)}</text>
      </g>
    `);
  });

  let packetMarker = '';
  if (activeHop) {
    const curNode = topoState.nodes.find((n) => n.id === activeHop.nodeId);
    if (curNode) {
      const markerColor = activeHop.status === 'drop' ? 'var(--status-down)' : (isMplsTrace ? 'var(--accent-mpls)' : (isQinQTrace ? 'var(--accent-qinq)' : 'var(--status-up)'));
      packetMarker = `
        <g transform="translate(${curNode.x}, ${curNode.y - 44})">
          <rect x="-34" y="-12" width="68" height="19" rx="9" fill="${markerColor}"></rect>
          <text x="0" y="1.5" text-anchor="middle" fill="#07111c" font-size="9.5" font-weight="700" font-family="var(--font-mono)">${activeHop.status === 'drop' ? 'DROP!' : `HOP ${currentHopIdx + 1}`}</text>
        </g>
      `;
    }
  }

  return `
    <svg class="topology-svg" viewBox="0 0 920 420" role="img" aria-label="Skema Hardware 2.5D ${esc(topoState.title)}">
      ${linkPaths.join('')}
      ${nodeEls}
      ${linkLabels.join('')}
      ${packetMarker}
    </svg>
  `;
}

export function createSimulatorController(ctx) {
  const sim = {
    topologyId: ctx.initialTopologyId || 'topo-edge',
    topoState: cloneTopologyState(ctx.initialTopologyId || 'topo-edge'),
    activeFlowId: null,
    activeFaults: new Set(),
    activeWorkOrderId: null,
    selectedDeviceId: null,
    currentHopIdx: 0,
    isPlaying: false,
    timerId: null,
    cliHistory: [],
    lastVendorHint: 'Ketik "help" untuk daftar perintah verifikasi & perbaikan lab.',
    viewMode: '3d'
  };

  function syncDefaults() {
    sim.activeFlowId = sim.topoState.flows[0]?.id || null;
    sim.selectedDeviceId = sim.topoState.nodes[1]?.id || sim.topoState.nodes[0]?.id;
    sim.currentHopIdx = 0;
  }
  syncDefaults();

  function stopAnim() {
    if (sim.timerId) {
      clearInterval(sim.timerId);
      sim.timerId = null;
    }
    sim.isPlaying = false;
  }

  function rebuildTopologyWithFaults() {
    sim.topoState = cloneTopologyState(sim.topologyId);
    for (const fId of sim.activeFaults) {
      sim.topoState.applyFault(sim.topoState, fId);
    }
    if (!sim.topoState.flows.some((f) => f.id === sim.activeFlowId)) {
      sim.activeFlowId = sim.topoState.flows[0]?.id || null;
    }
  }

  function loadTopology(topoId, workOrder = null) {
    stopAnim();
    sim.topologyId = topoId;
    sim.activeFaults.clear();
    sim.cliHistory = [];
    if (workOrder) {
      sim.activeWorkOrderId = workOrder.id;
      sim.activeFaults.add(workOrder.initialFaultId);
      rebuildTopologyWithFaults();
      sim.activeFlowId = workOrder.defaultFlowId;
      sim.selectedDeviceId = workOrder.defaultDeviceId;
      sim.cliHistory.push({ type: 'warn', text: `[TIKET AKTIF] ${workOrder.title}: ${workOrder.scenario}` });
    } else {
      sim.activeWorkOrderId = null;
      rebuildTopologyWithFaults();
      syncDefaults();
    }
    sim.currentHopIdx = 0;
  }

  function getActiveFlow() {
    return sim.topoState.flows.find((f) => f.id === sim.activeFlowId) || sim.topoState.flows[0];
  }

  function getCurrentTrace() {
    return tracePacketFlow(sim.topoState, getActiveFlow());
  }

  function playAnimation(container) {
    stopAnim();
    const trace = getCurrentTrace();
    sim.currentHopIdx = 0;
    sim.isPlaying = true;
    render(container);
    sim.timerId = setInterval(() => {
      if (sim.currentHopIdx < trace.hops.length - 1) {
        sim.currentHopIdx += 1;
        render(container);
      } else {
        stopAnim();
        render(container);
      }
    }, 680);
  }

  function render(container) {
    const trace = getCurrentTrace();
    if (sim.currentHopIdx >= trace.hops.length) sim.currentHopIdx = Math.max(0, trace.hops.length - 1);
    const activeFlow = getActiveFlow();
    const activeWo = sim.activeWorkOrderId ? WORK_ORDERS.find((w) => w.id === sim.activeWorkOrderId) : null;
    const woResult = activeWo ? activeWo.validate(sim.topoState) : null;

    if (activeWo && woResult?.solved) {
      const newlySolved = markWorkOrderSolved(ctx.progress, activeWo.id);
      if (newlySolved) {
        ctx.showToast(`Work Order ${activeWo.id} SELESAI! Progres tersimpan.`, 'success');
        ctx.onProgressChange();
      }
    }

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h2 class="view-title">Visual Topology, Packet X-Ray &amp; Corporate Work Order Studio</h2>
          <p class="view-desc">${esc(sim.topoState.description)}</p>
        </div>
        <span class="badge badge-static">${esc(sim.topoState.serviceTag)}</span>
      </div>

      <section class="sim-toolbar" aria-label="Kontrol Simulator">
        <div class="sim-toolbar-row">
          <div class="topology-pills">
            ${TOPOLOGIES.map((t) => `
              <button id="pill-${t.id}" class="topo-pill ${t.id === sim.topologyId ? 'is-active' : ''}" data-topo-id="${t.id}" type="button">
                ${esc(t.shortLabel)}
              </button>
            `).join('')}
          </div>
          <div class="filter-row">
            <label class="field-label" for="wo-select">
              Work Order:
              <select id="wo-select" class="select-input">
                <option value="">— Mode Bebas / Eksplorasi —</option>
                ${WORK_ORDERS.map((w) => `
                  <option value="${w.id}" ${sim.activeWorkOrderId === w.id ? 'selected' : ''}>
                    ${ctx.progress.solvedWorkOrders.includes(w.id) ? '✓ ' : ''}${esc(w.title)}
                  </option>
                `).join('')}
              </select>
            </label>
          </div>
        </div>

        <div class="sim-toolbar-row">
          <div class="filter-row">
            <label class="field-label" for="flow-select">
              Skenario Trafik:
              <select id="flow-select" class="select-input">
                ${sim.topoState.flows.map((f) => `<option value="${f.id}" ${f.id === activeFlow.id ? 'selected' : ''}>${esc(f.label)}</option>`).join('')}
              </select>
            </label>
          </div>

          <div class="filter-row">
            <button id="btn-sim-play" class="btn btn-primary btn-sm" type="button">${sim.isPlaying ? 'Berjalan...' : '&#9654; Play Trace'}</button>
            <button id="btn-sim-prev" class="btn btn-secondary btn-sm" type="button">&larr; Hop Prev</button>
            <button id="btn-sim-next" class="btn btn-secondary btn-sm" type="button">Hop Next &rarr;</button>
            <button id="btn-sim-reset" class="btn btn-secondary btn-sm" type="button">Reset Topologi</button>
          </div>
        </div>

        <div class="fault-bar">
          <span class="field-label">Simulasi Gangguan (Fault Injection):</span>
          ${sim.topoState.faults.map((f) => `
            <button id="btn-${f.id}" class="fault-chip ${sim.activeFaults.has(f.id) ? 'is-active' : ''}" data-fault-id="${f.id}" type="button">
              ${sim.activeFaults.has(f.id) ? '&#9888; Aktif:' : '+'} ${esc(f.label)}
            </button>
          `).join('')}
        </div>
      </section>

      ${activeWo ? `
        <section class="wo-box mb-12 ${woResult.solved ? 'is-solved' : ''}">
          <div class="sim-toolbar-row">
            <div>
              <strong>${esc(activeWo.title)}</strong> &middot; <span class="text-secondary">${esc(activeWo.customer)}</span>
              <p class="text-secondary" style="font-size:12.5px;margin-top:4px">${esc(activeWo.scenario)}</p>
            </div>
            <span class="badge ${woResult.solved ? 'badge-up' : 'badge-warn'}">${woResult.solved ? 'TIKET SELESAI' : 'MENUNGGU PERBAIKAN'}</span>
          </div>
          <ul class="wo-checklist">
            ${woResult.checklist.map((item) => `
              <li class="${item.pass ? 'is-pass' : ''}">
                <span>${item.pass ? '&#10003;' : '&#9675;'}</span>
                <span>${esc(item.label)}</span>
              </li>
            `).join('')}
          </ul>
        </section>
      ` : ''}

      <div class="sim-studio-grid">
        <div class="sim-left-col">
          <div class="panel">
            <div class="panel-header">
              <div class="filter-row">
                <span class="panel-title">${esc(sim.topoState.title)}</span>
                <span class="badge ${trace.ok ? 'badge-up' : 'badge-down'}">${trace.ok ? 'JALUR NORMAL' : esc(trace.status)}</span>
              </div>
              <div class="illus-tabs">
                <button id="btn-sim-mode-3d" class="illus-tab-btn ${sim.viewMode === '3d' ? 'is-active' : ''}" type="button">Diorama 3D Interaktif</button>
                <button id="btn-sim-mode-2d" class="illus-tab-btn ${sim.viewMode === '2.5d' ? 'is-active' : ''}" type="button">Skema Hardware 2.5D</button>
              </div>
            </div>
            <div id="sim-canvas-mount" class="canvas-wrap">
              ${sim.viewMode === '2.5d' ? buildSvgMarkup(sim.topoState, trace, sim.currentHopIdx, sim.selectedDeviceId) : ''}
            </div>
            <div class="canvas-status-strip">
              <span class="status-metric">Pipa Aktif: <strong>${esc(trace.servicePipe || '—')}</strong></span>
              <span class="status-metric">RTT Estimasi: <strong>${trace.roundTripMs != null ? `${trace.roundTripMs} ms` : 'TIMEOUT'}</strong></span>
              <span class="status-metric">Hop: <strong>${sim.currentHopIdx + 1}/${trace.hops.length}</strong></span>
            </div>
          </div>

          <div id="sim-cli-mount"></div>
        </div>

        <div class="sim-right-col">
          <div id="sim-xray-mount" class="panel"></div>
        </div>
      </div>
    `;

    // Mount 3D WebGL Diorama or clean up WebGL when in 2.5D schematic mode
    const canvasMount = container.querySelector('#sim-canvas-mount');
    if (sim.viewMode === '3d') {
      mountTopology3D(canvasMount, {
        topoState: sim.topoState,
        trace,
        currentHopIdx: sim.currentHopIdx,
        selectedDeviceId: sim.selectedDeviceId,
        onSelectNode: (nodeId) => {
          sim.selectedDeviceId = nodeId;
          const hopMatch = trace.hops.findIndex((h) => h.nodeId === nodeId);
          if (hopMatch !== -1) sim.currentHopIdx = hopMatch;
          render(container);
        }
      });
    } else {
      disposeActiveStage();
    }

    container.querySelector('#btn-sim-mode-3d')?.addEventListener('click', () => {
      sim.viewMode = '3d';
      render(container);
    });
    container.querySelector('#btn-sim-mode-2d')?.addEventListener('click', () => {
      sim.viewMode = '2.5d';
      render(container);
    });

    // Mount Packet X-Ray & Mini-CLI
    renderPacketXRay(container.querySelector('#sim-xray-mount'), {
      trace,
      currentHopIndex: sim.currentHopIdx,
      onSelectHop: (idx) => {
        stopAnim();
        sim.currentHopIdx = idx;
        render(container);
      }
    });

    renderMiniCli(container.querySelector('#sim-cli-mount'), {
      topoState: sim.topoState,
      selectedDeviceId: sim.selectedDeviceId,
      history: sim.cliHistory,
      lastVendorHint: sim.lastVendorHint,
      workOrder: activeWo,
      onSelectDevice: (devId) => {
        sim.selectedDeviceId = devId;
        render(container);
      },
      onRunCommand: (cmdText, targetDeviceId) => {
        const dev = targetDeviceId || sim.selectedDeviceId;
        const devObj = sim.topoState.nodes.find((n) => n.id === dev);
        sim.cliHistory.push({ type: 'cmd', text: `${devObj?.label || dev}# ${cmdText}` });
        const result = executeCliCommand(cmdText, {
          topoState: sim.topoState,
          deviceId: dev,
          activeFlow: getActiveFlow()
        });
        result.lines.forEach((l) => sim.cliHistory.push(l));
        sim.lastVendorHint = result.vendorHint;
        if (result.mutated) {
          const low = cmdText.toLowerCase();
          if (low === 'bgp advertise-cdn') sim.activeFaults.delete('fault-edge-trombone');
          if (low === 'bgp export-customer') sim.activeFaults.delete('fault-edge-no-export');
          if (low.startsWith('ip route ') && sim.topologyId === 'topo-ll') sim.activeFaults.delete('fault-ll-no-return');
          if (low.startsWith('svlan 2500')) sim.activeFaults.delete('fault-l2-svlan');
          if (low.startsWith('mtu ')) sim.activeFaults.delete('fault-l2-mtu');
          if (low.startsWith('route-target both 65000:101')) sim.activeFaults.delete('fault-l3-rt');
          if (low.includes('no shutdown r-an')) sim.activeFaults.delete('fault-ring-cut');
          if (low.includes('no shutdown e-sg')) sim.activeFaults.delete('fault-edge-sg-cut');
          if (low.includes('no shutdown l-wan-main')) sim.activeFaults.delete('fault-ll-fo-cut');
          if (low.includes('no shutdown d-1')) sim.activeFaults.delete('fault-dual-cut');
        }
        if (result.triggerReplay) {
          playAnimation(container);
        } else {
          render(container);
        }
      }
    });

    // Bind Controls
    container.querySelectorAll('.topo-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        loadTopology(btn.dataset.topoId, null);
        render(container);
      });
    });

    container.querySelector('#wo-select')?.addEventListener('change', (e) => {
      const woId = e.target.value;
      if (!woId) {
        loadTopology(sim.topologyId, null);
      } else {
        const wo = WORK_ORDERS.find((w) => w.id === woId);
        if (wo) loadTopology(wo.topologyId, wo);
      }
      render(container);
    });

    container.querySelector('#flow-select')?.addEventListener('change', (e) => {
      stopAnim();
      sim.activeFlowId = e.target.value;
      sim.currentHopIdx = 0;
      render(container);
    });

    container.querySelector('#btn-sim-play')?.addEventListener('click', () => playAnimation(container));
    container.querySelector('#btn-sim-prev')?.addEventListener('click', () => {
      stopAnim();
      sim.currentHopIdx = Math.max(0, sim.currentHopIdx - 1);
      render(container);
    });
    container.querySelector('#btn-sim-next')?.addEventListener('click', () => {
      stopAnim();
      sim.currentHopIdx = Math.min(trace.hops.length - 1, sim.currentHopIdx + 1);
      render(container);
    });
    container.querySelector('#btn-sim-reset')?.addEventListener('click', () => {
      loadTopology(sim.topologyId, activeWo);
      render(container);
    });

    container.querySelectorAll('.fault-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        stopAnim();
        const fId = chip.dataset.faultId;
        if (sim.activeFaults.has(fId)) sim.activeFaults.delete(fId);
        else sim.activeFaults.add(fId);
        rebuildTopologyWithFaults();
        sim.currentHopIdx = 0;
        render(container);
      });
    });

    container.querySelectorAll('.svg-node').forEach((el) => {
      el.addEventListener('click', () => {
        const nodeId = el.dataset.nodeId;
        sim.selectedDeviceId = nodeId;
        const hopMatch = trace.hops.findIndex((h) => h.nodeId === nodeId);
        if (hopMatch !== -1) sim.currentHopIdx = hopMatch;
        render(container);
      });
    });

    container.querySelectorAll('.svg-link-group').forEach((el) => {
      el.addEventListener('click', () => {
        const link = sim.topoState.links.find((l) => l.id === el.dataset.linkId);
        if (!link) return;
        link.status = link.status === 'up' ? 'down' : 'up';
        ctx.showToast(`Link ${link.label} diubah ke ${link.status.toUpperCase()}.`, link.status === 'up' ? 'success' : 'warn');
        sim.currentHopIdx = 0;
        render(container);
      });
    });
  }

  return {
    openTopology(topoId, workOrderId = null) {
      const wo = workOrderId ? WORK_ORDERS.find((w) => w.id === workOrderId) : null;
      loadTopology(topoId, wo);
    },
    render,
    dispose: stopAnim
  };
}
