---
title: "Stop Operating Your Data Platform From Memory"
title_html: "Stop Operating Your Data Platform <span class='blog-title-accent blog-title-accent--graph'>From Memory</span>"
author: Christos Hadjinikolis
layout: post
date: 2026-11-29
permalink: /review-room/engineering-control-page/
sitemap: false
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
tldr_learn: "How a shared system map exposes interfaces and end-to-end time, connects questions to code across repositories, and stays current as systems change."
tldr_takeaways: ["Map interfaces and feedback loops, not just the forward path", "Measure waiting and hand-offs as well as individual jobs", "Use Graphify indexes and source evidence to investigate across repositories", "Keep the shared picture current as systems change"]
---

<link rel="stylesheet" href="{{ '/assets/css/engineering-control-article.css' | relative_url }}" />
<script src="{{ '/assets/js/engineering-control-article.js' | relative_url }}" defer></script>

<div class="ec-draft-note"><strong>Review copy.</strong> This is a working draft; the interactive example and illustrations are ready for feedback.</div>

A customer asks why a number changed. You find a dashboard, a DAG, a few repositories and, eventually, the person who remembers how it all fits together. What happens when they are away?

I have wrestled with this problem throughout my career, managing large estates of distributed systems. So I built a **control page**: a shared map of how systems connect, enriched with their health, schedules and owners. It helps engineers investigate issues and reason about the whole journey, from source to customer. Let me show you how.

[Backstage](https://backstage.io/docs/features/software-catalog/creating-the-catalog-graph/) and [OpenMetadata](https://docs.open-metadata.org/v1.12.x/how-to-guides/guide-for-data-users/data-asset-tabs) are useful foundations for ownership and lineage. But putting them in place does not automatically give you the end-to-end picture of *your* business flows. Someone still has to connect the dots.

<figure class="blog-figure ec-illustration">
  <img src="{{ '/assets/images/posts/2026/engineering-control-page/tracing-broken-system-map.png' | relative_url }}" alt="Engineers piece together fragments of a system map." loading="lazy" />
  <figcaption class="blog-figure__caption">The pieces exist. The challenge is seeing how they fit together.</figcaption>
</figure>

## The connections are already in your repositories

Maybe you don't know how everything is connected. But the **I/O contracts** in your repositories hold some excellent clues.

Say one system writes to a topic called `orders.events` and another reads from it. A third publishes a table used by an API. Topic, file, table and resource names appear on both sides of a hand-off. Piece those references together and you can start telling a story that was already there, scattered across repositories.

Matching names are a starting point, not proof. Aliases, reused names and different environments can mislead you. Check the configuration, contracts and ownership; record the evidence and confirm uncertain connections with the people who know them. The result is a map of systems, resources and their verified hand-offs—not just a list of repositories.

## Now give the map a pulse

The boxes can represent an Airflow DAG, a scheduled cron job, a Spark batch pipeline or a long-running Flink streaming job. Kafka topics, tables, files and APIs show how they exchange data. Flink processes streams continuously; Kafka carries events between producers and consumers. Each component plays a different part in the journey.

The map comes to life when you connect it to **operational APIs**. Monitoring services such as Datadog, New Relic and CloudWatch can supply alerts; orchestrators such as Airflow can supply DAG status, triggers and schedules. Link each component to its owner, runbook and existing dashboards, including Flink's. Now a reader can move from the big picture to the right investigation in a click.

<figure class="ec-flow" aria-label="From repository contracts to a system map enriched with operational signals">
  <div class="ec-flow__steps">
    <div class="ec-flow__step"><span>1 · Discover</span><strong>Repository contracts</strong><small>Topics, tables, files and APIs</small></div>
    <div class="ec-flow__step"><span>2 · Connect</span><strong>Shared system map</strong><small>Verified hand-offs and owners</small></div>
    <div class="ec-flow__step"><span>3 · Add a pulse</span><strong>Operational APIs</strong><small>Alerts, runs and schedules on the map</small></div>
  </div>
  <figcaption>Code reveals clues; people verify connections; operational signals bring the map to life.</figcaption>
</figure>

The join matters: a monitoring alert must be mapped to the right component **and environment**. If an API fails or a signal is stale, say so; an unknown state is not a green light. Links can take you to the existing tools to act—the control page itself can stay read-only.

## Try the control page

This fictional commerce example brings those ideas together. Select a component to explore its owner and potential downstream impact; try the timetable and the “From API to screen” inspector. A dependency is a reason to investigate, not proof of a customer outage.

<div class="ec-demo-wrap">
  <iframe class="ec-demo-frame" src="{{ '/assets/demos/engineering-control-page/index.html' | relative_url }}" title="Interactive fictional data platform control page with Lambda and Kappa architectures, alerts, schedules and lineage" loading="lazy"></iframe>
</div>
<p class="ec-demo-caption"><a href="{{ '/assets/demos/engineering-control-page/index.html' | relative_url }}" target="_blank" rel="noopener">Open the example in a full tab</a>. Statuses are simulated and no production APIs are called. The question panel contains curated examples, not a live AI service. Animation can be paused and respects reduced-motion preferences.</p>

## What belongs on the map?

Bring together the details that help people understand and act:

- **Systems and interfaces:** who produces and consumes each resource, which team owns the hand-off, and where an output feeds a later run.
- **Health and response:** alerts, last-observed status, owners, runbooks and links to the source dashboards. Show unmonitored or stale signals as unknown.
- **Time and triggers:** schedules, dependencies, execution and waiting time. A fast job can still deliver stale data if it waits hours for its inputs.

This shared view serves different questions. An on-call engineer can trace possible impact and find the right owner. An architect can spot a long wait between healthy jobs, reason about feedback loops, or examine the contracts affected by moving work into a stream. A team planning a change can see who is upstream and downstream before making it.

In my own work, making interfaces and loops visible let me examine the **whole pipeline as an optimisation problem**. That is my assessment of what the view made possible, not a measured speedup. Engineers, analysts and product colleagues have also told me informally that they found the page helpful.

<figure class="blog-figure ec-illustration">
  <img src="{{ '/assets/images/posts/2026/engineering-control-page/shared-route.png' | relative_url }}" alt="Engineers use a shared system map to investigate an alert, a bottleneck and a possible reusable component." loading="lazy" />
  <figcaption class="blog-figure__caption">One picture, different questions: incident response, architecture and reuse.</figcaption>
</figure>

## Ask where the business logic lives

Once the map knows which systems participate in a flow, imagine asking it: **“Where are cancelled orders excluded from customer totals?”** The answer may be spread across teams and repositories. A chatbot that can follow the map, find the relevant code and explain it with source links can save a lot of detective work.

That is the read-only guide I am building. It uses the registry to narrow the search, then follows code references and reads source files. Its answers should cite the repository, commit and lines—or admit when the evidence is missing. It is being trialled in development, with bounded read-only tools; the fictional demo above does not run it.

[Graphify](https://github.com/Graphify-Labs/graphify) helps make this practical. It turns code syntax into a queryable graph of functions, classes and calls. Compact, commit-labelled indexes let the guide search across tens of repositories without rebuilding every graph for every question. The code-only indexing step does not use an LLM.

<figure class="blog-figure blog-figure--compact">
  <a href="https://github.com/Graphify-Labs/graphify"><img src="{{ '/assets/images/posts/2026/engineering-control-page/graphify-logo.png' | relative_url }}" alt="Graphify logo; opens the Graphify project on GitHub." loading="lazy" /></a>
  <figcaption class="blog-figure__caption"><a href="https://github.com/Graphify-Labs/graphify">Graphify</a> makes code structure searchable.</figcaption>
</figure>

The code graph helps find implementation; the registry describes hand-offs between systems. Neither proves what happened in a particular run. Indexes can also lag a commit, so the guide needs to check freshness and read the source.

## Let an agent help maintain the map

A map that nobody updates will eventually send people in the wrong direction. This is where a **separate maintenance agent** becomes valuable: it can look for changes across repositories on a schedule, instead of relying on someone to remember to update a diagram.

The routine checks which repositories moved, refreshes generated facts and code indexes, and investigates remaining drift. It validates its proposed changes and opens a pull request with the evidence for a person to review. If nothing changed, it can stop early; if checks fail, those failures need to be visible.

This is built and being tried in development, not an assertion of a production rollout. The agent proposes; a human reviews and merges. The question-answering guide and maintenance agent have different jobs and permissions.

<figure class="blog-figure ec-illustration">
  <img src="{{ '/assets/images/posts/2026/engineering-control-page/maintaining-the-map.png' | relative_url }}" alt="Engineers review a proposed change to a system map against source code." loading="lazy" />
  <figcaption class="blog-figure__caption">As the system changes, the map needs a way to change with it.</figcaption>
</figure>

## Start with one journey

Pick one customer-visible result. Map its producers, consumers, owners and feedback loops. Add one monitoring source and the relevant schedules. Then ask someone unfamiliar with the path to find an owner, trace a hand-off and explain where time is spent.

There is work to maintaining the model and integrations. But if every investigation starts by finding the person who remembers the system, you are already paying for that missing map.

<details markdown="1">
<summary><strong>Under the hood</strong> — an example registry and API connections</summary>

A registry joins a logical system to its resources, owner and operational identities. This fictional example is illustrative:

```yaml
systems:
  order-reconciliation:
    owner: commerce-data
    repo: example/order-reconciliation
    reads: [archived-order-events]
    writes: [reconciled-customer-totals]
    airflow_dag: order_reconciliation
    monitoring:
      environment: production
      condition_ids: ["demo-condition-42"]
    runbook: /runbooks/order-reconciliation
```

A monitoring adapter maps an issue to that identity and environment. This is an illustrative page contract, not a vendor payload:

```json
{
  "system": "order-normaliser",
  "environment": "production",
  "signal": "health",
  "priority": "CRITICAL",
  "acknowledged": false,
  "observed_at": "2026-12-01T10:04:00Z",
  "source": "new-relic:demo-issue-7"
}
```

Airflow can supply DAG and task information through read-only calls appropriate to its version:

```text
GET /api/v1/dags/order_reconciliation
GET /api/v1/dags/order_reconciliation/dagRuns?order_by=-start_date&limit=1
GET /api/v1/dags/order_reconciliation/dagRuns/{run_id}/taskInstances
```

Keep timestamps and unmapped issues visible; a failed API read is not a healthy component. A schedule of `None` may mean an upstream job or a person triggers the DAG. Links to the underlying monitoring and orchestration tools provide the detail and actions.

<figure class="blog-figure blog-figure--wide">
  <img src="{{ '/assets/images/posts/2026/engineering-control-page/api-to-map.svg' | relative_url }}" alt="A fictional monitoring response joins a registry identity and environment to produce an alert on a mapped component." loading="lazy" />
  <figcaption class="blog-figure__caption">An observation is joined to an explicit system identity.</figcaption>
</figure>

<figure class="blog-figure blog-figure--wide">
  <img src="{{ '/assets/images/posts/2026/engineering-control-page/schedules-and-triggers.svg' | relative_url }}" alt="Fictional schedule cards show scheduled, upstream-triggered, dataset-triggered and paused DAGs." loading="lazy" />
  <figcaption class="blog-figure__caption">Schedules, triggers and run states tell different stories.</figcaption>
</figure>

</details>
