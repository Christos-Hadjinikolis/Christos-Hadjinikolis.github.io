---
title: "DynamicIO 12: fast feedback for data pipelines in the age of coding agents"
title_html: "<span class='blog-title-accent blog-title-accent--dynamicio'>DynamicIO 12</span>: fast feedback for data pipelines in the age of coding agents"
author: Christos Hadjinikolis
layout: post
hide: true
date: 2026-12-05
permalink: /review-room/dynamicio-12/
robots: noindex, nofollow, noarchive
canonical: false
og_image: "/assets/images/posts/2026/dynamicio-12-polars/dynamicio-banner.png"
og_image_alt: "DynamicIO panda and polar bear working together over tabular data."
description: "How DynamicIO helps engineers and coding agents test data pipelines locally against characteristic samples, with Pandera contracts and a new Polars engine."
seo_keywords: ["dynamicio", "coding agents", "data pipeline testing", "Polars", "pandas", "Pandera", "I/O abstraction"]
nav_tags: ["MLOps", "I/O", "Pipelines"]
tldr_why_read: "<span class='blog-highlight blog-highlight--agent'>Coding agents</span> can change a pipeline quickly. A local end-to-end test helps you find out whether the result still makes sense."
tldr_persona: "Data and ML engineers using coding agents to change or optimise Python pipelines."
tldr_learn: "How <span class='blog-highlight blog-highlight--dynamicio'>DynamicIO</span> separates I/O from pipeline logic, supports characteristic local samples, and checks outputs across pandas and Polars workflows."
tldr_takeaways: ["One resource definition can select different backends for each environment", "Schema and data validations make important agreements explicit", "Fast local pipeline tests give agents useful feedback before a cloud run"]
---

*Review copy shared for feedback before publication.*

<!-- WORKING DRAFT: unpublished. Confirm the public v12 release and documentation URLs before publication. -->

You ask a <span class="blog-highlight blog-highlight--agent">coding agent</span> to optimise a data pipeline. Make it faster. Reduce its memory footprint. It changes a few joins, rearranges some transformations, and the unit tests pass.

But does the pipeline still produce the right data?

The answer may depend on several tasks running in the right order, on assumptions about the input, and on what is written at the other end. If the only convincing way to check is to deploy a <span class="blog-highlight blog-highlight--graph">DAG</span> and wait hours for a cloud run, the agent can make changes much faster than you can trust them.

In [my 2022 post]({{ '/2022/05/31/dynamicio-at-ODSC.html' | relative_url }}), I argued that wrapping I/O could make ML pipelines easier to test and maintain. I called <span class="blog-highlight blog-highlight--dynamicio">DynamicIO</span> a pandas I/O wrapper then. Version 12 adds a Polars engine alongside pandas, and the original idea has found new urgency: give the pipeline a dependable boundary around its data, so people and agents can get useful feedback locally.

If you write pipeline code, you can use this boundary to test a real change before deploying it. If you also design the system around that code, the same boundary makes environments, data agreements and migration choices explicit. In practice, those are often the same engineer.

<figure class="blog-figure blog-figure--wide blog-figure--dynamicio">
  <img src="{{ 'assets/images/posts/2026/dynamicio-12-polars/dynamicio-banner.png' | relative_url }}" alt="DynamicIO banner showing a pandas panda and a Polars polar bear working together over tabular data with a Pandera checklist." loading="lazy" />
  <figcaption class="blog-figure__caption">DynamicIO 12 brings pandas and Polars to the same I/O boundary, with schema contracts built around Pandera.</figcaption>
</figure>

> An agent can iterate only as fast as the feedback loop you give it.

<figure class="blog-figure blog-figure--wide blog-figure--dynamicio">
  <img src="{{ 'assets/images/posts/2026/dynamicio-12-polars/feedback-gap.png' | relative_url }}" alt="A ninja engineer, panda and polar bear inspect a code change while a cloud pipeline waits beneath a large clock." loading="lazy" />
  <figcaption class="blog-figure__caption">A change can take seconds. Finding out whether the pipeline still works can take much longer.</figcaption>
</figure>

## What changed in practice

Recently, a colleague and I worked on a production data pipeline whose end-to-end build and publication had taken more than two hours. Over a month of work, we brought it down to tens of minutes. After further work that included moving to <span class="blog-highlight blog-highlight--python">Polars</span> and DynamicIO 12, some recent runs finished in roughly a quarter of an hour. These are observations from particular runs, not a promise that every run or every pipeline will see the same improvement.

It would be a good story to say “we switched dataframe libraries and everything got faster”. It would also be misleading. The work included changing how we merge large tables and avoiding the reconstruction of records whose inputs had not changed. The Polars transition was another part of that work. We also compared messages produced by a full rebuild with those from the path that skips unchanged work, because a faster publication is only useful if consumers receive the right result.

The memory picture was encouraging but uneven. In a comparison of Polars in development with pandas in production, median memory use fell for some expensive stages, while another publishing stage used more. Those environments and workloads are not a controlled like-for-like benchmark; the numbers helped us identify where to look, not prove that Polars will reduce memory for every workload.

Where did <span class="blog-highlight blog-highlight--dynamicio">DynamicIO</span> fit? Its I/O boundary and local end-to-end tests gave us a quicker way to run the real pipeline tasks against characteristic data, compare outputs and iterate during the migration. Version 12 made Polars available behind that boundary. Those tests gave us evidence against regressions in the cases they covered; they did not replace the full-versus-incremental message checks or monitoring downstream consumers after deployment.

> Faster code matters. A feedback loop that lets you change it with confidence is what makes the improvement repeatable.

## Unit tests are necessary. The <span class="blog-highlight blog-highlight--graph">pipeline</span> still needs a test.

A unit test can tell you whether a function behaves correctly for the inputs you give it. That is valuable, and I would want plenty of them around complex transformations. But passing unit tests alone does not establish that the tasks work together, that the intended sequence is exercised, or that the final dataset is right.

A local <span class="blog-highlight blog-highlight--verification">end-to-end test</span> can run the real pipeline tasks in their intended order, feed them representative inputs, and compare their outputs with reviewed expectations. It complements unit tests and integration tests; it does not prove that the cloud scheduler, permissions, infrastructure, or production-scale workloads behave correctly. Those still need their own checks.

The point is to catch meaningful regressions **before** waiting for the expensive run. I have worked with a pipeline whose cloud path took around three hours, while a characteristic local path could be tested in under five minutes. That local run was not a production-scale benchmark; it was a much faster way to check whether a change still produced the expected result. The difference changes how often both engineers and agents can ask that question.

## The hard part: getting the real pipeline to run locally

Imagine the pipeline reads from <span class="blog-highlight blog-highlight--aws">S3</span> and Postgres, queries Athena, and writes a result to S3 or a <span class="blog-highlight blog-highlight--kafka">Kafka</span> topic. A laptop test cannot simply assume those services, credentials and production datasets are available. Mock every I/O call and you may spend more time maintaining mocks than exercising the pipeline. Wire the code directly to the cloud and the fast loop disappears.

This is where the I/O boundary earns its place. With <span class="blog-highlight blog-highlight--dynamicio">DynamicIO</span>, a resource definition describes where a dataset is found in each environment. The pipeline asks an I/O class for the data; the configuration selects the local or cloud resource. The transformation can concentrate on the dataframe and the business rules.

### One dataset, three environments

Let us make that concrete. Suppose `ORDERS` is the dataset a pipeline needs. Its resource definition could look like this:

```yaml
ORDERS:
  LOCAL:
    type: "local"
    local:
      file_path: "[[ TEST_RESOURCES ]]/orders.parquet"
      file_type: "parquet"
  DEV:
    type: "postgres"
    postgres:
      db_host: "[[ DEV_DB_HOST ]]"
      db_port: "[[ DB_PORT ]]"
      db_name: "[[ DB_NAME ]]"
      db_user: "[[ DB_USER ]]"
      db_password: "[[ DB_PASSWORD ]]"
  PROD:
    type: "s3_file"
    s3:
      bucket: "[[ PROD_BUCKET ]]"
      file_path: "orders/orders.parquet"
      file_type: "parquet"
```

This is one **logical dataset** with three different bindings. In `LOCAL`, the data comes from a characteristic Parquet sample. In `DEV`, it comes from a Postgres database. In `PROD`, it comes from a Parquet object in <span class="blog-highlight blog-highlight--aws">S3</span>. The resource type and its configuration tell DynamicIO **what** to read, **how** to access it and **where** it lives. An output can be defined in the same way, with its own destinations.

The application selects the binding when it creates its configuration:

```python
import os

from dynamicio.config import IOConfig
from my_pipeline.config import settings

orders_config = IOConfig(
    "resources/orders.yaml",
    env_identifier=os.environ["PIPELINE_ENV"],
    dynamic_vars=settings,
)
orders_source = orders_config.get(source_key="ORDERS")
```

`env_identifier` selects the matching environment for the requested resource. The `[[ ... ]]` values come from attributes on `settings` (including settings used elsewhere in the YAML); credentials should come from your secret-management configuration, not be committed to the definition. The deployment or test sets `PIPELINE_ENV`: DynamicIO does not automatically discover the environment. It also runs *inside* the tasks your orchestrator calls; it is not itself a scheduler.

The details differ across those resources, and you still need to ensure they represent the same logical data and honour its contract. But the pipeline task does not need three branches just to know whether it is reading a file, a table or an S3 object.

See the [resource definitions guide](https://dynamicio.readthedocs.io/en/latest/guides/resource-definitions/) and the [example pipelines](https://dynamicio.readthedocs.io/en/latest/examples/pipelines/) for the configuration and project structure.

<figure class="blog-figure blog-figure--wide blog-figure--dynamicio">
  <img src="{{ 'assets/images/posts/2026/dynamicio-12-polars/io-boundary.png' | relative_url }}" alt="A ninja engineer uses a local dataset while a panda operates an I/O switch between the pipeline and cloud data resources." loading="lazy" />
  <figcaption class="blog-figure__caption">One I/O boundary connects the same pipeline to local samples or cloud resources, according to the selected environment.</figcaption>
</figure>

## Turn assumptions into <span class="blog-highlight blog-highlight--verification">data contracts</span>

The I/O boundary becomes much more valuable when it also expresses what the consumer expects. In the original post, I talked about schema and data validation as agreements between teams. I still think that is one of the most useful parts of the idea: the producer and consumer can discuss an explicit **data SLA** instead of discovering an undocumented assumption after a downstream task fails.

For example, an `ORDERS` contract might say that every order has a unique, non-null identifier and a non-negative amount. In DynamicIO 12, resource locations live in YAML; the schema is a <span class="blog-highlight blog-highlight--python">Pandera</span>-based model in Python:

```python
from pandera.typing import Series

from dynamicio import UnifiedIO
from dynamicio.schema import DataModel, Field


class Orders(DataModel, dataset="orders", table="orders"):
    order_id: Series[int] = Field(nullable=False, unique=True)
    amount: Series[float] = Field(nullable=False, ge=0)


class OrdersIO(UnifiedIO):
    schema = Orders


orders = OrdersIO(
    source_config=orders_source,
    apply_schema_validations=True,
).read()
```

The model names the Postgres table as well as the dataset; the table name is ignored by file resources. The same declared expectations can therefore be applied when reading the local sample, the development table or the production object. A missing required column, an uncastable type, a duplicate identifier or a negative amount has a place to be caught **at the boundary**, rather than becoming a surprise several transformations later.

Validation is deliberately enabled at the I/O call site, and metric logging is optional too. Neither is on by default. A schema check is only as strong as the agreement it encodes: it does not establish freshness, completeness, delivery times or business correctness unless those expectations are separately designed and checked. Still, naming and enforcing the guarantees you *can* check makes a pipeline more robust—and gives the people responsible for it a better chance of sleeping at night.

## What makes a sample characteristic?

A small file is not automatically a useful test. If every row is clean and ordinary, the pipeline may pass locally and still fail on the cases that matter. A characteristic sample should include the situations that exercise the decisions your pipeline makes: missing values where they are allowed, boundary values, duplicate keys where relevant, different join outcomes, and cases that should produce different results.

<span class="blog-highlight blog-highlight--dynamicio">DynamicIO</span> uses Pandera-based models to describe tabular data: columns, types and checks can live alongside the I/O boundary. Those declarations give a person—or a coding agent reading the repository—a useful starting point for designing sample data. The agent can inspect transformations and tests too, propose cases, and explain which branches or business rules each row exercises.

But a schema cannot tell you everything. It may say that an amount is non-negative; it cannot necessarily tell you what a customer should be charged after three tasks have run. Review the sample and its expected results against the business rules, and include examples that challenge the assumptions in the code. A generated sample is a proposal, not an oracle.

For supported checks and metrics, see [schemas and validation](https://dynamicio.readthedocs.io/en/latest/guides/schemas-and-validation/).

## Give the agent a loop it can actually use

Once the local resources and characteristic inputs exist, the workflow becomes concrete:

1. Run the pipeline tasks in the intended order against the local sample.
2. Compare the generated datasets with reviewed expected outputs.
3. Ask the agent to make a focused change, such as reducing memory use in a transformation.
4. Run the unit tests and the local pipeline test again. Inspect any difference before accepting it.
5. Measure performance separately on a representative workload, then run the cloud and integration checks appropriate to the change.

The [local testing guide](https://dynamicio.readthedocs.io/en/latest/guides/testing-pipelines/) shows the actual pattern. In the demo, the local output definitions point to expected files; the test runs the pipeline tasks in order and asks `ExpectedOutputs` to check them:

```python
import asyncio

from demo.pandas.src import staging_output_config, transform_output_config
from demo.pandas.src.runners import staging, transform
from dynamicio.testharness import ExpectedOutputs


def test_pipeline():
    with ExpectedOutputs() as outputs:
        staging.main()
        asyncio.run(transform.main())
        outputs.check_all(staging_output_config)
        outputs.check_all(transform_output_config)
```

The harness reports mismatches together and retains failed outputs for inspection. Its comparison rules, including floating-point tolerances and whether row order matters, are configurable. Choose them to match the contract: a comparison that ignores a meaningful ordering change is no better than a test that never ran. Review your expected files; updating them automatically after a failure can turn a regression into the new baseline.

This is particularly useful for agent-assisted work. The agent gets a repeatable command and a failure it can inspect; the reviewer gets an output comparison grounded in known examples. A passing sample test is evidence, not proof of production equivalence. It won't expose every distribution shift, cloud failure, concurrency issue or performance bottleneck.

<figure class="blog-figure blog-figure--wide blog-figure--dynamicio">
  <img src="{{ 'assets/images/posts/2026/dynamicio-12-polars/local-feedback-loop.png' | relative_url }}" alt="A ninja engineer, panda and polar bear run sample data through pipeline tasks and compare the resulting table with an expected output." loading="lazy" />
  <figcaption class="blog-figure__caption">Edit, run and compare locally; use the feedback to investigate changes before the larger cloud run.</figcaption>
</figure>

## A new era: <span class="blog-highlight blog-highlight--python">pandas and Polars</span>

The first DynamicIO post described a pandas wrapper. Version 12 keeps pandas as the default and adds an optional <span class="blog-highlight blog-highlight--python">Polars</span> engine. A process chooses one engine; schemas and frames must match it. That is a useful distinction: the I/O boundary helps organise a migration, but it does not turn pandas transformations into Polars transformations for you.

The Polars engine also introduces lazy `scan()` and `sink()` operations. With supported CSV and Parquet scans, filters and selections can be included in a plan before collection. There is a trade-off to understand: `scan()` does **not** run DynamicIO validations or log metrics, and cast failures can surface when the plan is collected. Write-side `sink()` runs validations and metrics. Decide explicitly where your checks belong.

The migration tooling can generate Polars models from pandas models and report work needing attention, such as custom checks, indexes and unsupported resource options. Transformation code and resource definitions still need review. A practical first step is to choose one pipeline, preserve its characteristic inputs and reviewed outputs, then compare both implementations before benchmarking with representative volumes. Check nullable values, types, ordering and any index-dependent behaviour explicitly; a passing small sample cannot tell you whether the memory improvement will hold at scale.

There is a cost to changing engines: models and transformations need work, some options have no equivalent, and a team needs to understand where execution and validation happen. Polars is an option worth evaluating against the workload, not a reason to rewrite a stable pipeline on its own. Even teams staying on pandas should check the version 12 upgrade notes: Python 3.11 or later is required, writes now cast before validation and metrics, and some missing-column errors have changed. The [Polars engine guide](https://dynamicio.readthedocs.io/en/latest/guides/polars-engine/) covers setup, supported resources, migration and limitations.

There is more here than the dataframe engine. DynamicIO supports a range of storage and service interactions—including S3, Postgres, Athena and Kafka—with capabilities varying by engine and operation. Consult the [sources and formats guide](https://dynamicio.readthedocs.io/en/latest/guides/sources-and-formats/) and the Polars guide for the exact read/write support. Improvements to these paths matter because the practical cost of a pipeline often lives at its boundaries as well as in its transformations.

## Start with one pipeline

Pick a pipeline whose changes currently require a long wait for feedback. Identify its inputs and outputs, describe the local resources, and build a small sample that exercises the business decisions you care about. Run the actual tasks in order and review their expected outputs. Then give an agent a bounded optimisation and see whether that loop catches a mistake as readily as it confirms a safe change.

The [quickstart](https://dynamicio.readthedocs.io/en/latest/getting-started/quickstart/) is a place to begin, and the [pipeline examples](https://dynamicio.readthedocs.io/en/latest/examples/pipelines/) show the pattern in both engines.

The point is to make each change easier to evaluate. Give the engineer and the agent a safe, useful loop; keep the data contract visible; and measure the improvement that matters. Then a faster edit has a chance to become a faster, more dependable pipeline.

<!-- DISCUSSION: Review the anonymised case study and its level of detail before publication. Confirm any figures or operational details intended for public release. -->
