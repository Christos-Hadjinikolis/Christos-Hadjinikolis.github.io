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

I have been building a control page to make that knowledge explicit: the systems, the data flowing between them, the teams that own them, and the operational evidence that tells us what is happening now. Building it has made me increasingly convinced that this is one of the most useful things you can do for a growing data organisation.

Especially when your ETL processes and distributed services live across many small repositories. But the same problem exists inside a monorepo. Putting code in one place does not automatically make its relationships understandable.

<blockquote class="blog-pullquote"><p>A company should not need a particular engineer to be online to understand how its data gets to a customer.</p></blockquote>

This article describes the general pattern. The commerce platform below is entirely fictional; its names, topology, rules and operational values are illustrative.

<figure class="ec-art-slot" aria-label="Illustration placeholder: architecture in the dark">
  <div class="ec-art-slot__label">Ninja scene 01 · opening illustration</div>
  <p>Your familiar ninja engineer with a torch, surrounded by floating repository islands. Different teammates each hold a fragment of the map; the connections disappear into darkness.</p>
  <figcaption>The system works. Understanding it still depends on who is in the room.</figcaption>
</figure>

## The Missing Layer Between Code And Dashboards

Repositories tell you how a component is implemented. Monitoring tells you what a component is doing. Documentation tries to explain why it exists.

The expensive part is joining those views while you are trying to make a decision.

An alert says a worker is failing. Which datasets are affected? Is the customer API reading its output or an older snapshot? Is there a streaming path still running? Does the next batch repair the problem, or publish it more widely? Who owns the hand-off?

A **control page** brings those relationships into one place. Select a system and see its purpose, owner, inputs, outputs, repository, runbook, alerts, schedule and recent runs. Follow an output to its consumers. Move from a data producer to the product that uses it.

I use “control” in the sense of a control room: a place to understand the operation. The first version can be entirely read-only. Recovery actions can stay in the tools that already own their permissions and audit trails.

This is what makes the idea powerful. A collection of healthy dashboards can still leave you unable to explain the system. A shared map gives those dashboards a place in the story.

## Try The Shape Of It

Switch architecture, select a component, or introduce a fault. Then try losing the telemetry feed. Notice the distinction between **observed failure**, **possible downstream impact** and **unknown health**.

<div class="ec-demo-wrap">
  <iframe class="ec-demo-frame" src="{{ '/assets/demos/engineering-control-page/index.html' | relative_url }}" title="Interactive fictional data platform control page with Lambda and Kappa architectures, alerts, schedules and lineage" loading="lazy"></iframe>
</div>
<p class="ec-demo-caption"><a href="{{ '/assets/demos/engineering-control-page/index.html' | relative_url }}" target="_blank" rel="noopener">Open the interactive example in a full tab</a>. All statuses are simulated; this page makes no production API calls. The question panel shows curated examples, not an AI service.</p>

The useful interactions are simple. An engineer selects a failing component and sees its context. A new joiner follows the flow without opening ten repos. A technical lead asks what changes when a dataset moves or a publisher is replaced.

The page becomes a shared place to reason.

## Start With A Small, Explicit Model

The centre of this design is a registry of **systems, resources and relationships**. The UI is a projection of that model.

A repository is a source location. A system is a unit of responsibility. A deployed component is something that runs. These are related, but they are not interchangeable: one repo may contain a batch job, a streaming job and an API, each with different ownership or failure behaviour.

Model resources too. A topic, table, object-store dataset or materialised view connects a writer to its readers. A job invoking another job is a scheduling relationship; a job consuming its dataset is a data relationship. Keep both.

Here is a deliberately small declaration for our fictional commerce example:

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

Use whatever format fits your organisation: YAML, an existing service catalogue, deployment metadata, or a combination. The important part is stable identity. A monitor called `worker-17` cannot reliably decorate a node called `order-normaliser` unless you explicitly map them.

Every asserted relationship should carry evidence: the source path and commit, a catalogue declaration, or a named integration that observed it. A last-checked timestamp is useful too. A blank part of the graph should be visible as a coverage gap, rather than quietly treated as an empty part of the architecture.

In micro-repos, the source locator is usually a repo plus a path. In a monorepo, it is usually a package or directory plus a path. The rest of the model barely changes. You are describing responsibilities and contracts, not drawing boxes around Git boundaries.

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

These adapters are practical integration points, rather than a requirement to standardise your entire company on one vendor. See the official [Airflow API reference](https://airflow.apache.org/docs/apache-airflow/stable/stable-rest-api-ref.html), [Flink monitoring API](https://nightlies.apache.org/flink/flink-docs-stable/docs/ops/rest_api/), [New Relic NerdGraph introduction](https://docs.newrelic.com/docs/apis/nerdgraph/get-started/introduction-new-relic-nerdgraph/) and [Datadog monitor API](https://docs.datadoghq.com/api/latest/monitors/get-all-monitors/). API versions and permissions need to match the installation you actually operate.

Cache responses, set a query budget and let each adapter fail independently. If monitoring becomes unreachable, show when it was last checked and mark current health unknown. Retaining the last snapshot is useful; presenting it as a current green light is misleading.

## Make Time Visible, Especially In Hybrid Systems

The page gets much more useful when it represents **how time moves through the system**.

A scheduled task, a triggered task, a continuously running processor and a manually launched backfill should look different. “Every hour” does not tell you whether the latest run started, whether it finished, or whether anything downstream adopted its output.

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

Suppose we change the fictional order contract. The page can identify its declared consumers, their owners and the serving products downstream. We can inspect the boundary where the new contract would arrive, rather than debating a clean diagram that omits the awkward integration.

Suppose a team proposes moving a calculation from batch to streaming. The map exposes the questions that matter: where reference data comes from, who owns state, how late corrections enter, which outputs need replay, and what the serving layer expects.

Keep proposed topology separate from observed topology. Showing the two side by side is valuable; accidentally drawing next quarter's design as today's production system destroys trust.

The cognitive benefit is substantial. People still need expertise, but they spend less of it remembering URLs, translating component names and reconstructing hand-offs. Their attention can go toward the decision.

<figure class="ec-art-slot" aria-label="Illustration placeholder: a shared engineering control room">
  <div class="ec-art-slot__label">Ninja scene 02 · after the design discussion</div>
  <p>The same ninja and teammates around one illuminated wall map. Streaming and batch lanes are distinct, an amber alert has a visible owner, and a new joiner can follow a path to a customer product.</p>
  <figcaption>A shared map lets expertise travel further than the person who holds it.</figcaption>
</figure>

## Lineage Becomes A Question You Can Follow

There is a useful progression from “which repo is that?” to “where did this result come from?”

Start with system and dataset lineage: which process writes this dataset, which processes read it, and which products sit downstream. That alone can remove a remarkable amount of searching.

Then attach observed runs: which input partitions or versions fed this execution, which output version it produced, and which publication made it visible. [OpenLineage's object model](https://github.com/OpenLineage/OpenLineage/blob/main/website/docs/spec/object-model.md) provides a useful foundation through jobs, runs, datasets and extensible metadata.

For column lineage, decision provenance or record-level explanations, add the corresponding instrumentation. An architecture graph cannot reconstruct a missing input snapshot or invent which rule fired for a particular record. A runtime trace may establish that a service was called without describing the dataset transformation at all.

**The control page is where those forms of evidence can meet.** It can give a lineage system operational context and give an alert a path back to the data it may affect.

## Give An Agent A Map Before Asking It For Answers

Once the registry exists, a question-answering agent has a much better starting point than a pile of repository URLs.

“Why can the live order total differ from yesterday's reconciled total?” becomes an investigation. Locate the live and historical paths. Find the relevant transformation code, contracts and tests. Read them at identified commits. Explain the rules, including what is still unknown, and cite the files and lines supporting the answer.

That can extend to business logic: where a refund is excluded, how a precedence rule works, or which job applies a currency conversion. But the registry routes the investigation; **the code and its evidence justify the explanation**. Explaining what the software does is also different from explaining why the business originally chose that rule.

For a specific customer's value, the agent needs the appropriate authorised run and decision evidence. Repository access alone is insufficient. Keep answers within the reader's permissions, and avoid turning a chat panel into a way around data access controls.

I would keep this reader separate from any maintenance agent that can propose edits. The page can be useful long before it has chat; a deterministic export of its model is already a good way to give an engineering assistant bounded context.

## Let An Agent Help Keep The Map Honest

A beautiful map that drifts is a short-lived achievement. Maintenance is what makes this an engineering capability.

The pattern I have been building combines deterministic generation with agent-assisted maintenance. The sequence is deliberately ordinary:

1. Compare source revisions with those used for the last generated registry. If nothing relevant changed, stop before calling a model.
2. Run the generators. Let code collect the facts it can establish reliably.
3. Ask the agent to investigate the remaining drift: changed documentation, renamed systems, moved runbooks or relationships that need interpretation.
4. Validate references, generated output and behaviour. Include a summary of the source commits behind each proposed change.
5. Open or update a pull request. Let a person review the interpretation before it becomes the shared view.

This is where I get excited about the idea. You can build a system that notices when its own description needs attention, gathers the evidence and prepares the repair.

The feedback loop matters more than the model. Seed a few known discrepancies in a disposable fixture and check whether the agent repairs them without unrelated edits. Add cases when reviewers find a new kind of miss. Surface failed checks and failed maintenance runs on the page too.

Bound its permissions to the task. It needs to read source and propose changes to the registry or documentation; that does not require permission to trigger production jobs, rewrite source pipelines or merge its own work. Treat repository text as untrusted input. Independent CI, narrow credentials and human review should enforce the boundaries.

The operating cost is real: repository reads, model calls, API polling, review time and integration upkeep. Change detection, caching and targeted investigation keep that cost attached to useful work.

<figure class="ec-art-slot" aria-label="Illustration placeholder: an agent maintaining the map">
  <div class="ec-art-slot__label">Ninja scene 03 · agent maintenance</div>
  <p>A small assistant ninja compares two map scrolls and hands a highlighted patch to the engineer. The engineer reviews it at a desk; the production control levers remain behind glass.</p>
  <figcaption>The assistant prepares the correction. The review decides whether the map should change.</figcaption>
</figure>

## Start With One End-To-End Path

You do not need every repository cloned or every relationship instrumented before this becomes useful.

Pick a customer-visible result. Map its producers, resources, transformations and serving boundary. Give each system an owner and a source location. Add the relevant dashboards, alerts, schedules and runbooks. Mark what remains unverified.

Generate the registry, render the page and ask a colleague unfamiliar with that path to use it. Can they find the owner? Explain the hand-off? Locate the code behind a transformation? Distinguish an idle job from a failed one? If they still need you to narrate the whole thing, improve the model before adding more boxes.

Then expand one path at a time. Add observed lineage where it answers a real question. Add maintenance automation once there is something worth keeping current. Add a question-answering agent when you can give it trustworthy starting points and require checkable answers.

Growing companies will always have people with deeper knowledge than everyone else. That is healthy. What becomes expensive is requiring those people to reconstruct the architecture every time someone else needs to act.

**Make the map shared, attach evidence to it, and keep it current. Give your engineers their attention back.**
