---
title: "Stop Operating Your Data Platform From Memory"
title_html: "Stop Operating Your Data Platform <span class='blog-title-accent blog-title-accent--graph'>From Memory</span>"
author: Christos Hadjinikolis
layout: post
permalink: /writing/stop-operating-from-memory/
published: false
draft: true
hide: true
robots: noindex, nofollow, noarchive
canonical: false
description: "Build a shared control page that connects your repositories, data flows, ownership, alerts and schedules, then let an agent help keep that map honest."
seo_keywords: ["data platform", "ETL", "system design", "data lineage", "micro-repositories", "observability", "Airflow", "Flink", "Lambda architecture", "Kappa architecture", "AI agents"]
nav_tags: ["Architecture", "Observability", "Agents"]
og_image: assets/images/posts/2026/engineering-control-page/control-page-preview.png
og_image_alt: "Illustrative engineering control page showing a fictional commerce platform's streaming and batch paths, ownership, alerts and schedules."
tldr_why_read: "If understanding a production pipeline still starts with finding the person who remembers it, your company has a scaling problem you can actually do something about."
tldr_persona: "Engineers and technical leads working across ETL repositories, streaming services and several teams, especially in growing companies where ownership has spread faster than shared understanding."
tldr_learn: "How to build an evidence-backed control page, connect it to operational APIs, use it for design and lineage, and give an agent a bounded role in maintaining it."
tldr_takeaways: ["Make the system's relationships shared and inspectable", "Put health, schedules and freshness in architectural context", "Let generators establish facts and agents propose the changes they cannot", "Use the map to find business logic; cite the code that explains it"]
---

<link rel="stylesheet" href="{{ '/assets/css/engineering-control-article.css' | relative_url }}" />
<script src="{{ '/assets/js/engineering-control-article.js' | relative_url }}" defer></script>

<div class="ec-draft-note"><strong>Branch preview · artwork pending.</strong> The interactive example is complete. The ninja scenes below are intentional placeholders for the final illustrations.</div>

Ask a growing engineering team where a customer-facing number comes from.

You will probably get a repository name. Then another repository name. Then a dashboard, an Airflow DAG, a Slack thread, and eventually the name of someone who remembers why a particular transformation exists.

Everyone knows something. A few people know a lot. The complete system exists somewhere between their heads.

I have encountered this across companies over many years as an engineer. As systems grow, understanding them becomes a separate job. Every investigation starts by piecing together knowledge that the organisation already has, but cannot readily see.

Distributed systems make this particularly hard. A transformation lives in one repo, its orchestration in another, and the service consuming its output belongs to a different team. Individually, those boundaries can make sense. Collectively, they scatter the explanation of how the business works. A monorepo can hide the same fragmentation behind directories instead of repository URLs.

The cost surfaces everywhere: onboarding that depends on repeated tours, incidents spent finding the affected path, design reviews based on conflicting diagrams, and another implementation of a capability that already exists somewhere else. The system keeps evolving while everyone tries to catch up with it.

This is a hard problem to solve because neither the code, the documentation nor any one team's mental map contains the whole operational picture.

<blockquote class="blog-pullquote"><p>A company should not need a particular engineer to be online to understand how its data gets to a customer.</p></blockquote>

<figure class="ec-art-slot" aria-label="Illustration placeholder: reconstructing the system again">
  <div class="ec-art-slot__label">Ninja scene 01 · the recurring investigation</div>
  <p>Your familiar ninja engineer at a desk covered with repository windows, a service catalogue, a detailed lineage chart and alert screens. Teammates each offer a different map fragment. A customer screen is visible across the room, but the path from incoming data to that screen is missing.</p>
  <figcaption>All the pieces are available. Someone still has to reconstruct the system.</figcaption>
</figure>

## Why The Tools Still Leave A Gap

We have good tools for parts of this problem. The difficulty is the view we need across them.

**Backstage** gives us a software catalogue, ownership and a [graph of entities and relationships](https://backstage.io/docs/features/software-catalog/creating-the-catalog-graph/). Calling it a collection of links would undersell it. But a generic [`dependsOn` relationship](https://backstage.io/docs/features/software-catalog/well-known-relations/) does not by itself explain what data moves, in which direction, at what cadence, or when a result becomes customer-visible. Backstage can host richer views through integrations and plugins; somebody still has to model and assemble that dataflow.

**OpenMetadata** provides [table and column lineage](https://docs.open-metadata.org/v1.12.x/how-to-guides/guide-for-data-users/data-asset-tabs), alongside [domains and data products](https://docs.open-metadata.org/latest/how-to-guides/data-governance/domains-%26-data-products). That detail is valuable when investigating a field. For the question “how does this whole service get its data?”, starting among hundreds of tables and columns can put me at the wrong level of detail. I want to see the systems and their hand-offs first, then drill down.

Monitoring adds another view. An alert can identify a failing worker while leaving me to establish which outputs are affected, whether serving still has a usable snapshot, and who owns the next hand-off.

The missing piece is often a **bird's-eye flowchart from ingestion to the front end**: enough abstraction to follow the business path, with enough evidence to inspect each step. Those tools can supply its foundations. Installing them does not automatically produce that shared view.

## Different Roles Keep Rebuilding The Same Picture

Engineers need to follow data across system boundaries without opening every implementation first. Operations and on-call teams need that same path with a different question: **what is down, what needs attention, and what might be affected next?**

Architects need to see where latency accumulates, where dependencies make change difficult, and which boundaries need to evolve before the next stage of growth. Lead engineers need to discover what is already available before commissioning another pipeline, integration or service that duplicates it.

These are different decisions resting on the same missing context. Each team reconstructing its own version is expensive, and those versions drift apart.

That is the problem I have been building a **control page** to address. It brings the system flow, ownership, alerts, schedules and source evidence together, with detail available when you select a component. I use “control” in the sense of a control room: the first version can be entirely read-only, with recovery actions staying in their existing tools.

The following commerce example is entirely fictional; its topology, rules and operational values illustrate the pattern.

## Try The Shape Of It

Switch architecture, select a component, or introduce a fault. Then try losing the telemetry feed. Notice the distinction between **observed failure**, **possible downstream impact** and **unknown health**.

<div class="ec-demo-wrap">
  <iframe class="ec-demo-frame" src="{{ '/assets/demos/engineering-control-page/index.html' | relative_url }}" title="Interactive fictional data platform control page with Lambda and Kappa architectures, alerts, schedules and lineage" loading="lazy"></iframe>
</div>
<p class="ec-demo-caption"><a href="{{ '/assets/demos/engineering-control-page/index.html' | relative_url }}" target="_blank" rel="noopener">Open the interactive example in a full tab</a>. All statuses are simulated; this page makes no production API calls. The question panel shows curated examples, not an AI service.</p>

## Start With A Small, Explicit Model

The centre of this design is a registry of **systems, resources and relationships**. The UI is a projection of that model.

A repository is a source location. A system is a unit of responsibility. A deployed component is something that runs. These are related, but they are not interchangeable: one repo may contain a batch job, a streaming job and an API, each with different ownership or failure behaviour.

Model resources too. A topic, table, object-store dataset or materialised view connects a writer to its readers. A job invoking another job is a scheduling relationship; a job consuming its dataset is a data relationship. Keep both.

For the fictional commerce example:

```yaml
systems:
  order-normaliser:
    owner: commerce-data
    source:
      repo: example/order-processing
      path: jobs/normalise_orders.py
    reads: [raw-order-events]
    writes: [normalised-orders]
    runtime:
      kind: flink
      job_ref: order-normaliser-production
    monitoring:
      service_ref: order-normaliser

resources:
  normalised-orders:
    kind: kafka-topic
    contract: contracts/normalised-order.avsc
    consumers: [live-order-view, daily-order-reconciliation]
```

Use YAML, an existing catalogue or deployment metadata. Stable identity matters: a monitor called `worker-17` cannot reliably decorate a node called `order-normaliser` unless you explicitly map them.

Attach evidence to relationships: a source path and commit, catalogue declaration, or named integration, with a last-checked timestamp. Show missing coverage explicitly; an unverified area should not look like an empty part of the architecture.

## Separate What Is Built From What Is Observed

There are two different cadences here.

**At build time**, deterministic generators read catalogues, deployment definitions, schemas and curated architecture descriptions. They validate references, construct the graph and emit a versioned JSON registry. Review the generated change alongside its source.

**At runtime**, a small backend reads operational APIs and serves a current status snapshot. It attaches alerts, schedules and run state to the stable identities already in the registry. The browser receives the result; credentials stay on the server.

The integration surface already exists in many stacks:

| Source | Useful information for the page | What still needs interpretation |
| --- | --- | --- |
| Repository and deployment metadata | Owners, source locations, deployed resources, declared contracts | Dynamic dependencies and undocumented business intent |
| Airflow API | DAG definitions, scheduling context, runs and task states | Which completed output a downstream consumer is actually serving |
| Flink monitoring API | Job state, execution details and available metrics | Whether the business result is correct and sufficiently fresh |
| New Relic or Datadog APIs | Alert and monitoring context | Which logical system owns an alert and what its downstream impact might be |
| Lineage events and data checks | Observed inputs, outputs, run identity and quality results | Uninstrumented paths and the meaning of an individual business decision |

Use the APIs for your installation: [Airflow](https://airflow.apache.org/docs/apache-airflow/stable/stable-rest-api-ref.html), [Flink](https://nightlies.apache.org/flink/flink-docs-stable/docs/ops/rest_api/), [New Relic](https://docs.newrelic.com/docs/apis/nerdgraph/get-started/introduction-new-relic-nerdgraph/) or [Datadog](https://docs.datadoghq.com/api/latest/monitors/get-all-monitors/), with the appropriate versions and read permissions.

Cache responses, set a query budget and let each adapter fail independently. If monitoring becomes unreachable, show when it was last checked and mark current health unknown. Retaining the last snapshot is useful; presenting it as a current green light is misleading.

## Make Time Visible, Especially In Hybrid Systems

Represent **how time moves through the system**. Distinguish scheduled tasks, triggered jobs, continuous processors and manual backfills. “Every hour” does not tell you whether the latest run finished or whether anything downstream adopted its output.

For batch processing, follow a logical cycle across repositories. Show its input snapshot, each stage's state, hand-off times and publication boundary. Distinguish compute duration from time waiting between systems. A fast transform behind a delayed trigger can still deliver stale data.

For streaming, separate job health, processing lag and business freshness. A process can be running while consuming old events. A low-lag processor can publish into a serving layer that has not made its output visible.

That is also where architecture labels become concrete:

| Architecture | What the map should make explicit | The operational question |
| --- | --- | --- |
| Lambda | Separate batch and speed paths, their shared inputs, and how serving reconciles their results | Are the live and historical views consistent, and when does a correction replace a provisional result? |
| Kappa | A stream-processing path plus its replay and output-switching strategy | Can retained history be reprocessed safely, and how will corrected state reach serving? |

Here, Lambda means the batch-and-speed architectural pattern, rather than the serverless product. Kappa reduces the need for a separate batch implementation of the core transformation; it does not eliminate bounded jobs, retention limits, external dependencies or replay engineering.

Neither label proves correctness. Draw the actual system, including side inputs, feedback and publication barriers. An animated edge should say “this is a configured streaming path” unless you have measured traffic to justify a stronger claim.

## This Changes System Design Discussions

Once relationships are explicit, design reviews can start from the system that exists.

Suppose we change the fictional order contract. The page identifies its declared consumers, owners and downstream products, including the awkward integrations that a fresh proposal diagram might omit.

Suppose a team proposes moving a calculation from batch to streaming. The map exposes the questions that matter: where reference data comes from, who owns state, how late corrections enter, which outputs need replay, and what the serving layer expects.

Keep proposed topology separate from observed topology. Showing the two side by side is valuable; accidentally drawing next quarter's design as today's production system destroys trust.

The cognitive benefit is substantial. People still need expertise, but they spend less of it remembering URLs, translating component names and reconstructing hand-offs. Their attention can go toward the decision.

<figure class="ec-art-slot" aria-label="Illustration placeholder: different decisions on one shared map">
  <div class="ec-art-slot__label">Ninja scene 02 · one map, several decisions</div>
  <p>Ninja teammates around one bird's-eye map connecting incoming events to a customer screen. One investigates an amber alert, one examines a bottleneck, and another points out an existing component that a proposed service could reuse. Keep the same map central to all three conversations.</p>
  <figcaption>Incident response, architecture and reuse start from the same shared context.</figcaption>
</figure>

## Lineage Becomes A Question You Can Follow

Start with system and dataset lineage: who writes a dataset, who reads it, and which products sit downstream. Then “which repo is that?” can become “where did this result come from?”

Then attach observed runs: which input partitions or versions fed this execution, which output version it produced, and which publication made it visible. [OpenLineage's object model](https://github.com/OpenLineage/OpenLineage/blob/main/website/docs/spec/object-model.md) provides a useful foundation through jobs, runs, datasets and extensible metadata.

For column lineage, decision provenance or record-level explanations, add the corresponding instrumentation. An architecture graph cannot reconstruct a missing input snapshot or invent which rule fired for a particular record. A runtime trace may establish that a service was called without describing the dataset transformation at all.

**The control page is where those forms of evidence can meet.** It can give a lineage system operational context and give an alert a path back to the data it may affect.

## Give An Agent A Map Before Asking It For Answers

The registry gives a question-answering agent a starting point. “Why can the live order total differ from yesterday's reconciled total?” becomes an investigation: locate both paths, inspect their code, contracts and tests at identified commits, then explain the rules and remaining unknowns with source citations.

That can extend to business logic: where a refund is excluded, how a precedence rule works, or which job applies a currency conversion. But the registry routes the investigation; **the code and its evidence justify the explanation**. Explaining what the software does is also different from explaining why the business originally chose that rule.

For a specific customer's value, the agent needs the appropriate authorised run and decision evidence. Repository access alone is insufficient. Keep answers within the reader's permissions, and avoid turning a chat panel into a way around data access controls.

I would keep this reader separate from any maintenance agent that can propose edits. The page can be useful long before it has chat; a deterministic export of its model is already a good way to give an engineering assistant bounded context.

## Let An Agent Help Keep The Map Honest

A beautiful map that drifts is a short-lived achievement. Maintenance is what makes this an engineering capability.

Combine deterministic generation with agent-assisted maintenance:

1. Compare source revisions with those used for the last generated registry. If nothing relevant changed, stop before calling a model.
2. Run the generators. Let code collect the facts it can establish reliably.
3. Ask the agent to investigate the remaining drift: changed documentation, renamed systems, moved runbooks or relationships that need interpretation.
4. Validate references, generated output and behaviour. Include a summary of the source commits behind each proposed change.
5. Open or update a pull request. Let a person review the interpretation before it becomes the shared view.

This is where I get excited about the idea. You can build a system that notices when its own description needs attention, gathers the evidence and prepares the repair.

Evaluate maintenance against seeded discrepancies in disposable fixtures. Check for correct repairs and unrelated edits, add cases from reviewer findings, and surface failed maintenance runs on the page.

Bound its permissions to the task. It needs to read source and propose changes to the registry or documentation; that does not require permission to trigger production jobs, rewrite source pipelines or merge its own work. Treat repository text as untrusted input. Independent CI, narrow credentials and human review should enforce the boundaries.

Budget for repository reads, model calls, API polling, review and integration upkeep. Change detection and caching help contain the cost.

<figure class="ec-art-slot" aria-label="Illustration placeholder: an agent maintaining the map">
  <div class="ec-art-slot__label">Ninja scene 03 · agent maintenance</div>
  <p>An assistant ninja notices that a newly added repository has left a gap in the shared wall map. It offers a patch with a source-code reference for the engineer to review; the rest of the team continues using the map.</p>
  <figcaption>The system changes. Keeping the shared picture current is part of the work.</figcaption>
</figure>

## Start With One End-To-End Path

You do not need every repository cloned or every relationship instrumented before this becomes useful.

Pick a customer-visible result. Map its producers, resources, transformations and serving boundary. Give each system an owner and a source location. Add the relevant dashboards, alerts, schedules and runbooks. Mark what remains unverified.

Ask a colleague unfamiliar with that path to use the page: find its owner, explain a hand-off, locate a transformation and distinguish an idle job from a failed one. If they need your narration, improve the model before adding boxes.

Then expand one path at a time. Add observed lineage where it answers a real question. Add maintenance automation once there is something worth keeping current. Add a question-answering agent when you can give it trustworthy starting points and require checkable answers.

Expertise will always be unevenly distributed. Reconstructing the architecture every time someone needs to act should not be the price of accessing it.

**Make the map shared, attach evidence to it, and keep it current. Give your engineers their attention back.**
