import test from 'node:test';
import assert from 'node:assert/strict';

import { parseCidr, ipInPrefix } from '../src/engine/subnetEngine.js';
import { selectBestRoute, tracePacketFlow } from '../src/engine/routingEngine.js';
import { cloneTopologyState } from '../src/data/topologies.js';
import { WORK_ORDERS } from '../src/data/workOrders.js';
import { executeCliCommand } from '../src/components/MiniCliTerminal.js';

test('Subnet engine accurately computes /30, /31 (RFC 3021), /29, and /24', () => {
  const p30 = parseCidr('203.130.10.1', 30);
  assert.equal(p30.network, '203.130.10.0');
  assert.equal(p30.broadcast, '203.130.10.3');
  assert.equal(p30.usableHosts, 2);
  assert.equal(p30.peIp, '203.130.10.1');
  assert.equal(p30.cpeIp, '203.130.10.2');
  assert.equal(p30.wildcard, '0.0.0.3');

  const p31 = parseCidr('172.16.10.0', 31);
  assert.equal(p31.usableHosts, 2);
  assert.equal(p31.peIp, '172.16.10.0');
  assert.equal(p31.cpeIp, '172.16.10.1');

  const p29 = parseCidr('103.50.20.10', 29);
  assert.equal(p29.network, '103.50.20.8');
  assert.equal(p29.broadcast, '103.50.20.15');
  assert.equal(p29.usableHosts, 6);

  assert.equal(ipInPrefix('103.200.1.10', '103.200.1.0/24'), true);
  assert.equal(ipInPrefix('103.200.2.10', '103.200.1.0/24'), false);
});

test('Longest Prefix Match beats lower AD, and Floating Static takes over on link down', () => {
  const routes = [
    { prefix: '0.0.0.0/0', protocol: 'static', ad: 1, nextNodeId: 'igw', outLinkId: 'l-igw' },
    { prefix: '103.200.1.0/24', protocol: 'ospf', ad: 110, nextNodeId: 'cdn', outLinkId: 'l-cdn' }
  ];
  const links = [{ id: 'l-igw', status: 'up' }, { id: 'l-cdn', status: 'up' }];
  const res = selectBestRoute(routes, '103.200.1.10', { links });
  assert.equal(res.winningRoute.nextNodeId, 'cdn');
  assert.match(res.reason, /Longest Prefix Match/i);

  const failoverRoutes = [
    { prefix: '0.0.0.0/0', protocol: 'static', ad: 1, nextNodeId: 'pe-main', outLinkId: 'main' },
    { prefix: '0.0.0.0/0', protocol: 'static', ad: 250, nextNodeId: 'pe-bkp', outLinkId: 'bkp' }
  ];
  const downLinks = [{ id: 'main', status: 'down' }, { id: 'bkp', status: 'up' }];
  const fo = selectBestRoute(failoverRoutes, '8.8.8.8', { links: downLinks });
  assert.equal(fo.winningRoute.nextNodeId, 'pe-bkp');
});

test('L2VPN QinQ preserves IP TTL, adds S-VLAN 2500, and drops on S-VLAN or MTU mismatch', () => {
  const state = cloneTopologyState('topo-l2vpn');
  const okTrace = tracePacketFlow(state, state.flows[0]);
  assert.equal(okTrace.ok, true);
  const metroHops = okTrace.hops.filter((h) => h.plane === 'L2-QinQ');
  assert.equal(metroHops.length, 3);
  for (const h of metroHops) {
    assert.equal(h.ttlBefore, h.ttlAfter, 'L2 switch must NOT decrement IP TTL');
  }
  assert.equal(metroHops[0].header.sVlan, 2500);
  assert.equal(metroHops[0].header.cVlan, 10);

  // S-VLAN mismatch
  const mismatch = cloneTopologyState('topo-l2vpn');
  mismatch.applyFault(mismatch, 'fault-l2-svlan');
  const mTrace = tracePacketFlow(mismatch, mismatch.flows[0]);
  assert.equal(mTrace.ok, false);
  assert.equal(mTrace.status, 'DROPPED_SVLAN_MISMATCH');

  // MTU mismatch
  const mtuBad = cloneTopologyState('topo-l2vpn');
  mtuBad.applyFault(mtuBad, 'fault-l2-mtu');
  const mtuTrace = tracePacketFlow(mtuBad, mtuBad.flows[0]);
  assert.equal(mtuTrace.ok, false);
  assert.equal(mtuTrace.status, 'DROPPED_MTU_EXCEEDED');
});

test('MPLS L3VPN isolates overlapping VRFs, swaps label in P-Core, and fails on RT mismatch', () => {
  const state = cloneTopologyState('topo-l3vpn');
  const bankTrace = tracePacketFlow(state, state.flows[0]);
  const retailTrace = tracePacketFlow(state, state.flows[1]);
  assert.equal(bankTrace.ok, true);
  assert.equal(retailTrace.ok, true);

  const peJkt = bankTrace.hops.find((h) => h.nodeId === 'pe-jkt');
  const pCore = bankTrace.hops.find((h) => h.nodeId === 'p-core');
  assert.equal(peJkt.header.mplsLabel, 1042);
  assert.equal(pCore.header.mplsLabel, 2088);

  state.applyFault(state, 'fault-l3-rt');
  const badBank = tracePacketFlow(state, state.flows[0]);
  const stillOkRetail = tracePacketFlow(state, state.flows[1]);
  assert.equal(badBank.ok, false);
  assert.equal(badBank.status, 'DROPPED_RT_MISMATCH');
  assert.equal(stillOkRetail.ok, true, 'VRF-RETAIL-B must stay isolated and UP');
});

test('Telco Service Edge separates On-Net CDN, Domestic IXP, and International SG/HK + WO-04 fix', () => {
  const state = cloneTopologyState('topo-edge');
  const cdnFlow = state.flows.find((f) => f.id === 'f-cdn');
  const ixpFlow = state.flows.find((f) => f.id === 'f-ixp');
  const intlFlow = state.flows.find((f) => f.id === 'f-intl');

  const tCdn = tracePacketFlow(state, cdnFlow);
  const tIxp = tracePacketFlow(state, ixpFlow);
  const tIntl = tracePacketFlow(state, intlFlow);

  assert.equal(tCdn.ok, true);
  assert.equal(tIxp.ok, true);
  assert.equal(tIntl.ok, true);
  assert.ok(tCdn.roundTripMs < tIxp.roundTripMs);
  assert.ok(tIxp.roundTripMs < tIntl.roundTripMs);

  // Submarine SG cut fails over to HK without hurting CDN or IXP
  const cut = cloneTopologyState('topo-edge');
  cut.applyFault(cut, 'fault-edge-sg-cut');
  const cutIntl = tracePacketFlow(cut, cut.flows.find((f) => f.id === 'f-intl'));
  const cutCdn = tracePacketFlow(cut, cut.flows.find((f) => f.id === 'f-cdn'));
  assert.equal(cutIntl.ok, true);
  assert.match(cutIntl.servicePipe, /Hong Kong|HK/i);
  assert.ok(cutIntl.roundTripMs > tIntl.roundTripMs);
  assert.equal(cutCdn.ok, true);

  // Customer /24 not exported at IGW causes return-path drop
  const noExp = cloneTopologyState('topo-edge');
  noExp.applyFault(noExp, 'fault-edge-no-export');
  const expTrace = tracePacketFlow(noExp, noExp.flows.find((f) => f.id === 'f-intl'));
  assert.equal(expTrace.ok, false);
  assert.equal(expTrace.status, 'DROPPED_NO_RETURN_ROUTE');

  // WO-04 CDN Tromboning solved via Mini-CLI
  const wo4 = WORK_ORDERS.find((w) => w.id === 'WO-04');
  const woState = cloneTopologyState(wo4.topologyId);
  woState.applyFault(woState, wo4.initialFaultId);
  assert.equal(wo4.validate(woState).solved, false);
  executeCliCommand('bgp advertise-cdn', { topoState: woState, deviceId: 'edge-core', activeFlow: woState.flows[0] });
  assert.equal(wo4.validate(woState).solved, true);
});
