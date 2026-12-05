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
tldr_learn: "How a shared system map exposes interfaces and end-to-end time, how Graphify helps a read-only agent find code across repositories, and how an agent helps keep the map current."
tldr_takeaways: ["Map interfaces and feedback loops, not just the forward path", "Measure waiting and hand-offs as well as individual jobs", "Use Graphify indexes and source evidence to investigate across repositories", "Use scheduled agent-assisted maintenance to propose reviewed updates"]
---

<link rel="stylesheet" href="{{ '/assets/css/engineering-control-article.css' | relative_url }}" />
<script src="{{ '/assets/js/engineering-control-article.js' | relative_url }}" defer></script>

<div class="ec-draft-note"><strong>Review copy.</strong> This is a working draft; the interactive example and illustrations are ready for feedback.</div>

A customer asks why a number changed. You start with a repository, then a dashboard, an Airflow DAG and a Slack thread. Eventually, you find someone who remembers how the data reaches the customer.

That is a **knowledge silo**: the system works, but understanding it depends on who is available. As engineers, we are expected to change code and design the architecture around it. That is hard when the complete picture lives in several people's heads.

I have been building a **control page** to bring that picture together: a shared map of systems, data hand-offs, ownership, health and schedules. A read-only agent can help answer questions across the mapped repositories; a separate maintenance agent can propose updates when the system changes.

> A company should not need a particular engineer to be online to understand how its data gets to a customer.

<figure class="blog-figure ec-illustration">
  <img src="{{ '/assets/images/posts/2026/engineering-control-page/tracing-broken-system-map.png' | relative_url }}" alt="A ninja engineer and colleagues piece together fragments of a dataflow map, with the connection to the customer screen missing." loading="lazy" />
  <figcaption class="blog-figure__caption">All the pieces are available. Someone still has to reconstruct the system.</figcaption>
</figure>

## One map, different questions

An on-call engineer wants to know what failed and what might be affected. An architect wants to find the bottleneck. A lead wants to know whether a proposed component already exists. They need different answers, but they start with the same path from source data to a customer-visible result.

I built a control page for a production data platform that spans teams and repositories. Making the hand-offs, feedback loops and waiting time visible let me examine the **whole pipeline as a connected optimisation problem**, rather than asking only which job is slow. That is my assessment of what the view enabled, not a claim that it has already delivered an end-to-end speedup. Engineers, analysts and product colleagues have told me informally that they found the page helpful; that is encouraging feedback, not a measured adoption study.

The illustration below is a fictional commerce system. Open the interactive example to select a failed component, inspect its owner and follow the possible impact towards serving. The statuses are simulated: an arrow shows a dependency, not a confirmed customer outage.

<details markdown="1">
<summary><strong>Try the interactive control page</strong> — expand the fictional example</summary>

<div class="ec-demo-wrap">
  <iframe class="ec-demo-frame" src="{{ '/assets/demos/engineering-control-page/index.html' | relative_url }}" title="Interactive fictional data platform control page with Lambda and Kappa architectures, alerts, schedules and lineage" loading="lazy"></iframe>
</div>
<p class="ec-demo-caption"><a href="{{ '/assets/demos/engineering-control-page/index.html' | relative_url }}" target="_blank" rel="noopener">Open the animated example in a full tab</a>. Try the DAG timetable modes, hover cards and “From API to screen” inspector. All statuses are simulated; this page makes no production API calls. The question panel shows curated examples, not an AI service. Animation can be paused and respects reduced-motion preferences.</p>

</details>

## What belongs on the map?

Start with systems and the **resources between them**: who produces a topic, table or API; who consumes it; and which team owns each hand-off. Include schedules, triggers and a link to the source. A repository, a running component and a dataset are different things; drawing them as one box hides decisions you will need later.

Then add the information that changes how people act:

- **Health:** place an alert on the component it refers to. Show unmonitored or stale data as unknown, rather than green.
- **Time:** follow a snapshot through each stage and separate execution from waiting. A fast job behind a queue can still deliver stale data.
- **Feedback:** show when an output feeds a *later* run. A live service can look healthy while its batch-refreshed inputs are stale.
- **Interfaces:** name what crosses a team boundary and let readers follow the same hand-off in both directions.

A map can make a better optimisation question possible: should we accelerate a task, remove a wait or change a hand-off? If a team proposes moving a calculation from batch to streaming, it should also reveal the reference data, state, late corrections and downstream contracts involved. It cannot answer those questions without evidence, and a projection is still an estimate. Keep actual observations separate from proposed designs.

<figure class="blog-figure ec-illustration">
  <img src="{{ '/assets/images/posts/2026/engineering-control-page/shared-route.png' | relative_url }}" alt="Three ninja engineers use the same dataflow map to investigate an alert, a bottleneck and a possible reusable component." loading="lazy" />
  <figcaption class="blog-figure__caption">Incident response, architecture and reuse start from the same shared context.</figcaption>
</figure>

### What about the tools we already have?

[Backstage](https://backstage.io/docs/features/software-catalog/creating-the-catalog-graph/) can supply ownership and relationships; [OpenMetadata](https://docs.open-metadata.org/v1.12.x/how-to-guides/guide-for-data-users/data-asset-tabs) can provide detailed lineage. Monitoring and orchestration APIs add health and schedules. They are valuable foundations. The work is joining them into the particular end-to-end view people need—and making the gaps visible.

<details markdown="1">
<summary><strong>How to build the view</strong> — example registry, monitoring and Airflow API details</summary>

## Why The Tools Still Leave A Gap

We have good tools for parts of this problem. The difficulty is the view we need across them.

**Backstage** gives us a software catalogue, ownership and a [graph of entities and relationships](https://backstage.io/docs/features/software-catalog/creating-the-catalog-graph/). Calling it a collection of links would undersell it. But a generic [`dependsOn` relationship](https://backstage.io/docs/features/software-catalog/well-known-relations/) does not by itself explain what data moves, in which direction, at what cadence, or when a result becomes customer-visible. Backstage can host richer views through integrations and plugins; somebody still has to model and assemble that dataflow.

**OpenMetadata** provides [table and column lineage](https://docs.open-metadata.org/v1.12.x/how-to-guides/guide-for-data-users/data-asset-tabs), alongside [domains and data products](https://docs.open-metadata.org/latest/how-to-guides/data-governance/domains-%26-data-products). That detail is valuable when investigating a field. For the question “how does this whole service get its data?”, starting among hundreds of tables and columns can put me at the wrong level of detail. I want to see the systems and their hand-offs first, then drill down.

Monitoring adds another view. An alert can identify a failing worker while leaving me to establish which outputs are affected, whether serving still has a usable snapshot, and who owns the next hand-off.

The missing piece is often a **bird's-eye flowchart from ingestion to the front end**: enough abstraction to follow the business path, with enough evidence to inspect each step. Those tools can supply its foundations. Installing them does not automatically produce that shared view.

## Start With A Small, Explicit Model

The centre of this design is a registry of **systems, resources and relationships**. The UI is a projection of that model.

A repository is a source location. A system is a unit of responsibility. A deployed component is something that runs. These are related, but they are not interchangeable: one repo may contain a batch job, a streaming job and an API, each with different ownership or failure behaviour.

Model resources too. A topic, table, object-store dataset or materialised view connects a writer to its readers. A job invoking another job is a scheduling relationship; a job consuming its dataset is a data relationship. Keep both.

Keep the identity mapping explicit. For example:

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

Use YAML, an existing catalogue or deployment metadata. Stable identity matters: a monitor called `worker-17` cannot reliably decorate a node called `order-normaliser` unless you explicitly map them.

Attach evidence to relationships: a source path and commit, catalogue declaration, or named integration, with a last-checked timestamp. Show missing coverage explicitly; an unverified area should not look like an empty part of the architecture.

## Connect The APIs To What People See

At build time, generators turn catalogues, deployment metadata and curated relationships into a reviewed JSON registry. At runtime, server-side adapters read monitoring and orchestration APIs, join their results to that registry and serve a status snapshot. The browser renders it; credentials stay on the server.

### New Relic: From An Issue To A Component Badge

Fetch open issues through [NerdGraph](https://docs.newrelic.com/docs/apis/nerdgraph/examples/nerdgraph-issues-api-via-github/), following pagination. A query can request issue identity, priority, state, entity identifiers and acknowledgement. Then map those identifiers to logical components and filter out other environments. With Datadog, a monitor adapter can feed the same internal model.

This join is the essential step. A matching issue becomes an alert on **Order normaliser**, with priority, acknowledgement and a runbook available on selection. Distinguish a paging health failure from a data-quality warning. Keep unmatched production issues visible as mapping gaps; dropping them makes the page look reassuringly complete.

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

That is an illustrative **page contract**, not a vendor payload. A red badge marks the observed problem; a separate downstream treatment marks possible impact. An arrow alone cannot prove the customer API is down. A component without configured monitoring should say so, rather than earning a green badge by omission.

<figure class="blog-figure blog-figure--wide">
  <img src="{{ '/assets/images/posts/2026/engineering-control-page/api-to-map.svg' | relative_url }}" alt="A fictional monitoring response joins registry identity and production scope, producing a critical alert badge on the Order normaliser component." width="1200" height="460" loading="lazy" />
  <figcaption class="blog-figure__caption">The API supplies an observation. The registry places it on the system people recognise. The badge becomes a way into the issue, owner and runbook.</figcaption>
</figure>

### Airflow: From API Reads To A Schedule Card

An [Airflow 2 API](https://airflow.apache.org/docs/apache-airflow/2.10.4/stable-rest-api-ref.html) adapter can start with these read-only requests for each mapped DAG:

```text
GET /api/v1/dags/order_reconciliation
GET /api/v1/dags/order_reconciliation/dagRuns?order_by=-start_date&limit=1
GET /api/v1/dags/order_reconciliation/dagRuns/{run_id}/taskInstances
```

Use the DAG definition and latest run to show **how it starts, whether it is paused, the latest state and the next scheduled run**. Task details support the deeper investigation. Airflow versions and authentication differ; use the API for your installation.

A schedule of `None` is not evidence of an unused job. Another DAG or a person may trigger it. Record a verified upstream trigger relationship separately, so its card can say “triggered by reconciliation after publication”. Dataset-triggered jobs need their own label. Next scheduled time is an expectation, not a promise of when compute will start.

<figure class="blog-figure blog-figure--wide">
  <img src="{{ '/assets/images/posts/2026/engineering-control-page/schedules-and-triggers.svg' | relative_url }}" alt="Four fictional schedule cards distinguish a daily schedule, an upstream publication trigger, input dataset updates and a paused DAG, each with different operational meaning." width="1200" height="490" loading="lazy" />
  <figcaption class="blog-figure__caption">Clock, trigger, dataset and pause are different answers to “what starts this job?” Last-run state is a separate observation.</figcaption>
</figure>

A fresh Airflow run reporting `failed` can put a failure signal on its owning component even without a matching monitoring issue. A failed API read should instead show a last-observed timestamp and stale or unknown state. These are different reasons for drawing different marks.

Poll adapters independently, cache results and bound query cost. A monitoring outage should not hide schedules; an Airflow outage should not erase alerts. [Flink's monitoring API](https://nightlies.apache.org/flink/flink-docs-stable/docs/ops/rest_api/) can add job and checkpoint context through the same approach. The page reads these tools; it does not need permission to trigger, clear or pause jobs.

</details>

## Let people ask the system

A reader should be able to ask: **“Where is this rule implemented, who owns it and how does the result reach the customer?”** An answer may span several teams, repositories and languages. The read-only guide I am building follows the registry to relevant systems, finds likely code, reads the source and returns references to the repository, commit and lines. It is being trialled in development and can only answer for what its tools can access.

For example, “where are cancelled orders excluded from customer totals?” leads the guide from the mapped dataflow to a code symbol, its callers and the relevant source lines. A fluent answer without evidence is not enough; if the information is missing, the guide should say so.

<figure class="blog-figure blog-figure--wide">
  <img src="{{ '/assets/images/posts/2026/engineering-control-page/question-to-code.svg' | relative_url }}" alt="A fictional cancelled-order question follows the system registry to a symbol and its callers, reads source lines at a commit, and returns an explanation with citations." width="1200" height="430" loading="lazy" />
  <figcaption class="blog-figure__caption">The guide narrows the search before reading code. A source reference makes the explanation checkable; fluency alone does not.</figcaption>
</figure>

### Where <span class="blog-highlight blog-highlight--graph">Graphify</span> helps

[Graphify](https://github.com/Graphify-Labs/graphify) builds a queryable graph of code. I use its code-only mode to extract functions, classes, source locations and calls without an LLM in the indexing step. The control page keeps a compact, commit-labelled index for each mapped repository, so the guide can search across tens of repositories without cloning all of them for every question.

<figure class="blog-figure blog-figure--compact">
  <a href="https://github.com/Graphify-Labs/graphify"><img src="{{ '/assets/images/posts/2026/engineering-control-page/graphify-logo.png' | relative_url }}" alt="Graphify logo; opens the Graphify project on GitHub." loading="lazy" /></a>
  <figcaption class="blog-figure__caption"><a href="https://github.com/Graphify-Labs/graphify">Graphify</a> turns source code into a graph that tools and coding agents can query.</figcaption>
</figure>

The index points the guide towards code; it does not prove what happened at runtime. To explain a specific result, you also need evidence of the input versions, run and output that produced it. Cross-repository data hand-offs still come from the system registry, and a nightly index may be behind a newer commit. A repository-specific refresh, source read or text search helps when the index is stale or incomplete. The guide has bounded read-only tools; it does not need a shell or permission to change production.

## Keep the picture current

A map that drifts becomes another reason to ask the person who remembers. I am trialling a separate **maintenance agent** to help:

1. Check which repositories changed; stop before a model call if none did.
2. Refresh generated facts and changed code indexes, then investigate the remaining documentation or relationship drift.
3. Validate the result and open or update a pull request with source commits for a person to review.

The routine has been built and tried in development. It needs narrow permissions, independent checks and an accountable reviewer; it should not merge its own changes or operate production jobs. Failed checks need to remain visible. The read-only guide and the maintenance agent have different jobs and permissions.

<figure class="blog-figure ec-illustration">
  <img src="{{ '/assets/images/posts/2026/engineering-control-page/maintaining-the-map.png' | relative_url }}" alt="Ninja engineers review a proposed missing node against a source-code reference while colleagues consult the system map." loading="lazy" />
  <figcaption class="blog-figure__caption">The system changes. Keeping the shared picture current is part of the work.</figcaption>
</figure>

## Start with one path

Pick one customer-visible result. Map its producers, consumers, feedback loops and owners; connect one monitoring source and its DAGs. Ask someone unfamiliar with the path to find an owner, trace a hand-off and identify where time is spent. If they need your narration, improve the model before adding boxes.

This has a cost: someone must own the model, maintain integrations and review changes. If one team already understands its system and its existing dashboards answer the questions, another map may not be worth it. But when every investigation begins by finding the keeper of the system, the cost of **not** sharing that picture is already being paid.
