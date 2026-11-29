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
const state = { mode: "lambda", scenario: "healthy", telemetry: true, selected: "normaliser", question: "lineage" };
const $ = (id) => document.getElementById(id);
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));

function graph() {
  if (state.mode === "kappa") return {
    nodes: [["source",20,100],["normaliser",235,100],["live",450,100],["serving",665,100],["api",880,100]],
    edges: [["source","normaliser","stream"],["normaliser","live","stream"],["live","serving","stream"],["serving","api","stream"]]
  };
  return {
    nodes: [["source",15,108],["normaliser",230,28],["live",445,28],["archive",230,190],["batch",445,190],["serving",665,108],["api",880,108]],
    edges: [["source","normaliser","stream"],["normaliser","live","stream"],["source","archive","batch"],["archive","batch","batch"],["live","serving","stream"],["batch","serving","batch"],["serving","api","stream"]]
  };
}

function affected() {
  const cause = state.scenario === "stream" ? "normaliser" : state.scenario === "batch" ? "batch" : null;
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
  if (state.scenario === "stream" && id === "normaliser") return { cls:"failure", label:"Failed" };
  if (state.scenario === "batch" && id === "batch") return { cls:"risk", label:"Late output" };
  if (affected().has(id)) return { cls:"risk", label:"Potential impact" };
  return { cls:"", label: id === "archive" || id === "source" ? "Available" : "Running" };
}

function renderMap() {
  const g = graph();
  const pos = Object.fromEntries(g.nodes.map(([id,x,y]) => [id,{x,y}]));
  const edges = g.edges.map(([from,to,kind]) => {
    const a=pos[from], b=pos[to], x1=a.x+175, y1=a.y+43, x2=b.x, y2=b.y+43;
    const risk = state.telemetry && (health(from).cls === "failure" || affected().has(from) || (state.scenario === "batch" && from === "batch"));
    return `<path class="edge edge-${risk ? "risk" : kind}" d="M${x1},${y1} C${x1+24},${y1} ${x2-24},${y2} ${x2},${y2}" marker-end="url(#arrow-${risk ? "risk" : kind})"/>`;
  }).join("");
  const nodes = g.nodes.map(([id,x,y]) => {
    const s=systems[id], h=health(id);
    return `<g class="node ${h.cls} ${state.selected===id ? "selected" : ""}" transform="translate(${x},${y})" tabindex="0" role="button" aria-label="${s.name}, ${h.label}, owner ${s.owner}" aria-pressed="${state.selected===id}" data-node="${id}"><rect width="175" height="86" rx="9"/><text x="12" y="23" class="node-name">${s.name}</text><text x="12" y="44" class="node-sub">${s.sub}</text><text x="12" y="68" class="team">${s.owner.toUpperCase()}</text></g>`;
  }).join("");
  const laneText = state.mode === "lambda" ? '<text x="235" y="15" class="lane-label">SPEED PATH</text><text x="235" y="176" class="lane-label">BATCH PATH</text>' : '<text x="235" y="66" class="lane-label">ONE STREAM-PROCESSING PATH</text><text x="235" y="222" class="edge-label">Replay retained history through the same logic; isolate and switch corrected output.</text>';
  $("map").innerHTML = `<svg class="architecture" viewBox="0 0 1075 295" role="group" aria-label="${state.mode === "lambda" ? "Lambda batch and speed paths" : "Kappa stream-processing path with retained replay"}"><defs>${[["stream","#54bfb7"],["batch","#8190ce"],["risk","#e1ad58"]].map(([id,color])=>`<marker id="arrow-${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="${color}"/></marker>`).join("")}</defs>${laneText}${edges}${nodes}</svg>`;
  $("map-heading").textContent = state.mode === "lambda" ? "Two paths. One customer view." : "One processing path. Replay included.";
}

function renderDetail() {
  const id=state.selected, s=systems[id], h=health(id);
  $("detail-title").textContent=s.name;
  $("detail-status").textContent=h.label;
  $("detail-status").className=`status-tag ${h.cls}`;
  $("detail-purpose").textContent=s.purpose;
  const reads = id === "serving" && state.mode === "kappa" ? "Stream-computed totals" : s.reads;
  $("detail-facts").innerHTML=[["Owner",s.owner],["Reads",reads],["Writes",s.writes],["Runtime",s.runtime]].map(([k,v])=>`<dt>${k}</dt><dd>${escapeHtml(v)}</dd>`).join("");
  $("detail-evidence").innerHTML=`Synthetic source: <code>${escapeHtml(s.source)}</code><br>${s.ref}. Runtime state is simulated separately.`;
}

function renderSchedule() {
  let rows;
  if (!state.telemetry) rows = [["Telemetry unavailable","Last demo observation: 09:58 UTC. Current alert and run states are unknown.","unknown"],["Declared schedule remains visible",state.mode === "lambda" ? "Reconciliation is configured for 02:00 UTC; its latest execution cannot be verified." : "Stream processing is configured as continuous; execution cannot be verified.","unknown"]];
  else if (state.mode === "lambda") rows = [["Streaming · continuous",state.scenario === "stream" ? "Normaliser failed at 10:02. Downstream impact needs verification." : "Demo observation: stream processors are running.",state.scenario === "stream" ? "risk" : ""],["Reconciliation · 02:00 UTC daily",state.scenario === "batch" ? "Compute succeeded at 02:12; expected publication is still missing." : "Run succeeded 02:12 · output published 02:14.",state.scenario === "batch" ? "risk" : ""],["Serving freshness",state.scenario === "healthy" ? "Live view observed 10:04 · reconciled version: today." : "Upstream issue identified. Customer-visible freshness requires a serving check.",state.scenario === "healthy" ? "" : "risk"]];
  else rows = [["Streaming · continuous",state.scenario === "stream" ? "Normaliser failed at 10:02. Downstream impact needs verification." : "Demo observation: stream processors are running.",state.scenario === "stream" ? "risk" : ""],["Replay · on demand","No replay active. Verify retention and side-input versions before rebuilding.",""],["Serving freshness",state.scenario === "stream" ? "Current output visibility needs verification." : "Customer view observed at 10:04 UTC.",state.scenario === "stream" ? "risk" : ""]];
  $("schedule").innerHTML=rows.map(([title,body,cls])=>`<div class="schedule-row"><i class="schedule-mark ${cls}"></i><div><strong>${title}</strong><p>${body}</p></div></div>`).join("");
}

function renderAnswer() {
  let answer, source;
  if (state.question === "lineage") {
    answer=state.mode === "lambda" ? "The Customer API reads the published customer-total-view. That projection combines a provisional streaming total with a versioned historical reconciliation. Select either path to find its inputs and owner. This is declared dataset lineage; it does not prove which input records produced a particular response." : "The Customer API reads the customer-total-view, published from the stream-computed order totals. Replay rebuilds that processing path from retained history. This declared map does not establish the input versions or state used for a specific customer's response.";
    source="Evidence: synthetic registry edges and resource contracts · demo-a1.";
  } else if (state.question === "business") {
    answer=state.mode === "lambda" ? "In this fictional design, live totals are provisional. A later reconciliation can incorporate accepted corrections and replace a historical total at a publication boundary. A real assistant must read the implementation and tests to establish which events qualify and which value takes precedence." : "In this fictional design, late correction events update the stream-computed total. A replay can also rebuild state. A real assistant must inspect the transformation and serving contract to explain the actual correction and output-switching rules.";
    source="Illustrative explanation only. No source code was fetched and no real business rule was inferred.";
  } else if (!state.telemetry) {
    answer="Current impact is unknown because telemetry is unavailable. The declared dependency graph remains usable for investigation, but a previous alert snapshot cannot establish current system health.";
    source="Evidence: simulated loss of the monitoring adapter · last observation 09:58 UTC.";
  } else if (state.scenario === "healthy") {
    answer="No incident is active in this scenario. The absence of alerts is not proof of correct results. Output freshness, data quality and customer-visible publication need their own checks.";
    source="Evidence: synthetic alert snapshot · 10:04 UTC.";
  } else {
    answer=state.scenario === "stream" ? "Observed: Order normaliser has failed. Potentially affected: Live order view, Customer totals and Customer API. These are declared downstream dependencies, not confirmed outages. The separate historical path remains available in the Lambda view." : "Observed: reconciliation's expected output publication is late. Customer totals and Customer API may still serve an older historical version. The streaming path remains available; verify which version serving adopted.";
    if (state.mode === "kappa") answer=answer.replace(" The separate historical path remains available in the Lambda view.","");
    source="Evidence: synthetic incident snapshot plus downstream traversal of the declared graph.";
  }
  $("answer").innerHTML=`<p>${escapeHtml(answer)}</p><p class="answer-source">${escapeHtml(source)}</p>`;
}

function render() {
  const batchOption=$("scenario").querySelector('option[value="batch"]');
  batchOption.disabled=state.mode === "kappa";
  $("scenario").value=state.scenario;
  document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===state.mode)));
  $("health-summary").textContent=!state.telemetry ? "Telemetry unavailable · current health unknown" : state.scenario === "healthy" ? "No active alerts in this scenario" : state.scenario === "stream" ? "1 observed failure · 3 components potentially affected" : "1 late publication · 2 components potentially affected";
  $("health-summary").style.color=!state.telemetry ? "#b8c4d3" : state.scenario === "healthy" ? "#7ce1c9" : "#f2bd79";
  $("freshness").textContent=state.telemetry ? "Simulated snapshot · 10:04 UTC" : "Last observation · 09:58 UTC";
  renderMap(); renderDetail(); renderSchedule(); renderAnswer();
}

document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{
  state.mode=b.dataset.mode;
  if (state.mode === "kappa") {
    if (["archive","batch"].includes(state.selected)) state.selected="normaliser";
    if (state.scenario === "batch") state.scenario="healthy";
  }
  render();
}));
$("scenario").addEventListener("change",e=>{state.scenario=e.target.value;render();});
$("telemetry").addEventListener("change",e=>{state.telemetry=e.target.checked;render();});
$("question").addEventListener("change",e=>{state.question=e.target.value;renderAnswer();});
$("map").addEventListener("click",e=>{const node=e.target.closest("[data-node]");if(node){state.selected=node.dataset.node;renderMap();renderDetail();}});
$("map").addEventListener("keydown",e=>{if(e.key === "Enter" || e.key === " "){const node=e.target.closest("[data-node]");if(node){e.preventDefault();state.selected=node.dataset.node;renderMap();renderDetail();$("map").querySelector(`[data-node="${state.selected}"]`).focus();}}});
render();
