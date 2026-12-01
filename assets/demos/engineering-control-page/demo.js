"use strict";

if (new URLSearchParams(window.location.search).has("cover")) document.body.classList.add("cover");

// The complete example is synthetic. No copied company topology, API calls or AI requests.
const systems = {
  source: { name: "Order event log", sub: "retained events", owner: "Platform", purpose: "Retains the fictional order event history used by the processing paths.", reads: "Checkout events", writes: "raw-order-events", runtime: "Kafka · continuous", source: "example/checkout-events · contracts/order.avsc", ref: "demo-a1 · declared contract" },
  normaliser: { name: "Order normaliser", sub: "stream processing", owner: "Commerce data", purpose: "Validates order events and converts them to a common contract before downstream processing.", reads: "raw-order-events", writes: "normalised-orders", runtime: "Flink · continuous", source: "example/order-processing · jobs/normalise_orders.py", ref: "demo-a1 · declared inputs and outputs" },
  live: { name: "Live order view", sub: "provisional totals", owner: "Commerce data", purpose: "Builds a provisional per-customer total from the normalised stream. Corrections can update earlier results.", reads: "normalised-orders", writes: "live-customer-totals", runtime: "Flink · continuous", source: "example/order-processing · jobs/live_totals.py", ref: "demo-a1 · declared stream dependency" },
  archive: { name: "Event archive", sub: "versioned history", owner: "Platform", purpose: "Stores raw events in a versioned dataset for the separate historical processing path.", reads: "raw-order-events", writes: "archived-order-events", runtime: "Continuous archival writer", source: "example/event-storage · archive.yaml", ref: "demo-a1 · declared resource" },
  batch: { name: "Reconciliation", sub: "historical totals", owner: "Commerce data", purpose: "Recomputes historical totals for a defined input snapshot and publishes a versioned reconciled dataset.", reads: "archived-order-events", writes: "reconciled-customer-totals", runtime: "Airflow · daily at 02:00 UTC", source: "example/order-reconciliation · dags/daily_totals.py", ref: "demo-a1 · declared DAG and dataset" },
  serving: { name: "Customer totals", sub: "serving projection", owner: "Product services", purpose: "Publishes the customer-facing projection. Output visibility is checked independently of upstream job completion.", reads: "Live and reconciled totals", writes: "customer-total-view", runtime: "Publisher · event-triggered", source: "example/customer-projection · publish.py", ref: "demo-a1 · declared publication boundary" },
  api: { name: "Customer API", sub: "product boundary", owner: "Product services", purpose: "Serves the published customer total to the fictional commerce application.", reads: "customer-total-view", writes: "Customer response", runtime: "API · continuously serving", source: "example/customer-api · totals.py", ref: "demo-a1 · declared serving dependency" }
};
const state = { mode: "lambda", scenario: "stream", telemetry: true, selected: "normaliser", question: "lineage", scheduleMode: "cron", animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches };
const $ = (id) => document.getElementById(id);
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));

function graph() {
  if (state.mode === "kappa") return {
    nodes: [["source",10,145],["normaliser",255,145],["live",500,145],["serving",745,145],["api",990,145]],
    edges: [["source","normaliser","stream"],["normaliser","live","stream"],["live","serving","stream"],["serving","api","stream"]]
  };
  return {
    nodes: [["source",10,150],["normaliser",255,25],["live",500,25],["archive",255,275],["batch",500,275],["serving",745,150],["api",990,150]],
    edges: [["source","normaliser","stream"],["normaliser","live","stream"],["source","archive","batch"],["archive","batch","batch"],["live","serving","stream"],["batch","serving","batch"],["serving","api","stream"]]
  };
}

function affected() {
  const cause = state.scenario === "stream" ? "normaliser" : ["batch","dag"].includes(state.scenario) && state.scheduleMode !== "paused" ? "batch" : null;
  const downstream = new Set();
  if (!cause) return downstream;
  const queue = [cause];
  for (let i = 0; i < queue.length; i++) {
    for (const [from,to] of graph().edges) {
      if (from === queue[i] && !downstream.has(to)) { downstream.add(to); queue.push(to); }
    }
  }
  return downstream;
}

function health(id) {
  if (!state.telemetry) return { cls:"unknown", label:"Unknown" };
  if (id === "batch" && state.scheduleMode === "paused") return { cls:"", label:"Paused" };
  if (state.scenario === "stream" && id === "normaliser") return { cls:"failure", label:"Failed" };
  if (state.scenario === "dag" && id === "batch") return { cls:"failure", label:"DAG failed" };
  if (state.scenario === "batch" && id === "batch") return { cls:"risk", label:"Late output" };
  if (affected().has(id)) return { cls:"risk", label:"Potential impact" };
  return { cls:"", label: id === "batch" ? "Latest run succeeded" : id === "archive" || id === "source" ? "Available" : "Running" };
}

function renderMap() {
  const g = graph();
  const pos = Object.fromEntries(g.nodes.map(([id,x,y]) => [id,{x,y}]));
  const edges = g.edges.map(([from,to,kind],index) => {
    const a=pos[from], b=pos[to], x1=a.x+205, y1=a.y+63, x2=b.x, y2=b.y+63;
    const risk = state.telemetry && (health(from).cls === "failure" || affected().has(from) || (state.scenario === "batch" && from === "batch" && state.scheduleMode !== "paused"));
    const path=`M${x1},${y1} C${x1+23},${y1} ${x2-23},${y2} ${x2},${y2}`;
    const moving=state.animate && state.telemetry && !risk && !(kind === "batch" && state.scheduleMode === "paused");
    const token=moving ? (kind === "stream" ? [0,1.1,2.2].map(delay=>`<circle class="flow-token stream-token" r="3.5"><animateMotion dur="3.3s" begin="-${delay}s" repeatCount="indefinite"><mpath href="#demo-edge-${index}"/></animateMotion></circle>`).join("") : `<g class="flow-token batch-token"><rect x="-9" y="-5" width="18" height="10" rx="3"/><animateMotion dur="5.5s" begin="-${index*.7}s" repeatCount="indefinite"><mpath href="#demo-edge-${index}"/></animateMotion></g>`) : "";
    return `<path id="demo-edge-${index}" class="edge edge-${risk ? "risk" : kind}" d="${path}" marker-end="url(#arrow-${risk ? "risk" : kind})"/>${token}`;
  }).join("");
  const nodes = g.nodes.map(([id,x,y]) => {
    const s=systems[id], h=health(id);
    const type={source:"EVENT LOG",normaliser:"FLINK",live:"FLINK",archive:"ARCHIVE",batch:"AIRFLOW DAG",serving:"PUBLISHER",api:"API"}[id];
    const schedule=nodeSchedule(id);
    const dot=h.cls === "failure" ? "!" : h.cls === "risk" ? "?" : h.cls === "unknown" ? "?" : "✓";
    const healthText=h.cls === "failure" ? id === "batch" ? "DAG failed · inspect run" : "CRITICAL · health alert" : h.cls === "risk" ? h.label : h.cls === "unknown" ? "Unknown · feed unavailable" : id === "batch" ? h.label : "Observed available";
    return `<g class="node node-${id} ${h.cls} ${state.selected===id ? "selected" : ""}" transform="translate(${x},${y})" tabindex="0" role="button" aria-label="${s.name}, ${h.label}, ${schedule}, owner ${s.owner}" aria-pressed="${state.selected===id}" data-node="${id}"><rect class="node-body" width="205" height="126" rx="10"/><text x="12" y="20" class="node-type">${type}</text><g class="node-health-mark" transform="translate(186,17)"><circle r="9"/><text text-anchor="middle" y="4">${dot}</text></g><text x="12" y="43" class="node-name">${s.name}</text><text x="12" y="61" class="team">${s.owner.toUpperCase()}</text><text x="12" y="84" class="node-health-line">${healthText}</text><line x1="12" x2="193" y1="94" y2="94" class="node-rule"/><text x="12" y="113" class="node-schedule">${schedule}</text></g>`;
  }).join("");
  const laneText = state.mode === "lambda" ? '<text x="255" y="14" class="lane-label">LIVE · SPEED PATH</text><path d="M230 220 H725" class="lane-divider"/><text x="255" y="259" class="lane-label">HISTORICAL · BATCH PATH</text>' : '<text x="255" y="92" class="lane-label">ONE STREAM-PROCESSING PATH</text><text x="255" y="325" class="edge-label">Replay retained history through the same logic; isolate and switch corrected output.</text>';
  $("map").innerHTML = `<svg class="architecture" viewBox="0 0 1210 420" role="group" aria-label="${state.mode === "lambda" ? "Lambda batch and speed paths" : "Kappa stream-processing path with retained replay"}"><defs>${[["stream","#54bfb7"],["batch","#8190ce"],["risk","#e1ad58"]].map(([id,color])=>`<marker id="arrow-${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="${color}"/></marker>`).join("")}</defs>${laneText}${edges}${nodes}</svg>`;
  $("map-heading").textContent = state.mode === "lambda" ? "Two paths. One customer view." : "One processing path. Replay included.";
  const svg=$("map").querySelector("svg");
  if (!state.animate) svg.pauseAnimations();
}

function nodeSchedule(id) {
  if (id === "batch") return {cron:"◷ daily 02:00 UTC",triggered:"ϟ after archive publication",dataset:"◇ on dataset updates",paused:"Ⅱ paused in Airflow"}[state.scheduleMode];
  return {source:"↻ retained event stream",normaliser:"↻ continuous",live:"↻ continuous",archive:"↻ archive writer",serving:"ϟ when output changes",api:"↻ continuously serving"}[id];
}

function showMapCard(node) {
  const id=node.dataset.node, s=systems[id], h=health(id);
  $("map-hover").hidden=false;
  $("map-hover").innerHTML=`<strong>${escapeHtml(s.name)}</strong><span class="hover-health ${h.cls}">${escapeHtml(h.label)}</span><p>${escapeHtml(nodeSchedule(id))} · ${escapeHtml(s.owner)}</p><p>${escapeHtml(id === "batch" ? state.scheduleMode === "triggered" ? "Declared trigger: archive publication. No next cron time; latest run is shown below." : state.scheduleMode === "cron" ? "Expected daily at 02:00 UTC. Last run and current pause state are separate observations." : state.scheduleMode === "paused" ? "Paused in Airflow. The latest run remains historical context." : "Runs when the input dataset updates; no daily cron." : h.cls === "failure" ? "Observed failure at 10:02 UTC. Select to inspect the signal and illustrative runbook." : h.cls === "risk" ? "Possible downstream impact, not a confirmed outage. Select to inspect the source." : "Simulated observation at 10:04 UTC. Select for inputs, outputs and evidence.")}</p>`;
}

function renderDetail() {
  const id=state.selected, s=systems[id], h=health(id);
  $("detail-title").textContent=s.name;
  $("detail-status").textContent=h.label;
  $("detail-status").className=`status-tag ${h.cls}`;
  $("detail-purpose").textContent=s.purpose;
  const reads = id === "serving" && state.mode === "kappa" ? "Stream-computed totals" : s.reads;
  const runtime = id === "batch" ? `Airflow · ${scheduleLabel()}` : s.runtime;
  $("detail-facts").innerHTML=[["Owner",s.owner],["Reads",reads],["Writes",s.writes],["Runtime",runtime]].map(([k,v])=>`<dt>${k}</dt><dd>${escapeHtml(v)}</dd>`).join("");
  const signal=!state.telemetry ? "Current signals unavailable. Last observation: 09:58 UTC." : h.cls === "failure" && id === "normaliser" ? "New Relic · CRITICAL · health · unacknowledged" : h.cls === "failure" && id === "batch" ? "Airflow · latest run failed · no matching monitoring issue" : h.cls === "risk" && id === "batch" ? "Publication check · data-quality warning · expected version missing" : h.cls === "risk" ? "Declared downstream dependency · impact not yet confirmed" : id === "batch" && state.scheduleMode === "paused" ? "Paused in Airflow · latest run is historical context" : "No alert in this sample snapshot. Output correctness needs separate checks.";
  $("detail-alert").innerHTML=`<p class="signal-context ${h.cls}">${escapeHtml(signal)}</p>${h.cls === "failure" ? '<details class="runbook"><summary>Illustrative runbook</summary><p>Inspect the failed job or task, its recent logs and the expected output version. Verify customer-visible freshness before declaring downstream impact.</p></details>' : ""}`;
  $("detail-evidence").innerHTML=`Synthetic source: <code>${escapeHtml(s.source)}</code><br>${s.ref}. Runtime state is simulated separately.`;
}

function renderSchedule() {
  let rows;
  if (!state.telemetry) rows = [["Telemetry unavailable","Last demo observation: 09:58 UTC. Current alert and run states are unknown.","unknown"],["Declared schedule remains visible",state.mode === "lambda" ? "Reconciliation is configured for 02:00 UTC; its latest execution cannot be verified." : "Stream processing is configured as continuous; execution cannot be verified.","unknown"]];
  else if (state.mode === "lambda") rows = [["Streaming · continuous",state.scenario === "stream" ? "Normaliser failed at 10:02. Downstream impact needs verification." : "Demo observation: stream processors are running.",state.scenario === "stream" ? "risk" : ""],["Reconciliation · 02:00 UTC daily",state.scenario === "batch" ? "Compute succeeded at 02:12; expected publication is still missing." : "Run succeeded 02:12 · output published 02:14.",state.scenario === "batch" ? "risk" : ""],["Serving freshness",state.scenario === "healthy" ? "Live view observed 10:04 · reconciled version: today." : "Upstream issue identified. Customer-visible freshness requires a serving check.",state.scenario === "healthy" ? "" : "risk"]];
  else rows = [["Streaming · continuous",state.scenario === "stream" ? "Normaliser failed at 10:02. Downstream impact needs verification." : "Demo observation: stream processors are running.",state.scenario === "stream" ? "risk" : ""],["Replay · on demand","No replay active. Verify retention and side-input versions before rebuilding.",""],["Serving freshness",state.scenario === "stream" ? "Current output visibility needs verification." : "Customer view observed at 10:04 UTC.",state.scenario === "stream" ? "risk" : ""]];
  if (state.mode === "lambda" && state.telemetry) {
    let [title,body,cls]=rows[1];
    title=`Reconciliation · ${scheduleLabel()}`;
    if (state.scenario === "dag") { body="Latest run failed at 02:08. No matching New Relic issue; the fresh Airflow run supplies the failure signal."; cls="risk"; }
    if (state.scheduleMode === "triggered") body += " Starts after archive publication; no next cron time.";
    if (state.scheduleMode === "dataset") body += " Eligible when its input dataset is updated; no daily cron.";
    if (state.scheduleMode === "paused") {
      body=`Paused in Airflow. Last run ${state.scenario === "dag" ? "failed" : "succeeded"} (historical). No automatic runs until unpaused.`;
      cls="";
      if (["batch","dag"].includes(state.scenario)) rows[2]=["Serving freshness","Verify the published dataset independently; a paused DAG does not establish a current incident.",""];
    }
    rows[1]=[title,body,cls];
  }
  if (state.mode === "lambda" && !state.telemetry) rows[1][1]=`Declared mode: ${scheduleLabel()}; the latest execution cannot be verified.`;
  $("schedule-mode").disabled=state.mode === "kappa";
  $("schedule").innerHTML=rows.map(([title,body,cls])=>`<div class="schedule-row"><i class="schedule-mark ${cls}"></i><div><strong>${title}</strong><p>${body}</p></div></div>`).join("");
}

function scheduleLabel() {
  return {cron:"daily at 02:00 UTC",triggered:"triggered by archive publication",dataset:"on input dataset updates",paused:"paused"}[state.scheduleMode];
}

function renderApiEvidence() {
  const issues=state.scenario === "stream" ? [{issueId:"demo-issue-7",priority:"CRITICAL",state:"ACTIVATED",conditionFamilyId:["demo-condition-7"],acknowledgedBy:null}] : [];
  const dag={dag_id:"order_reconciliation",schedule_interval:state.scheduleMode === "cron" || state.scheduleMode === "paused" ? {__type:"CronExpression",value:"0 2 * * *"} : null,is_paused:state.scheduleMode === "paused",timetable_description:state.scheduleMode === "dataset" ? "Triggered by datasets" : state.scheduleMode === "triggered" ? "Never, external triggers only" : "At 02:00 UTC"};
  const latest={dag_run_id:"demo-run-1",run_type:state.scheduleMode === "triggered" ? "manual" : state.scheduleMode === "dataset" ? "dataset_triggered" : "scheduled",state:state.scenario === "dag" ? "failed" : "success",start_date:"2026-12-01T02:00:00Z",end_date:state.scenario === "dag" ? "2026-12-01T02:08:00Z" : "2026-12-01T02:12:00Z"};
  const nrRequest='POST NerdGraph (query only)\n{ actor { account(id: 123456) { aiIssues {\n  issues(filter: {states: [ACTIVATED, CREATED]}) {\n    nextCursor issues { issueId priority state\n      conditionFamilyId acknowledgedBy }\n  }\n} } } }';
  const stages=[
    ["1 · Read monitoring",nrRequest,state.telemetry ? JSON.stringify({issues,nextCursor:null},null,2) : "Read failed. Last successful observation: 09:58 UTC. No current health evidence."],
    ["2 · Read orchestration",state.mode === "lambda" ? "GET /api/v1/dags/order_reconciliation\nGET /api/v1/dags/order_reconciliation/dagRuns\n    ?order_by=-start_date&limit=1" : "No reconciliation DAG in this Kappa example.",state.mode !== "lambda" ? "Stream processor status would come from its runtime adapter." : state.telemetry ? JSON.stringify({dag,latest_run:latest},null,2) : "Airflow read unavailable; retain declared schedule with a stale marker."],
    ["3 · Join to the registry","production + demo-condition-7 → normaliser\norder_reconciliation → batch\narchive publication → declared upstream trigger",JSON.stringify({normaliser:health("normaliser").label,...(state.mode === "lambda" ? {reconciliation:health("batch").label,schedule:scheduleLabel()} : {}),downstream:state.telemetry ? [...affected()].map(id=>systems[id].name) : "unknown",source_state:state.telemetry ? "simulated fresh observation" : "stale"},null,2)]
  ];
  $("api-pipeline").innerHTML=stages.map(([title,request,response])=>`<section><h3>${title}</h3><p>Request / mapping</p><pre>${escapeHtml(request)}</pre><p>Illustrative response / page state</p><pre>${escapeHtml(response)}</pre></section>`).join("");
}

function renderAnswer() {
  let answer, source;
  $("guide-trace").innerHTML="";
  if (state.question === "lineage") {
    answer=state.mode === "lambda" ? "The Customer API reads the published customer-total-view. That projection combines a provisional streaming total with a versioned historical reconciliation. Select either path to find its inputs and owner. This is declared dataset lineage; it does not prove which input records produced a particular response." : "The Customer API reads the customer-total-view, published from the stream-computed order totals. Replay rebuilds that processing path from retained history. This declared map does not establish the input versions or state used for a specific customer's response.";
    source="Evidence: synthetic registry edges and resource contracts · demo-a1.";
  } else if (state.question === "code") {
    answer="In the illustrative code fixture, included_in_total excludes an order whose status is cancelled. live_total calls it before adding an amount. A real guide should locate and read those lines before making this claim, then return a commit-pinned citation and the owner.";
    source="Synthetic citation: example/order-processing · rules/totals.py · demo-a1 · lines 1–5. This is not a fetched repository.";
    $("guide-trace").innerHTML='<details open><summary>What the guide would inspect</summary><ol><li>find_system: customer totals → Order processing</li><li>code_graph: included_in_total → rules/totals.py; caller: live_total</li><li>read_file: lines 1–5 at demo-a1</li><li>who_owns: Commerce data</li></ol><pre>def included_in_total(order):\n    return order["status"] != "cancelled"\n\ndef live_total(orders):\n    return sum(o["amount"] for o in orders if included_in_total(o))</pre><p class="answer-source">Curated demonstration only. No model or repository API was called.</p></details>';
  } else if (state.question === "business") {
    answer=state.mode === "lambda" ? "In this fictional design, live totals are provisional. A later reconciliation can incorporate accepted corrections and replace a historical total at a publication boundary. A real assistant must read the implementation and tests to establish which events qualify and which value takes precedence." : "In this fictional design, late correction events update the stream-computed total. A replay can also rebuild state. A real assistant must inspect the transformation and serving contract to explain the actual correction and output-switching rules.";
    source="Illustrative explanation only. No source code was fetched and no real business rule was inferred.";
  } else if (!state.telemetry) {
    answer="Current impact is unknown because telemetry is unavailable. The declared dependency graph remains usable for investigation, but a previous alert snapshot cannot establish current system health.";
    source="Evidence: simulated loss of the monitoring adapter · last observation 09:58 UTC.";
  } else if (state.scenario === "healthy") {
    answer="No incident is active in this scenario. The absence of alerts is not proof of correct results. Output freshness, data quality and customer-visible publication need their own checks.";
    source="Evidence: synthetic alert snapshot · 10:04 UTC.";
  } else if (state.mode === "lambda" && state.scheduleMode === "paused" && ["batch","dag"].includes(state.scenario)) {
    answer="Reconciliation is currently paused. Its latest run remains historical context, not evidence of an active run or a new failure. Inspect serving freshness independently before deciding whether customers are affected.";
    source="Evidence: synthetic is_paused flag and latest run, shown separately.";
  } else if (state.scenario === "dag") {
    answer="Observed: the latest reconciliation DAG run failed. New Relic has no matching issue in this fixture. The fresh Airflow response still gives the map a failure signal. Customer totals and Customer API are potential downstream impact; their actual serving state needs a separate check.";
    source="Evidence: synthetic Airflow run response plus declared dataset dependencies.";
  } else {
    answer=state.scenario === "stream" ? "Observed: Order normaliser has failed. Potentially affected: Live order view, Customer totals and Customer API. These are declared downstream dependencies, not confirmed outages. The separate historical path remains available in the Lambda view." : "Observed: reconciliation's expected output publication is late. Customer totals and Customer API may still serve an older historical version. The streaming path remains available; verify which version serving adopted.";
    if (state.mode === "kappa") answer=answer.replace(" The separate historical path remains available in the Lambda view.","");
    source="Evidence: synthetic incident snapshot plus downstream traversal of the declared graph.";
  }
  $("answer").innerHTML=`<p>${escapeHtml(answer)}</p><p class="answer-source">${escapeHtml(source)}</p>`;
}

function render() {
  $("map-hover").hidden=true;
  $("animate").checked=state.animate;
  $("scenario").querySelectorAll('option[value="batch"],option[value="dag"]').forEach(option=>{option.disabled=state.mode === "kappa";});
  $("scenario").value=state.scenario;
  document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===state.mode)));
  $("health-summary").textContent=!state.telemetry ? "Telemetry unavailable · current health unknown" : state.scenario === "healthy" ? "No active alerts in this scenario" : state.scenario === "stream" ? "1 observed failure · 3 components potentially affected" : state.scenario === "dag" ? "1 failed DAG · 2 components potentially affected" : "1 late publication · 2 components potentially affected";
  $("health-summary").style.color=!state.telemetry ? "#b8c4d3" : state.scenario === "healthy" ? "#7ce1c9" : "#f2bd79";
  if (state.telemetry && state.mode === "lambda" && state.scheduleMode === "paused" && ["batch","dag"].includes(state.scenario)) $("health-summary").textContent="Reconciliation paused · latest run shown as history";
  $("freshness").textContent=state.telemetry ? "Simulated snapshot · 10:04 UTC" : "Last observation · 09:58 UTC";
  renderMap(); renderDetail(); renderSchedule(); renderApiEvidence(); renderAnswer();
}

document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{
  state.mode=b.dataset.mode;
  if (state.mode === "kappa") {
    if (["archive","batch"].includes(state.selected)) state.selected="normaliser";
    if (["batch","dag"].includes(state.scenario)) state.scenario="healthy";
  }
  render();
}));
$("scenario").addEventListener("change",e=>{state.scenario=e.target.value;render();});
$("telemetry").addEventListener("change",e=>{state.telemetry=e.target.checked;render();});
$("question").addEventListener("change",e=>{state.question=e.target.value;renderAnswer();});
$("schedule-mode").addEventListener("change",e=>{state.scheduleMode=e.target.value;render();});
$("animate").addEventListener("change",e=>{state.animate=e.target.checked;renderMap();});
$("map").addEventListener("pointerover",e=>{const node=e.target.closest("[data-node]");if(node)showMapCard(node);});
$("map").addEventListener("pointerleave",()=>{$("map-hover").hidden=true;});
$("map").addEventListener("focusin",e=>{const node=e.target.closest("[data-node]");if(node)showMapCard(node);});
$("map").addEventListener("focusout",()=>{$("map-hover").hidden=true;});
document.addEventListener("keydown",e=>{if(e.key === "Escape")$("map-hover").hidden=true;});
$("map").addEventListener("click",e=>{const node=e.target.closest("[data-node]");if(node){state.selected=node.dataset.node;renderMap();renderDetail();}});
$("map").addEventListener("keydown",e=>{if(e.key === "Enter" || e.key === " "){const node=e.target.closest("[data-node]");if(node){e.preventDefault();state.selected=node.dataset.node;renderMap();renderDetail();$("map").querySelector(`[data-node="${state.selected}"]`).focus();}}});
render();
