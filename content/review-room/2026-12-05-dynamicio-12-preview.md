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

<!-- WORKING DRAFT: unpublished; review the anonymised case study before publication. -->

A coding agent can optimise a data pipeline in minutes. Finding out whether it still produces the right data can take hours.

That gap is why I built <span class="blog-highlight blog-highlight--dynamicio">DynamicIO</span>: make I/O a boundary, so the same pipeline tasks can run locally against characteristic data and give an engineer—or an agent—useful feedback. In [my 2022 post]({{ '/2022/05/31/dynamicio-at-ODSC.html' | relative_url }}), I described it as a pandas wrapper. Version 12 adds <span class="blog-highlight blog-highlight--python">Polars</span> alongside pandas. The reason to care is the feedback loop this makes possible.

<figure class="blog-figure blog-figure--wide blog-figure--dynamicio">
  <img src="{{ 'assets/images/posts/2026/dynamicio-12-polars/dynamicio-banner.png' | relative_url }}" alt="DynamicIO banner showing a pandas panda and a Polars polar bear working together over tabular data with a Pandera checklist." loading="lazy" />
  <figcaption class="blog-figure__caption">DynamicIO 12 brings pandas and Polars to the same I/O boundary, with schema contracts built around Pandera.</figcaption>
</figure>

## What changed in practice

Recently, a colleague and I worked on a production pipeline whose build and publication had taken more than two hours. After a month of changes, it ran in tens of minutes; after further work including Polars and DynamicIO 12, some runs finished in roughly a quarter of an hour. These are observations from particular runs, not a guarantee for every workload.

The speedup had several causes: we changed how large tables were merged, avoided rebuilding records whose inputs had not changed, and moved to Polars. We compared messages from a full rebuild with those from the path that skipped unchanged work. A faster output matters only if consumers still get the right result.

The memory picture varied too: Polars in development used less median memory for some expensive stages, while another stage used more than pandas in production. Those environments were not a controlled like-for-like benchmark.

**DynamicIO's role was different from the dataframe engine's:** its I/O boundary and local end-to-end tests let us iterate against characteristic data and check outputs throughout the migration. The tests gave us evidence for the cases covered; message comparisons and monitoring consumers still mattered after deployment.

> Faster code matters. A feedback loop that lets you change it with confidence makes improvement repeatable.

<figure class="blog-figure blog-figure--wide blog-figure--dynamicio">
  <img src="{{ 'assets/images/posts/2026/dynamicio-12-polars/feedback-gap.png' | relative_url }}" alt="A ninja engineer, panda and polar bear inspect a code change while a cloud pipeline waits beneath a large clock." loading="lazy" />
  <figcaption class="blog-figure__caption">A change can take seconds. Finding out whether the pipeline still works can take much longer.</figcaption>
</figure>

## One dataset, three environments

Say you have a DAG that processes orders. One of its tasks needs to read the `ORDERS` dataset, but testing it locally is difficult if that task connects directly to a cloud resource. A DynamicIO **YAML resource definition** tells us where the dataset lives and how to access it in each environment:<sup>&#42;</sup>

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

<sup>&#42;</sup> *You would not normally choose Postgres in DEV and S3 in production for the same dataset—perhaps the other way around! This deliberately mixed example illustrates the flexibility DynamicIO offers.*

`env_identifier` selects the environment: `LOCAL` reads a sample file, `DEV` reads Postgres, and `PROD` reads from S3. The application or test sets that identifier; DynamicIO does not discover it automatically. Settings supply the `[[ ... ]]` values, including credentials from your secret-management configuration. Outputs can have their own definitions too.

For local testing, list `LOCAL` first in each resource definition. The `ExpectedOutputs()` test harness defaults each `IOConfig` to the first environment listed for that configuration, so the test runs against local resources even if the process was configured for another environment. You can select a different test environment explicitly; the previous settings are restored afterwards.

The order-processing task reads the `ORDERS` dataset through its I/O class; the resource definition supplies the details of where to find it and how to connect. The resources must still represent the same logical data and respect its contract. See [resource definitions](https://dynamicio.readthedocs.io/en/latest/guides/resource-definitions/) for the full configuration.

<figure class="blog-figure blog-figure--wide blog-figure--dynamicio">
  <img src="{{ 'assets/images/posts/2026/dynamicio-12-polars/io-boundary.png' | relative_url }}" alt="A ninja engineer uses a local dataset while a panda operates an I/O switch between the pipeline and cloud data resources." loading="lazy" />
  <figcaption class="blog-figure__caption">One I/O boundary connects the same pipeline to local samples or cloud resources, according to the selected environment.</figcaption>
</figure>

## A contract, then a meaningful test

A <span class="blog-highlight blog-highlight--python">Pandera</span>-based model can say that an order ID is non-null and unique, or that an amount must be non-negative. These are useful pieces of a **data agreement** between producer and consumer. DynamicIO applies schema casting and, when explicitly enabled, validations at the I/O boundary; validation and metric logging are off by default. A schema alone does not guarantee freshness, completeness or business correctness.

A characteristic sample should exercise the decisions your pipeline makes: boundary values, allowed nulls and different join outcomes. A coding agent can inspect the schema and transformations to propose cases, but a person still needs to review the expected outputs. An automatically generated answer is not an oracle.

Then run the real tasks in the intended order and compare what they write with those reviewed outputs. DynamicIO's `ExpectedOutputs` harness collects mismatches and retains failed outputs for inspection. Configure comparison rules deliberately: ignoring row order is wrong when order is part of the contract. Do not automatically bless a failed output as the new expected result.

<details markdown="1">
<summary><strong>See the Python examples</strong> — environment selection, schema and local pipeline test</summary>

The application selects the resource using `IOConfig`:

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

A model names the dataset and the Postgres table, and enables validations at the call site:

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

In the project's demo, output definitions include expected files. Its test runs the two tasks and checks those outputs:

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

See [schemas and validation](https://dynamicio.readthedocs.io/en/latest/guides/schemas-and-validation/) and [testing pipelines locally](https://dynamicio.readthedocs.io/en/latest/guides/testing-pipelines/) for setup, options and comparison rules.

</details>

A local end-to-end test complements unit and integration tests. It does not prove that cloud permissions, the scheduler, production-scale data or every edge case work correctly. In my work, a cloud path taking around three hours had a characteristic local test under five minutes: valuable for correctness feedback, not a production-scale benchmark.

<figure class="blog-figure blog-figure--wide blog-figure--dynamicio">
  <img src="{{ 'assets/images/posts/2026/dynamicio-12-polars/local-feedback-loop.png' | relative_url }}" alt="A ninja engineer, panda and polar bear run sample data through pipeline tasks and compare the resulting table with an expected output." loading="lazy" />
  <figcaption class="blog-figure__caption">Edit, run and compare locally; use the feedback to investigate changes before the larger cloud run.</figcaption>
</figure>

## What Polars adds—and what migration costs

Pandas remains the default; Polars is optional. One process chooses one engine, and its frames and models must match. DynamicIO provides a migration tool for models, but it does not rewrite your transformations or guarantee that every option has an equivalent.

Polars adds lazy `scan()` and `sink()`. A supported CSV or Parquet scan can place selections and filters in the plan before collection. **A scan does not run DynamicIO validations or metrics**, and a cast can fail on collection; decide where checks belong. The write-side sink runs the configured validations and metrics.

Start with one pipeline. Preserve its sample inputs and reviewed outputs, compare types, nulls, ordering and index-dependent behaviour, then benchmark representative volumes. Upgrading even a pandas-only project to version 12 requires Python 3.11 or later and attention to changed write casting order and some missing-column errors. The [Polars engine guide](https://dynamicio.readthedocs.io/en/latest/guides/polars-engine/) covers the migration and resource limitations.

DynamicIO also supports S3, Postgres, Athena and Kafka, with different read and write capabilities by engine; consult [sources and formats](https://dynamicio.readthedocs.io/en/latest/guides/sources-and-formats/) for the details. The [quickstart](https://dynamicio.readthedocs.io/en/latest/getting-started/quickstart/) and [pipeline examples](https://dynamicio.readthedocs.io/en/latest/examples/pipelines/) are a place to begin.

Give the engineer and the agent a fast loop, keep the data agreement visible, and measure the improvement that matters. Then a faster edit has a chance to become a faster, dependable pipeline.

<!-- DISCUSSION: Review the anonymised case study and its level of detail before publication. -->
