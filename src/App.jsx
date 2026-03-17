import React, { useState } from "react";
 
// ─── Design Tokens ───
const T = {
  bg: "#0B0D11", card: "#13161D", cardH: "#1A1E27", bdr: "#242831", bdrL: "#1C2029",
  tx: "#E8EAF0", txM: "#9BA3B5", txL: "#5C6478", accent: "#7C5CFC", accentL: "#7C5CFC18",
  ncm: "#3B82F6", ncmL: "#3B82F610", nkp: "#A855F7", nkpL: "#A855F710",
  nc: "#6366F1", ntx: "#22C55E", ntxL: "#22C55E10", gap: "#F97316", gapL: "#F9731610",
  rh: "#EF4444", build: "#3B82F6", operate: "#22C55E", govern: "#F59E0B",
  yes: "#22C55E", partial: "#F59E0B", no: "#EF4444",
};
const sev = { critical: "#EF4444", high: "#F97316", medium: "#EAB308", low: "#22C55E" };
const str = { strong: { bg: "#22C55E18", c: "#4ADE80" }, moderate: { bg: "#F59E0B18", c: "#FBBF24" }, growing: { bg: "#3B82F618", c: "#60A5FA" }, building: { bg: "#3B82F618", c: "#60A5FA" }, weak: { bg: "#EF444418", c: "#F87171" }, declining: { bg: "#EF444418", c: "#F87171" }, basic: { bg: "#F59E0B18", c: "#FBBF24" }, none: { bg: "#ffffff08", c: "#5C6478" }, ecosystem: { bg: "#A855F718", c: "#C084FC" }, niche: { bg: "#A855F718", c: "#C084FC" } };
const lv = { L1: { c: "#6366F1" }, L2: { c: "#06B6D4" }, L3: { c: "#A855F7" }, L4: { c: "#3B82F6" }, L5: { c: "#F59E0B" }, V1: { c: "#EC4899" }, V2: { c: "#3B82F6" }, V3: { c: "#22C55E" } };
 
// ─── Competitive Data (preserved from v3) ───
const layers = [
  { id: "L1", name: "Infrastructure", analyst: "Gartner MQ: HCI", desc: "HCI, hypervisor, storage, networking", nkp: { plays: false }, ncm: { plays: true, role: "Monitor, automate, capacity plan", products: ["AIOps Monitoring","Capacity Planning","X-Play Automation"], strength: "strong" }, competitors: [
    { vendor: "VMware/Broadcom", products: ["vSphere","vSAN","NSX"], maps_to: "ncm", closest: "Aria Operations ↔ NCM", strength: "strong", trend: "declining", notes: "Broadcom driving customers away." },
    { vendor: "Red Hat/IBM", products: ["RHEL (OS only)"], maps_to: "neither", closest: "No HCI", strength: "none", trend: "stable", notes: "No infra telemetry — structural gap." },
    { vendor: "SUSE", products: ["Harvester"], maps_to: "neither", closest: "Nascent HCI", strength: "weak", trend: "growing", notes: "Open-source HCI, young." }] },
  { id: "L2", name: "K8s Runtime", analyst: "Gartner MQ: Container Mgmt", desc: "K8s distro, cluster lifecycle, CNI, CSI", nkp: { plays: true, role: "Primary owner", products: ["NKP","NKP CLI","NKP UI"], strength: "growing", gartner: "Challenger + Forrester Leader" }, ncm: { plays: false }, competitors: [
    { vendor: "Red Hat/IBM", products: ["OCP"], maps_to: "nkp", closest: "OCP ↔ NKP", strength: "strong", trend: "stable", gartner: "Leader (3rd yr)", notes: "De facto in regulated industries." },
    { vendor: "VMware/Broadcom", products: ["Tanzu"], maps_to: "nkp", closest: "Tanzu ↔ NKP", strength: "weak", trend: "declining", notes: "Deprioritized. Tanzu refugees = opportunity." },
    { vendor: "SUSE", products: ["Rancher","RKE2","K3s"], maps_to: "nkp", closest: "RKE2 ↔ NKP", strength: "moderate", trend: "growing", gartner: "Leader (2025)", notes: "Strong OSS community." }] },
  { id: "L3", name: "Platform Services", analyst: "Gartner MQ: Container Mgmt", desc: "GitOps, CI/CD, registry, mesh, catalog", nkp: { plays: true, role: "Primary owner", products: ["Flux","Prometheus/Grafana","Istio","Harbor","Catalog"], strength: "moderate" }, ncm: { plays: false }, competitors: [
    { vendor: "Red Hat/IBM", products: ["Tekton","Argo CD","Istio","OperatorHub 300+"], maps_to: "nkp", closest: "OCP apps ↔ NKP apps", strength: "strong", trend: "growing", notes: "Widest breadth. NKP gap: no CI/CD." },
    { vendor: "SUSE", products: ["Fleet","Epinio","Longhorn"], maps_to: "nkp", closest: "Fleet ↔ Flux", strength: "moderate", trend: "stable", notes: "Fleet capable." }],
    explicit_gaps: [{ gap: "No native CI/CD pipeline", benchmark: "OpenShift Pipelines (Tekton)", severity: "high", who: "NKP" }, { gap: "Smaller catalog ecosystem", benchmark: "OperatorHub (300+)", severity: "medium", who: "NKP" }] },
  { id: "L4", name: "Multi-Cluster Mgmt", analyst: "Gartner MQ: Container Mgmt", desc: "Fleet governance, workspaces, policy", nkp: { plays: true, role: "Primary owner", products: ["Kommander","Gatekeeper/OPA","RBAC","Quotas"], strength: "moderate" }, ncm: { plays: false }, competitors: [
    { vendor: "Red Hat/IBM", products: ["RHACM"], maps_to: "nkp", closest: "RHACM ↔ Kommander", strength: "strong", trend: "growing", notes: "Dedicated fleet mgmt." },
    { vendor: "SUSE", products: ["Rancher","Fleet"], maps_to: "nkp", closest: "Rancher ↔ Kommander", strength: "moderate", trend: "stable", notes: "Core value IS multi-cluster." }],
    explicit_gaps: [{ gap: "No fleet-wide policy-as-code", benchmark: "RHACM governance", severity: "medium", who: "NKP" }] },
  { id: "L5", name: "Developer Experience", analyst: "Gartner Market Guide: IDPs", desc: "Portals, golden paths, self-service, Day 2", nkp: { plays: false, note: "No developer-facing self-service" }, ncm: { plays: true, role: "Self-Service automation hub", products: ["NCM Store","Helm Blueprints","Approvals","DSL","Runbooks"], strength: "building" }, competitors: [
    { vendor: "Red Hat/IBM", products: ["Developer Hub (Backstage)","Dev Spaces","odo","S2I"], maps_to: "ncm", closest: "Developer Hub ↔ NCM SS", strength: "strong", trend: "growing", notes: "Explicit strategic bet." },
    { vendor: "CNCF/SaaS", products: ["Backstage","Port","Cortex","OpsLevel"], maps_to: "ncm", closest: "IDPs ↔ NCM SS", strength: "ecosystem", trend: "growing", notes: "Gartner Market Guide vendors." }],
    explicit_gaps: [{ gap: "No K8s developer portal", benchmark: "Developer Hub (Backstage)", severity: "critical", who: "NCM" }, { gap: "No golden path templates for K8s", benchmark: "OCP Templates, S2I", severity: "critical", who: "NCM" }] },
];
const verticals = [
  { id: "V1", name: "Governance", desc: "Tenant policies, RBAC, compliance", nkp: { plays: true, role: "In-cluster (Gatekeeper)", products: ["Gatekeeper/OPA","NKP RBAC","Quotas"], strength: "moderate" }, ncm: { plays: true, role: "Tenant governance", products: ["Projects 2.0","Approvals (50+ conditions)","Security Central","AI Token Gov"], strength: "building" }, competitors: [
    { vendor: "Red Hat/IBM", products: ["RHACM Governance"], maps_to: "both", closest: "RHACM ↔ NKP+NCM", strength: "strong", trend: "growing", notes: "Fleet enforcement, not human approval." }],
    explicit_gaps: [{ gap: "No unified K8s + infra governance", benchmark: "RHACM", severity: "high", who: "NCM" }, { gap: "NCM-NKP governance boundary unclear", benchmark: "RHACM separation", severity: "high", who: "NCM+NKP" }] },
  { id: "V2", name: "Observability & AIOps", desc: "Infra monitoring, K8s monitoring, correlation", nkp: { plays: true, role: "K8s monitoring", products: ["Prometheus","Grafana","Thanos"], strength: "moderate" }, ncm: { plays: true, role: "Infra intelligence", products: ["AIOps (Neuron/Sizer/Signals)","NDP Entity Graph","X-Play"], strength: "building" }, competitors: [
    { vendor: "Red Hat/IBM", products: ["Instana","Turbonomic"], maps_to: "ncm", closest: "Turbonomic ↔ NCM", strength: "strong", trend: "growing", notes: "No native AOS telemetry." },
    { vendor: "Datadog/Dynatrace", products: ["Full-stack SaaS"], maps_to: "ncm", closest: "SaaS ↔ NCM", strength: "strong", trend: "growing", notes: "Market leaders. No AOS access." }],
    explicit_gaps: [{ gap: "No cross-stack correlation (shipped)", benchmark: "Turbonomic, Dynatrace", severity: "medium", who: "NCM" }, { gap: "No topology visualization", benchmark: "Dynatrace Smartscape", severity: "medium", who: "NCM" }] },
  { id: "V3", name: "Cost / FinOps", desc: "K8s cost, chargeback, budgets", nkp: { plays: true, role: "K8s cost", products: ["OpenCost"], strength: "basic" }, ncm: { plays: true, role: "Infra cost + AI Token Gov", products: ["Cost Governance","Showback","AI Token Gov (F7)"], strength: "building" }, competitors: [
    { vendor: "Kubecost/CAST AI", products: ["Kubecost","CAST AI"], maps_to: "ncm", closest: "Kubecost ↔ NCM+OpenCost", strength: "niche", trend: "growing", notes: "K8s-only. SaaS-first." }],
    explicit_gaps: [{ gap: "No unified K8s + infra cost", benchmark: "Turbonomic (closest)", severity: "high", who: "NCM" }, { gap: "No tenant-level K8s-to-infra cost", benchmark: "No one does this — opportunity", severity: "high", who: "NCM" }] },
];
 
// ─── Helpers ───
const Badge = ({ text, type = "strong" }) => { const s = str[type] || str.moderate; return <span style={{ background: s.bg, color: s.c, padding: "3px 9px", borderRadius: 4, fontSize: 10, fontWeight: 700, display: "inline-block", textTransform: "uppercase", letterSpacing: 0.3 }}>{text}</span>; };
const Chip = ({ text, color = T.txM }) => <span style={{ padding: "3px 9px", borderRadius: 4, fontSize: 10, background: `${color}12`, color, fontWeight: 600, display: "inline-block", border: `1px solid ${color}25` }}>{text}</span>;
const Dot = ({ color }) => <span style={{ width: 8, height: 8, borderRadius: "50%", background: color, display: "inline-block", flexShrink: 0 }} />;
 
// ═══ TAB 1: NUTANIX PLATFORM ═══
function PlatformTab() {
  return <div>
    <div style={{ fontSize: 11, fontWeight: 700, color: T.accent, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8 }}>Platform Architecture</div>
    <div style={{ fontSize: 22, fontWeight: 800, color: T.tx, marginBottom: 6 }}>One Platform for Apps & Data, Anywhere</div>
    <div style={{ fontSize: 13, color: T.txM, lineHeight: 1.7, maxWidth: 700, marginBottom: 24 }}>Nutanix Cloud Infrastructure spans edge to cloud. Nutanix Central provides federated management. NCM adds Build, Operate, Govern capabilities. NKP delivers enterprise Kubernetes and AI.</div>
 
    {/* Workloads */}
    <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
      {["Enterprise Apps","Modern Apps","AI/ML","Databases","Desktops"].map(w => <div key={w} style={{ flex: 1, minWidth: 120, padding: "10px 14px", background: T.card, borderRadius: 6, border: `1px solid ${T.bdr}`, textAlign: "center", fontSize: 12, fontWeight: 700, color: T.tx }}>{w}</div>)}
    </div>
 
    {/* Nutanix Central umbrella */}
    <div style={{ background: `${T.nc}10`, borderRadius: 10, border: `1px solid ${T.nc}30`, padding: "16px 20px", marginBottom: 14 }}>
      <div style={{ fontSize: 14, fontWeight: 800, color: "#818CF8", marginBottom: 12 }}>Nutanix Central</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10 }}>
        {[
          { name: "Prism Federation", sub: "Mgmt · LCM · IAM", color: T.nc },
          { name: "Cloud Manager (NCM)", sub: "Intelligent Ops · Self-Service · Cost · Security", color: T.ncm },
          { name: "K8s Fleet Manager", sub: "LCM · Security · Compliance", color: T.nkp },
          { name: "Data Governance", sub: "Security · Privacy", color: T.txL, dashed: true },
        ].map(c => <div key={c.name} style={{ padding: "12px 14px", borderRadius: 6, background: T.card, border: c.dashed ? `1px dashed ${T.bdr}` : `1px solid ${c.color}30` }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: c.color }}>{c.name}</div>
          <div style={{ fontSize: 10, color: T.txM, marginTop: 3 }}>{c.sub}</div>
        </div>)}
      </div>
    </div>
 
    {/* Data + Storage Services */}
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
      {[
        { name: "Files, Objects", sub: "NUS — unified storage" },
        { name: "Data Services for K8s", sub: "NDK — CSI, backup, DR" },
        { name: "Database Service", sub: "NDB — Oracle, Postgres, MySQL..." },
        { name: "Project Beacon", sub: "Data-centric platform (in dev)", dashed: true },
      ].map(d => <div key={d.name} style={{ padding: "12px 14px", borderRadius: 6, background: T.card, border: d.dashed ? `1px dashed ${T.bdr}` : `1px solid ${T.bdr}` }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: T.tx }}>{d.name}</div>
        <div style={{ fontSize: 10, color: T.txM, marginTop: 3 }}>{d.sub}</div>
      </div>)}
    </div>
 
    {/* NCI + NC2 + Public Cloud */}
    <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
      <div style={{ padding: "14px 18px", borderRadius: 8, background: `${T.ntx}08`, border: `1px solid ${T.ntx}25` }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: T.ntx }}>Nutanix Cloud Infrastructure</div>
        <div style={{ fontSize: 11, color: T.txM, marginTop: 4 }}>AOS · AHV · Flow · Security · DR</div>
        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>{["Edge","Private Cloud","SP","NeoCloud GPU"].map(e => <span key={e} style={{ fontSize: 9, padding: "2px 7px", borderRadius: 3, background: `${T.ntx}15`, color: T.ntx, fontWeight: 600 }}>{e}</span>)}</div>
      </div>
      <div style={{ padding: "14px 18px", borderRadius: 8, background: `${T.nkp}08`, border: `1px solid ${T.nkp}25` }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: T.nkp }}>NC2</div>
        <div style={{ fontSize: 11, color: T.txM, marginTop: 4 }}>AWS · Azure bare metal</div>
      </div>
      <div style={{ padding: "14px 18px", borderRadius: 8, background: `${T.txL}10`, border: `1px solid ${T.bdr}` }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: T.txM }}>Public Clouds</div>
        <div style={{ fontSize: 11, color: T.txL, marginTop: 4 }}>Native EKS · AKS · GCP</div>
      </div>
    </div>
 
    {/* Astra overlay */}
    <div style={{ background: `linear-gradient(135deg, ${T.accent}08, ${T.ncm}08)`, borderRadius: 10, border: `1px solid ${T.accent}25`, padding: "18px 22px" }}>
      <div style={{ fontSize: 13, fontWeight: 800, color: T.accent, marginBottom: 10 }}>Astra (AI Factory) Layer Model</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10 }}>
        {[
          { l: "L4", name: "Orchestrated Experience", owner: "NCM Self-Service", detail: "Day-0 build · Day-1 deploy · Day-2 agentic ops · Approvals · Cost · Compliance", color: T.ncm },
          { l: "L3", name: "AI PaaS / Platform Svcs", owner: "NKP Catalog", detail: "NAI · NDH · Milvus · Spark · Ray · MCP Servers · Flux · Istio · Prometheus", color: T.nkp },
          { l: "L2", name: "K8s Runtime", owner: "NKP", detail: "Kommander · Workspaces · Multi-tenancy · Path A: AHV · Path B: Linux (P0)", color: T.nkp },
          { l: "L1", name: "Infrastructure", owner: "AOS + AHV / NeoCloud", detail: "On-prem HCI · NC2 · NeoCloud GPU ($350k/node) · Cloud Native AOS", color: T.ntx },
        ].map(layer => <div key={layer.l} style={{ padding: "12px 14px", borderRadius: 6, background: T.card, borderLeft: `3px solid ${layer.color}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
            <span style={{ fontSize: 10, fontWeight: 800, color: layer.color }}>{layer.l}</span>
            <span style={{ fontSize: 8, color: T.txL, fontWeight: 600 }}>{layer.owner}</span>
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: T.tx, marginBottom: 4 }}>{layer.name}</div>
          <div style={{ fontSize: 10, color: T.txM, lineHeight: 1.5 }}>{layer.detail}</div>
        </div>)}
      </div>
    </div>
  </div>;
}
 
// ═══ TAB 2: NCM (BUILD / OPERATE / GOVERN) ═══
function NCMTab() {
  const pillars = [
    { id: "build", name: "BUILD", sub: "Provision & orchestrate across clouds + K8s", color: T.build, product: "Self-Service (Calm)",
      shipped: ["Blueprint Engine — 7 substrates (AHV, VMware, AWS, GCP, Azure, NC2, K8s)","Multi-substrate blueprints (K8s + VM in one blueprint)","App Profiles (golden path configurations)","Runtime Variables (parameterized self-service)","Environment Patching (logical → physical mapping)","NCM Store — catalog with Consumer role","DSL — Python IaC, pip install, CI/CD ready","Cloud Provider Framework — extensible CRUD for any API","NDB integration (database clone, snapshot, create)"],
      astra: [{ feat: "F2", desc: "NKP Account Provider" },{ feat: "F8", desc: "NKP Catalog Integration ('Deploy from Catalog' task)" },{ feat: "F10", desc: "Helm Chart deployment with lifecycle management + secure injection" },{ feat: "F11", desc: "AI App search, categories, anti-sprawl, Store publishing" },{ feat: "F13", desc: "Resource Groups native support" }],
      gap: "K8s substrate basic (no Helm until F10). UX designed for infra teams, not developers." },
    { id: "operate", name: "OPERATE", sub: "Streamline ops with automation + intelligence", color: T.operate, product: "Intelligent Ops (AIOps) + Runbooks",
      shipped: ["Runbook Engine — 11 task types (Shell, HTTP, Decision, Loop, Delay, VM ops)","Substrate-agnostic: SSH, WinRM, HTTP — any endpoint","X-Play — event-driven low-code automation (trigger → condition → action)","AIOps Monitoring — infra metrics via IDF/CFS/NDP pipeline","Signals — alert/event correlation, anomaly detection","Neuron — capacity planning (ARIMA/Prophet forecasting)","Sizer — zombie/bully VM identification, rightsizing","Scheduler — cron + one-time execution","Task Library — reusable tasks across runbooks/blueprints"],
      astra: [{ feat: "F12", desc: "Native AI Task Library — NAI Inference ('Brain'), NDH Search ('Memory'), NDH Ingest ('Write'), NDH Configure, NAI Finetune" }],
      gap: "No K8s Day 2 runbook templates (engine supports it; content gap). No cross-stack correlation shipped. No APM." },
    { id: "govern", name: "GOVERN", sub: "Cost management + security + compliance", color: T.govern, product: "Cost Governance + Security Central + Approvals",
      shipped: ["Approval Engine — 50+ conditions, sequential multi-stage, AD groups, cost-gated","RBAC — 5 roles (Admin, Project Admin, Developer, Consumer, Operator)","Projects 2.0 — tenant namespaces, Resource Groups, scoped IAM","Security Central — 800+ compliance checks (PCI, HIPAA, NIST, CIS)","Microsegmentation planning (IPFIX), UEBA","Cost Governance — chargeback, showback, budgeting, TCO","Showback in blueprints (estimated $/month as approval condition)"],
      astra: [{ feat: "F5", desc: "NCM Project → NKP Workspace mapping (governance bridge)" },{ feat: "F6", desc: "Account whitelisting per project + secure runtime macros" },{ feat: "F7", desc: "AI Token Governance — budget, tracking, enforcement, tool call approvals" },{ feat: "F14", desc: "VM Profiles (AMD, NVIDIA GPU support)" }],
      gap: "No K8s-specific approval conditions (until F5/F6). Security Central doesn't cover K8s. Cost Gov doesn't include K8s workload cost." },
  ];
 
  return <div>
    <div style={{ fontSize: 11, fontWeight: 700, color: T.ncm, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8 }}>NCM — Cloud Manager</div>
    <div style={{ fontSize: 22, fontWeight: 800, color: T.tx, marginBottom: 6 }}>Build, Operate, and Govern Hybrid Clouds</div>
    <div style={{ fontSize: 13, color: T.txM, lineHeight: 1.7, maxWidth: 750, marginBottom: 24 }}>NCM helps enterprises build cloud infrastructure, operate it intelligently, and govern it with cost control, security, and compliance. Astra extends these capabilities to AI and Kubernetes workloads.</div>
 
    {/* Roadmap */}
    <div style={{ display: "flex", gap: 2, marginBottom: 24, alignItems: "center" }}>
      {[
        { label: "NCM 1.5", sub: "SMSP decoupled", done: true },
        { label: "NCM 2.0", sub: "Multi-PC, NC integration", done: true },
        { label: "NCM 2.0+", sub: "Brownfield, Playbook convergence, Cloud Native monitoring", done: false },
        { label: "Astra L4", sub: "14 feats: NKP + AI integration", done: false, highlight: true },
        { label: "True North", sub: "Gen AI Full-Stack Observability & Actions", done: false },
      ].map((m, i) => <React.Fragment key={m.label}>
        {i > 0 && <div style={{ width: 24, height: 2, background: m.done ? T.ntx : T.bdr, flexShrink: 0 }} />}
        <div style={{ padding: "8px 12px", borderRadius: 6, background: m.highlight ? T.accentL : m.done ? `${T.ntx}10` : T.card, border: `1px solid ${m.highlight ? T.accent + "40" : m.done ? T.ntx + "30" : T.bdr}`, minWidth: 110 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: m.highlight ? T.accent : m.done ? T.ntx : T.tx }}>{m.label}</div>
          <div style={{ fontSize: 9, color: T.txM, marginTop: 2 }}>{m.sub}</div>
        </div>
      </React.Fragment>)}
    </div>
 
    {/* Three Pillars */}
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
      {pillars.map(p => <div key={p.id} style={{ background: T.card, borderRadius: 10, border: `1px solid ${T.bdr}`, overflow: "hidden" }}>
        <div style={{ background: `${p.color}12`, padding: "14px 18px", borderBottom: `2px solid ${p.color}40` }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: p.color, letterSpacing: 1 }}>{p.name}</div>
          <div style={{ fontSize: 11, color: T.txM, marginTop: 3 }}>{p.sub}</div>
          <div style={{ fontSize: 10, color: p.color, fontWeight: 600, marginTop: 4 }}>{p.product}</div>
        </div>
        <div style={{ padding: "14px 18px" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: T.txM, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>Shipped Capabilities</div>
          {p.shipped.map(s => <div key={s} style={{ fontSize: 10, color: T.txM, lineHeight: 1.6, paddingLeft: 10, position: "relative", marginBottom: 1 }}><span style={{ position: "absolute", left: 0, color: p.color }}>›</span>{s}</div>)}
 
          <div style={{ fontSize: 10, fontWeight: 700, color: T.accent, textTransform: "uppercase", letterSpacing: 0.5, marginTop: 12, marginBottom: 8 }}>Astra Additions</div>
          {p.astra.map(a => <div key={a.feat} style={{ display: "flex", gap: 6, marginBottom: 4, alignItems: "flex-start" }}>
            <span style={{ fontSize: 9, fontWeight: 700, padding: "1px 5px", borderRadius: 3, background: T.accentL, color: T.accent, flexShrink: 0 }}>{a.feat}</span>
            <span style={{ fontSize: 10, color: T.tx, lineHeight: 1.4 }}>{a.desc}</span>
          </div>)}
 
          <div style={{ marginTop: 12, padding: "8px 10px", background: `${T.gap}08`, borderRadius: 5, border: `1px solid ${T.gap}20` }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: T.gap }}>GAPS</div>
            <div style={{ fontSize: 10, color: T.txM, marginTop: 2, lineHeight: 1.5 }}>{p.gap}</div>
          </div>
        </div>
      </div>)}
    </div>
  </div>;
}
 
// ═══ TAB 3: NKP ═══
function NKPTab() {
  return <div>
    <div style={{ fontSize: 11, fontWeight: 700, color: T.nkp, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8 }}>NKP — Kubernetes Platform</div>
    <div style={{ fontSize: 22, fontWeight: 800, color: T.tx, marginBottom: 6 }}>Enterprise-Ready Cloud Native Stack at Scale</div>
    <div style={{ fontSize: 13, color: T.txM, lineHeight: 1.7, maxWidth: 700, marginBottom: 24 }}>Gartner Challenger + Forrester Leader. Fastest-growing Nutanix product. D2iQ heritage. CNCF-compliant. 4 providers. 40+ platform apps. First-party AI stack.</div>
 
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
      {[
        { label: "Gartner 2025", value: "Challenger", sub: "Container Management MQ", color: T.nkp },
        { label: "Forrester 2025", value: "Leader", sub: "Multicloud Container Platforms", color: T.ntx },
        { label: "Platform Apps", value: "40+", sub: "Flux, Istio, Prometheus, Harbor...", color: T.ncm },
        { label: "Infra Providers", value: "4+", sub: "Nutanix, AWS, Azure, vSphere, Linux", color: T.accent },
      ].map(s => <div key={s.label} style={{ padding: "16px 18px", borderRadius: 8, background: `${s.color}08`, border: `1px solid ${s.color}20` }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
        <div style={{ fontSize: 11, fontWeight: 700, color: T.tx, marginTop: 4 }}>{s.label}</div>
        <div style={{ fontSize: 10, color: T.txM, marginTop: 2 }}>{s.sub}</div>
      </div>)}
    </div>
 
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
      {/* Governance */}
      <div style={{ background: T.card, borderRadius: 10, border: `1px solid ${T.bdr}`, padding: "16px 20px" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: T.tx, marginBottom: 10 }}>Governance: Global → Workspace → Project</div>
        {[{ l: "Global", w: "IT Admins", d: "ClusterRoles to ALL clusters" },{ l: "Workspace", w: "DevOps", d: "Tenant isolation. Per-workspace IdP." },{ l: "Project", w: "Devs", d: "Federated namespaces (KubeFed). Quotas." }].map(g => <div key={g.l} style={{ marginBottom: 6, padding: "8px 12px", borderRadius: 5, background: `${T.nkp}08`, border: `1px solid ${T.nkp}15` }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ fontSize: 11, fontWeight: 700, color: T.nkp }}>{g.l}</span><span style={{ fontSize: 9, color: T.txL }}>{g.w}</span></div>
          <div style={{ fontSize: 10, color: T.txM, marginTop: 2 }}>{g.d}</div>
        </div>)}
      </div>
      {/* Observability */}
      <div style={{ background: T.card, borderRadius: 10, border: `1px solid ${T.bdr}`, padding: "16px 20px" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: T.tx, marginBottom: 10 }}>Self-Contained Observability</div>
        {[{ f: "Metrics", t: "Prometheus + Grafana + Thanos (Ult)" },{ f: "Logging", t: "Fluent Bit → Loki → Grafana" },{ f: "Tracing", t: "Jaeger (with Istio)" },{ f: "Cost", t: "OpenCost" },{ f: "Alerting", t: "Alertmanager" }].map(o => <div key={o.f} style={{ display: "flex", gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: 10, fontWeight: 700, color: T.nkp, minWidth: 60 }}>{o.f}</span>
          <span style={{ fontSize: 10, color: T.txM }}>{o.t}</span>
        </div>)}
        <div style={{ marginTop: 8, padding: "6px 10px", background: `${T.gap}08`, borderRadius: 4, border: `1px solid ${T.gap}20`, fontSize: 10, fontWeight: 600, color: T.gap }}>No data flows into NCM AIOps. Separate stacks.</div>
      </div>
    </div>
 
    {/* AI Stack */}
    <div style={{ background: `${T.nkp}08`, borderRadius: 10, border: `1px solid ${T.nkp}25`, padding: "16px 20px", marginBottom: 14 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: T.nkp, marginBottom: 10 }}>First-Party AI Stack (Astra)</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8 }}>
        {[{ n: "NAI", d: "LLM inference + finetune" },{ n: "NDH", d: "Vector search, knowledge mgmt" },{ n: "NKP Catalog", d: "Milvus, Spark, Ray, MCP" },{ n: "GPU Operator", d: "NVIDIA + AMD support" }].map(a => <div key={a.n} style={{ padding: "10px 12px", borderRadius: 6, background: T.card, border: `1px solid ${T.bdr}` }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: T.nkp }}>{a.n}</div>
          <div style={{ fontSize: 10, color: T.txM, marginTop: 2 }}>{a.d}</div>
        </div>)}
      </div>
    </div>
 
    <div style={{ background: T.card, borderRadius: 8, border: `1px solid ${T.bdr}`, padding: "14px 18px" }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: T.tx, marginBottom: 6 }}>NKP on Linux (Astra P0 — Summer Release)</div>
      <div style={{ fontSize: 11, color: T.txM, lineHeight: 1.6 }}>Deploy NKP directly on pre-provisioned Linux instances from NeoCloud GPU nodes. No AHV required. Cloud Native AOS provides storage without hypervisor. Management Domain (PC+NC+NCM) stays on x86.</div>
    </div>
  </div>;
}
 
// ═══ TAB 4: COMPETITIVE ═══
function CompetitiveTab() {
  const [act, setAct] = useState("L5");
  const isV = act.startsWith("V");
  const item = isV ? verticals.find(v => v.id === act) : layers.find(l => l.id === act);
  const vis = lv[act];
 
  return <div>
    <div style={{ fontSize: 11, fontWeight: 700, color: "#06B6D4", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8 }}>Competitive Analysis</div>
    <div style={{ fontSize: 22, fontWeight: 800, color: T.tx, marginBottom: 20 }}>Layer × Vendor Map</div>
    <div style={{ display: "flex", gap: 16 }}>
      <div style={{ width: 220, flexShrink: 0 }}>
        <div style={{ background: T.card, borderRadius: 8, border: `1px solid ${T.bdr}`, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 3, padding: 6, borderBottom: `1px solid ${T.bdr}` }}>
            {verticals.map(v => { const sel = v.id === act; return <div key={v.id} onClick={() => setAct(v.id)} style={{ padding: "6px 4px", borderRadius: 4, background: sel ? lv[v.id].c : `${lv[v.id].c}15`, border: `1px solid ${lv[v.id].c}40`, cursor: "pointer", textAlign: "center" }}>
              <div style={{ fontSize: 9, fontWeight: 800, color: sel ? "#FFF" : lv[v.id].c }}>{v.id}</div>
            </div>; })}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 3, padding: 6 }}>
            {[...layers].reverse().map(l => { const sel = l.id === act; const cr = (l.explicit_gaps || []).filter(g => g.severity === "critical").length; return <div key={l.id} onClick={() => setAct(l.id)} style={{ padding: "8px 10px", borderRadius: 5, background: sel ? `${lv[l.id].c}18` : T.cardH, border: sel ? `1px solid ${lv[l.id].c}50` : `1px solid ${T.bdr}`, cursor: "pointer" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div><div style={{ fontSize: 9, fontWeight: 800, color: lv[l.id].c }}>{l.id}</div><div style={{ fontSize: 11, fontWeight: 600, color: T.tx }}>{l.name}</div></div>
                <div style={{ display: "flex", gap: 2 }}>
                  {l.nkp.plays && <span style={{ fontSize: 7, padding: "1px 4px", borderRadius: 2, background: T.nkpL, color: T.nkp, fontWeight: 700 }}>NKP</span>}
                  {l.ncm.plays && <span style={{ fontSize: 7, padding: "1px 4px", borderRadius: 2, background: T.ncmL, color: T.ncm, fontWeight: 700 }}>NCM</span>}
                  {cr > 0 && <span style={{ fontSize: 7, padding: "1px 4px", borderRadius: 2, background: "#EF444420", color: "#F87171", fontWeight: 700 }}>!</span>}
                </div>
              </div>
            </div>; })}
          </div>
        </div>
      </div>
      <div style={{ flex: 1 }}>{item && vis && <div style={{ background: T.card, borderRadius: 8, border: `1px solid ${T.bdr}`, overflow: "hidden" }}>
        <div style={{ background: `${vis.c}15`, padding: "16px 20px", borderBottom: `2px solid ${vis.c}40` }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: vis.c, textTransform: "uppercase", letterSpacing: 0.5 }}>{isV ? "Vertical" : "Layer"} {item.id}</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: T.tx, marginTop: 4 }}>{item.name}</div>
          <div style={{ fontSize: 11, color: T.txM, marginTop: 4 }}>{item.desc}</div>
          {item.analyst && <div style={{ fontSize: 9, color: T.txL, marginTop: 4 }}>{item.analyst}</div>}
        </div>
        <div style={{ padding: "14px 20px", borderBottom: `1px solid ${T.bdr}` }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: T.txM, textTransform: "uppercase", marginBottom: 8 }}>Nutanix</div>
          <div style={{ display: "flex", gap: 10 }}>
            {[{ k: "nkp", l: "NKP", c: T.nkp, d: item.nkp },{ k: "ncm", l: "NCM", c: T.ncm, d: item.ncm }].map(s => <div key={s.k} style={{ flex: 1, padding: 10, background: T.cardH, borderRadius: 6, border: `1px solid ${T.bdr}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: s.c }}>{s.l}</span>
                {s.d.plays ? <Badge text={s.d.strength} type={s.d.strength} /> : <Badge text="N/A" type="none" />}
              </div>
              {s.d.plays ? <><div style={{ fontSize: 10, color: T.txM, marginBottom: 4 }}>{s.d.role}</div><div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>{(s.d.products || []).map(p => <Chip key={p} text={p} color={s.c} />)}</div>{s.d.gartner && <div style={{ fontSize: 9, color: T.txL, marginTop: 4 }}>Gartner: {s.d.gartner}</div>}</> : <div style={{ fontSize: 10, color: T.txL }}>{s.d.note || "Does not play."}</div>}
            </div>)}
          </div>
        </div>
        <div style={{ padding: "14px 20px" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: T.txM, textTransform: "uppercase", marginBottom: 8 }}>Competitors</div>
          {(item.competitors || []).map((c, i) => <div key={i} style={{ padding: 10, background: T.cardH, borderRadius: 6, border: `1px solid ${T.bdr}`, marginBottom: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ fontSize: 12, fontWeight: 700, color: T.tx }}>{c.vendor}</span><Badge text={c.strength} type={c.strength} />{c.trend && <Badge text={c.trend} type={c.trend} />}</div>
              {c.maps_to && <span style={{ fontSize: 8, padding: "2px 6px", borderRadius: 3, background: c.maps_to === "nkp" ? T.nkpL : c.maps_to === "ncm" ? T.ncmL : c.maps_to === "both" ? `${T.accent}15` : `${T.txL}15`, color: c.maps_to === "nkp" ? T.nkp : c.maps_to === "ncm" ? T.ncm : c.maps_to === "both" ? T.accent : T.txL, fontWeight: 700, textTransform: "uppercase" }}>vs {c.maps_to === "both" ? "NKP+NCM" : c.maps_to === "neither" ? "—" : c.maps_to}</span>}
            </div>
            {c.closest && <div style={{ fontSize: 10, color: T.gap, fontWeight: 600, marginBottom: 4 }}>{c.closest}</div>}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 3, marginBottom: 4 }}>{c.products.map(p => <Chip key={p} text={p} />)}</div>
            <div style={{ fontSize: 10, color: T.txM, lineHeight: 1.5 }}>{c.notes}</div>
            {c.gartner && <div style={{ fontSize: 9, color: T.txL, marginTop: 3 }}>Gartner: {c.gartner}</div>}
          </div>)}
        </div>
        {(item.explicit_gaps || []).length > 0 && <div style={{ padding: "14px 20px", background: `${T.gap}06`, borderTop: `1px solid ${T.gap}20` }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: T.gap, textTransform: "uppercase", marginBottom: 6 }}>Gaps</div>
          {item.explicit_gaps.map((g, i) => <div key={i} style={{ display: "flex", gap: 6, marginBottom: 4, alignItems: "flex-start" }}>
            <span style={{ fontSize: 8, padding: "2px 6px", borderRadius: 3, background: sev[g.severity], color: "#FFF", fontWeight: 700, textTransform: "uppercase", flexShrink: 0 }}>{g.severity}</span>
            <div><div style={{ fontSize: 11, fontWeight: 600, color: T.tx }}>{g.gap}</div><div style={{ fontSize: 9, color: T.txL }}>Benchmark: {g.benchmark}</div></div>
          </div>)}
        </div>}
      </div>}</div>
    </div>
  </div>;
}
 
// ═══ TAB 5: GAPS ═══
function GapsTab() {
  const [sc, setSc] = useState("severity");
  const [sd, setSd] = useState("asc");
  const all = [...layers, ...verticals].flatMap(l => (l.explicit_gaps || []).map(g => ({ ...g, layer: l.id, layerName: l.name })));
  const so = { critical: 0, high: 1, medium: 2, low: 3 };
  const sorted = [...all].sort((a, b) => { let av, bv; if (sc === "severity") { av = so[a.severity]; bv = so[b.severity]; } else if (sc === "layer") { av = a.layer; bv = b.layer; } else { av = a.gap.toLowerCase(); bv = b.gap.toLowerCase(); } return sd === "asc" ? (av < bv ? -1 : 1) : (av > bv ? -1 : 1); });
  const tog = c => { if (sc === c) setSd(d => d === "asc" ? "desc" : "asc"); else { setSc(c); setSd("asc"); } };
  return <div>
    <div style={{ fontSize: 22, fontWeight: 800, color: T.tx, marginBottom: 6 }}>Gap Register</div>
    <div style={{ fontSize: 13, color: T.txM, marginBottom: 16 }}>{sorted.length} gaps: {sorted.filter(g => g.severity === "critical").length} critical, {sorted.filter(g => g.severity === "high").length} high, {sorted.filter(g => g.severity === "medium").length} medium</div>
    <div style={{ background: T.card, borderRadius: 8, border: `1px solid ${T.bdr}`, overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
        <thead><tr style={{ background: T.cardH, borderBottom: `1px solid ${T.bdr}` }}>
          {[{ c: "severity", l: "Severity" },{ c: "layer", l: "Layer" },{ c: "gap", l: "Gap" },{ c: "benchmark", l: "Benchmark" }].map(h => <th key={h.c} onClick={() => tog(h.c)} style={{ padding: "10px 14px", textAlign: "left", fontWeight: 700, color: T.txM, textTransform: "uppercase", fontSize: 9, cursor: "pointer", letterSpacing: 0.5, background: sc === h.c ? `${T.accent}10` : "transparent" }}>{h.l} {sc === h.c && (sd === "asc" ? "↑" : "↓")}</th>)}
        </tr></thead>
        <tbody>{sorted.map((g, i) => <tr key={i} style={{ borderBottom: `1px solid ${T.bdr}`, background: g.severity === "critical" ? `${sev.critical}08` : "transparent" }}>
          <td style={{ padding: "10px 14px" }}><span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 3, background: sev[g.severity], color: "#FFF", fontWeight: 700, textTransform: "uppercase" }}>{g.severity}</span></td>
          <td style={{ padding: "10px 14px", fontWeight: 700, color: T.tx }}>{g.layer}</td>
          <td style={{ padding: "10px 14px", fontWeight: 600, color: T.tx }}>{g.gap}</td>
          <td style={{ padding: "10px 14px", color: T.txM }}>{g.benchmark}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </div>;
}
 
// ═══ TAB 6: STRATEGY ═══
function StrategyTab() {
  const models = [
    { id: "A", name: "NKP-Powered", sub: "NCM as invisible engine", analogy: "Turbonomic → 'OCP optimization'",
      fuds: { F1: "partial", F2: "yes", F3: "partial", F4: "partial", F5: "no", F6: "yes", F7: "yes", D1: "yes" },
      pro: "Clean brand. One license. One Gartner story. NKP gets all credit.", con: "NCM UX quality → NKP NPS. NCM brand invisible." },
    { id: "B", name: "Better Together", sub: "Distinct products, integrated", analogy: "OCP + RHACM",
      fuds: { F1: "yes", F2: "partial", F3: "partial", F4: "yes", F5: "partial", F6: "partial", F7: "partial", D1: "partial" },
      pro: "Lowest friction. NKP ships independently. Proves value first.", con: "'Two products' perception. Needs bundle pricing." },
    { id: "C", name: "API-First", sub: "NCM backend, NKP frontend", analogy: "Stripe behind any e-commerce UX",
      fuds: { F1: "partial", F2: "yes", F3: "yes", F4: "yes", F5: "yes", F6: "yes", F7: "yes", D1: "yes" },
      pro: "NKP owns UX. Cloud-native design. Satisfies ownership instinct.", con: "NKP frontend investment (~2-3 eng, 2-3 quarters)." },
  ];
  const fuds = [
    { id: "F1", fear: "Slow us down" }, { id: "F2", fear: "Own our customer" },
    { id: "F3", fear: "VM DNA dilutes" }, { id: "F4", fear: "Support NCM bugs" },
    { id: "F5", fear: "We can build it" }, { id: "F6", fear: "More expensive" },
    { id: "F7", fear: "Gartner confused" }, { id: "D1", fear: "NCM riding coattail" },
  ];
  const fc = { yes: T.yes, partial: T.partial, no: T.no };
 
  return <div>
    <div style={{ fontSize: 11, fontWeight: 700, color: T.gap, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8 }}>Joint Strategy</div>
    <div style={{ fontSize: 22, fontWeight: 800, color: T.tx, marginBottom: 24 }}>Partnership Models & Scope Options</div>
 
    {/* Partnership Models */}
    <div style={{ fontSize: 15, fontWeight: 800, color: T.tx, marginBottom: 4 }}>Decision 1: Partnership Model</div>
    <div style={{ fontSize: 12, color: T.txM, marginBottom: 14 }}>How NCM capabilities appear to NKP customers and analysts. This addresses NKP's fears.</div>
 
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 20 }}>
      {models.map(m => <div key={m.id} style={{ background: T.card, borderRadius: 10, border: `1px solid ${T.bdr}`, overflow: "hidden" }}>
        <div style={{ padding: "14px 18px", borderBottom: `1px solid ${T.bdr}` }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: T.accent }}>Model {m.id}</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: T.tx, marginTop: 2 }}>{m.name}</div>
          <div style={{ fontSize: 11, color: T.txM, marginTop: 2 }}>{m.sub}</div>
          <div style={{ fontSize: 10, color: T.txL, marginTop: 4, fontStyle: "italic" }}>Like: {m.analogy}</div>
        </div>
        <div style={{ padding: "14px 18px" }}>
          <div style={{ fontSize: 10, color: T.ntx, marginBottom: 6, lineHeight: 1.5 }}><strong>Pro:</strong> {m.pro}</div>
          <div style={{ fontSize: 10, color: T.gap, marginBottom: 8, lineHeight: 1.5 }}><strong>Con:</strong> {m.con}</div>
          <div style={{ fontSize: 9, fontWeight: 700, color: T.txM, textTransform: "uppercase", marginBottom: 6 }}>FUD Resolution</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 3 }}>
            {fuds.map(f => <div key={f.id} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <Dot color={fc[m.fuds[f.id]]} />
              <span style={{ fontSize: 9, color: T.txM }}>{f.id}: {f.fear}</span>
            </div>)}
          </div>
        </div>
      </div>)}
    </div>
 
    {/* FUD Matrix */}
    <div style={{ background: T.card, borderRadius: 8, border: `1px solid ${T.bdr}`, overflow: "hidden", marginBottom: 24 }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
        <thead><tr style={{ background: T.cardH, borderBottom: `1px solid ${T.bdr}` }}>
          <th style={{ padding: "10px 14px", textAlign: "left", color: T.txM, fontSize: 10, fontWeight: 700 }}>NKP Fear</th>
          {models.map(m => <th key={m.id} style={{ padding: "10px 14px", textAlign: "center", color: T.accent, fontSize: 10, fontWeight: 700 }}>Model {m.id}</th>)}
        </tr></thead>
        <tbody>{fuds.map(f => <tr key={f.id} style={{ borderBottom: `1px solid ${T.bdr}` }}>
          <td style={{ padding: "8px 14px", color: T.tx, fontWeight: 600 }}><span style={{ color: T.txL, marginRight: 6 }}>{f.id}</span>{f.fear}</td>
          {models.map(m => <td key={m.id} style={{ padding: "8px 14px", textAlign: "center" }}>
            <span style={{ fontSize: 12, color: fc[m.fuds[f.id]] }}>{m.fuds[f.id] === "yes" ? "✓" : m.fuds[f.id] === "partial" ? "◐" : "✗"}</span>
          </td>)}
        </tr>)}</tbody>
      </table>
    </div>
 
    {/* Scope Options */}
    <div style={{ fontSize: 15, fontWeight: 800, color: T.tx, marginBottom: 4 }}>Decision 2: Scope</div>
    <div style={{ fontSize: 12, color: T.txM, marginBottom: 14 }}>How much we build together. Any model works with any scope.</div>
 
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 24 }}>
      {[
        { name: "Astra-Only", layers: "L4 AI, V1 AI", timeline: "Summer + Kronos", ncm: "14 feats (funded)", nkp: "4 API endpoints", risk: "Narrow" },
        { name: "Astra + General K8s", layers: "L4, L5, V1", timeline: "+1-2 quarters", ncm: "14 feats + content (2 eng)", nkp: "Same 4 APIs", risk: "High leverage", rec: true },
        { name: "Full Platform", layers: "ALL layers", timeline: "+3-4 quarters", ncm: "+Observability +Cost", nkp: "+Prom fed, OpenCost API", risk: "Highest payoff" },
      ].map((s, i) => <div key={i} style={{ background: T.card, borderRadius: 10, border: s.rec ? `2px solid ${T.ntx}40` : `1px solid ${T.bdr}`, padding: "16px 18px", position: "relative" }}>
        {s.rec && <div style={{ position: "absolute", top: -1, right: 12, background: T.ntx, color: "#000", fontSize: 8, fontWeight: 800, padding: "2px 8px", borderRadius: "0 0 4px 4px", textTransform: "uppercase" }}>Recommended</div>}
        <div style={{ fontSize: 14, fontWeight: 800, color: T.tx, marginBottom: 8 }}>Scope {i + 1}: {s.name}</div>
        <div style={{ fontSize: 10, color: T.txM, lineHeight: 1.6 }}>
          <div><strong style={{ color: T.tx }}>Layers:</strong> {s.layers}</div>
          <div><strong style={{ color: T.tx }}>Timeline:</strong> {s.timeline}</div>
          <div><strong style={{ color: T.tx }}>NCM:</strong> {s.ncm}</div>
          <div><strong style={{ color: T.tx }}>NKP:</strong> {s.nkp}</div>
          <div><strong style={{ color: T.tx }}>Risk:</strong> {s.risk}</div>
        </div>
      </div>)}
    </div>
 
    {/* Recommendation */}
    <div style={{ background: "linear-gradient(135deg, #1a1040, #0d1117)", borderRadius: 10, border: `1px solid ${T.accent}30`, padding: "22px 26px" }}>
      <div style={{ fontSize: 15, fontWeight: 800, color: "#FFF", marginBottom: 8 }}>Recommendation: Model B + Scope 2</div>
      <div style={{ fontSize: 12, color: "#9BA3B5", lineHeight: 1.8, marginBottom: 12 }}>Start with distinct products (Model B), integrated via Astra feats + general K8s content (Scope 2). Evolve the model based on customer data — if they want one UI, move to Model C. If they want NKP branding, move to Model A.</div>
      <div style={{ fontSize: 13, fontWeight: 700, color: T.accent, marginBottom: 12 }}>The Ask to NKP Leadership:</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
        {[
          { num: "1", ask: "4 stable API endpoints", detail: "Kommander mgmt, Workspace list, Catalog deploy, target cluster resolution" },
          { num: "2", ask: "Bundle pricing alignment", detail: "NCM governance included in NKP Pro/Ultimate at no additional cost" },
          { num: "3", ask: "One joint Gartner briefing", detail: "NKP PM + NCM PM brief together. Gartner sees one platform vision." },
        ].map(a => <div key={a.num} style={{ padding: "12px 14px", borderRadius: 6, background: `${T.accent}10`, border: `1px solid ${T.accent}25` }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: T.accent, opacity: 0.4 }}>{a.num}</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#FFF", marginTop: -2 }}>{a.ask}</div>
          <div style={{ fontSize: 10, color: "#9BA3B5", marginTop: 4, lineHeight: 1.5 }}>{a.detail}</div>
        </div>)}
      </div>
      <div style={{ fontSize: 13, fontWeight: 700, color: "#FBBF24", marginTop: 16 }}>4 APIs + bundle pricing + 1 analyst briefing — is that worth governed self-service and agentic automation in 12 months instead of 3-4 years?</div>
    </div>
  </div>;
}
 
// ═══ Main App ═══
export default function App() {
  const [tab, setTab] = useState("platform");
  const tabs = [
    { id: "platform", label: "Nutanix Platform", c: T.ntx },
    { id: "ncm", label: "NCM", c: T.ncm },
    { id: "nkp", label: "NKP", c: T.nkp },
    { id: "competitive", label: "Competitive", c: "#06B6D4" },
    { id: "gaps", label: "Gaps", c: T.gap },
    { id: "strategy", label: "Strategy", c: T.accent },
  ];
 
  return <div style={{ fontFamily: "'DM Sans', -apple-system, sans-serif", background: T.bg, minHeight: "100vh", color: T.tx }}>
    <div style={{ background: "#0D0F14", padding: "18px 28px", borderBottom: `1px solid ${T.bdr}` }}>
      <div style={{ maxWidth: 1400, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 800, margin: 0, color: T.tx, letterSpacing: "-0.3px" }}>NCM Cloud-Native Strategy</h1>
            <p style={{ fontSize: 11, color: T.txL, margin: "3px 0 0" }}>Architecture · Products · Competition · Joint Strategy</p>
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            {[{ l: "NCM", c: T.ncm },{ l: "NKP", c: T.nkp },{ l: "Astra", c: T.accent }].map(b => <span key={b.l} style={{ fontSize: 9, padding: "2px 7px", borderRadius: 3, background: `${b.c}15`, color: b.c, fontWeight: 700 }}>{b.l}</span>)}
          </div>
        </div>
        <div style={{ display: "flex", gap: 4, marginTop: 12 }}>
          {tabs.map(t => <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: "6px 14px", borderRadius: 5, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 700, background: tab === t.id ? t.c : "transparent", color: tab === t.id ? (t.c === T.ntx || t.c === "#06B6D4" ? "#000" : "#FFF") : T.txL, transition: "all 0.15s" }}>{t.label}</button>)}
        </div>
      </div>
    </div>
    <div style={{ maxWidth: 1400, margin: "0 auto", padding: "22px 28px" }}>
      {tab === "platform" && <PlatformTab />}
      {tab === "ncm" && <NCMTab />}
      {tab === "nkp" && <NKPTab />}
      {tab === "competitive" && <CompetitiveTab />}
      {tab === "gaps" && <GapsTab />}
      {tab === "strategy" && <StrategyTab />}
    </div>
  </div>;
}
 