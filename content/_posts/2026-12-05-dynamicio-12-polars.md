---
title: "DynamicIO 12: fast feedback for data pipelines in the age of coding agents"
title_html: "<span class='blog-title-accent blog-title-accent--dynamicio'>DynamicIO 12</span>: fast feedback for data pipelines in the age of coding agents"
author: Christos Hadjinikolis
layout: post
linkedin_post_url: "https://lnkd.in/p/eVwhQ_mE"
linkedin_embed_url: "https://www.linkedin.com/embed/feed/update/urn:li:activity:7535283124071682048?collapsed=1"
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

A coding agent can optimise a data pipeline in minutes. Finding out whether it still produces the right data can take hours.

That gap is why I built <span class="blog-highlight blog-highlight--dynamicio">DynamicIO</span>: make I/O a boundary, so the same pipeline tasks can run locally against a <span class="blog-highlight blog-highlight--graph">characteristic sample</span> and give an engineer—or an agent—useful feedback. In [my 2022 post]({{ '/2022/05/31/dynamicio-at-ODSC.html' | relative_url }}), I described it as a pandas wrapper. Version 12 adds <span class="blog-highlight blog-highlight--python">Polars</span> alongside pandas. The reason to care is the feedback loop this makes possible. Explore the [DynamicIO documentation](https://dynamicio.readthedocs.io/en/latest/) for the full picture.

<figure class="blog-figure blog-figure--wide blog-figure--dynamicio">
  <img src="{{ 'assets/images/posts/2026/dynamicio-12-polars/dynamicio-banner.png' | relative_url }}" alt="DynamicIO banner showing a pandas panda and a Polars polar bear working together over tabular data with a Pandera checklist." loading="lazy" />
  <figcaption class="blog-figure__caption">DynamicIO 12 brings pandas and Polars to the same I/O boundary, with schema contracts built around Pandera.</figcaption>
</figure>

## What changed in practice

A colleague and I worked on a production pipeline whose build and publication took over two hours. After several changes it ran in tens of minutes; after further work including Polars and DynamicIO 12, some runs finished in roughly 15 minutes. These observations are not guarantees for every workload.

The speedup had several causes: different large-table merges, skipping rebuilds of unchanged records and moving to Polars. We compared messages from full and incremental rebuilds: a faster output matters only if it is right.

Polars in development used less median memory for some expensive stages and more for another, compared with pandas in production. This was not a controlled benchmark.

<span class="blog-highlight blog-highlight--dynamicio">DynamicIO</span> gave us a different kind of improvement: its I/O boundary and local <span class="blog-highlight blog-highlight--verification">end-to-end tests</span> let us iterate against characteristic data and check outputs throughout the migration. The tests gave us evidence for the cases covered; message comparisons and monitoring consumers still mattered after deployment.

> Faster code matters. A feedback loop that lets you change it with confidence makes improvement repeatable.

<figure class="blog-figure blog-figure--wide blog-figure--dynamicio">
  <img src="{{ 'assets/images/posts/2026/dynamicio-12-polars/feedback-gap.png' | relative_url }}" alt="A ninja engineer, panda and polar bear inspect a code change while a cloud pipeline waits beneath a large clock." loading="lazy" />
  <figcaption class="blog-figure__caption">A change can take seconds. Finding out whether the pipeline still works can take much longer.</figcaption>
</figure>

## One dataset, three environments

Say you have a DAG that processes orders. One of its tasks needs to read the `ORDERS` dataset, but testing it locally is difficult if that task connects directly to a cloud resource. A <span class="blog-highlight blog-highlight--dynamicio">DynamicIO</span> **YAML resource definition** tells us where the dataset lives and how to access it in each environment:<sup>&#42;</sup>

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

`env_identifier` selects the environment: `LOCAL` reads a sample file, `DEV` reads <span class="blog-highlight blog-highlight--python">Postgres</span>, and `PROD` reads from <span class="blog-highlight blog-highlight--aws">S3</span>. The application or test sets that identifier; DynamicIO does not discover it automatically. Settings supply the `[[ ... ]]` values, including credentials from your secret-management configuration. Outputs can have their own definitions too.

List `LOCAL` first in each resource definition. `ExpectedOutputs()` uses the first environment for each `IOConfig`, even if the process was configured differently. You can select another test environment explicitly; previous settings are restored afterwards.

The order-processing task reads the `ORDERS` dataset through its I/O class; the resource definition supplies the details of where to find it and how to connect. Each resource must still represent the same logical data and honour its contract. See [resource definitions](https://dynamicio.readthedocs.io/en/latest/guides/resource-definitions/).

<figure class="blog-figure blog-figure--wide blog-figure--dynamicio">
  <img src="{{ 'assets/images/posts/2026/dynamicio-12-polars/io-boundary.png' | relative_url }}" alt="A ninja engineer uses a local dataset while a panda operates an I/O switch between the pipeline and cloud data resources." loading="lazy" />
  <figcaption class="blog-figure__caption">One I/O boundary connects the same pipeline to local samples or cloud resources, according to the selected environment.</figcaption>
</figure>

## A contract, then a meaningful test

A <span class="blog-highlight blog-highlight--harness">Pandera</span>-based model can say that an order ID is non-null and unique, or that an amount must be non-negative. These are useful pieces of a **data agreement** between producer and consumer. <span class="blog-highlight blog-highlight--dynamicio">DynamicIO</span> applies schema casting and, when explicitly enabled, validations at the I/O boundary; validation and metric logging are off by default. A schema alone does not guarantee freshness, completeness or business correctness.

<link rel="stylesheet" href="{{ '/assets/css/dynamicio-contract-demo.css' | relative_url }}" />
<script src="{{ '/assets/js/dynamicio-contract-demo.js' | relative_url }}" defer></script>

<div class="orders-contract" data-orders-contract>
  <h3>Try the orders contract</h3>
  <p class="oc-intro">Select a case to see which values break the schema. This is an illustrative example, not a live Pandera execution.</p>
  <div class="oc-grid">
    <div class="oc-panel">
      <div class="oc-panel-title">Fictional orders</div>
      <div class="oc-table-wrap">
        <table aria-label="Fictional order data">
          <thead><tr><th scope="col">order_id <span class="oc-type">integer · unique · required</span></th><th scope="col">amount <span class="oc-type">float · ≥ 0 · required</span></th></tr></thead>
          <tbody>
            <tr><td data-cell="1-id">101</td><td data-cell="1-amount">42.50</td></tr>
            <tr><td data-cell="2-id">102</td><td data-cell="2-amount">19.00</td></tr>
            <tr><td data-cell="3-id">103</td><td data-cell="3-amount">0.00</td></tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="oc-panel">
      <div class="oc-panel-title">Pandera-based DynamicIO model</div>
      <pre class="oc-schema"><code><span class="oc-schema-line"><span class="oc-key">from</span> pandera.typing <span class="oc-key">import</span> Series</span><span class="oc-schema-line"><span class="oc-key">from</span> dynamicio.schema <span class="oc-key">import</span> DataModel, Field</span><span class="oc-schema-line"> </span><span class="oc-schema-line"><span class="oc-key">class</span> Orders(DataModel, dataset=<span class="oc-attr">"orders"</span>):</span><span class="oc-schema-line" data-schema-line="id">    order_id: Series[<span class="oc-key">int</span>] = Field(</span><span class="oc-schema-line" data-schema-line="id">        nullable=<span class="oc-attr">False</span>, unique=<span class="oc-attr">True</span>)</span><span class="oc-schema-line" data-schema-line="amount">    amount: Series[<span class="oc-key">float</span>] = Field(</span><span class="oc-schema-line" data-schema-line="amount">        nullable=<span class="oc-attr">False</span>, ge=<span class="oc-attr">0</span>)</span></code></pre>
    </div>
  </div>
  <div class="oc-controls" role="group" aria-label="Choose an orders data example" hidden>
    <button type="button" data-scenario="valid" aria-pressed="true">Valid data</button>
    <button type="button" data-scenario="duplicate" aria-pressed="false">Duplicate ID</button>
    <button type="button" data-scenario="missing" aria-pressed="false">Missing ID</button>
    <button type="button" data-scenario="missingAmount" aria-pressed="false">Missing amount</button>
    <button type="button" data-scenario="negative" aria-pressed="false">Negative amount</button>
  </div>
  <p class="oc-result" role="status" aria-live="polite" data-state="valid">Valid: IDs are present and unique; amounts are present and non-negative.</p>
  <p class="oc-note">The real I/O class must enable schema validation. DynamicIO casts to the schema before validation, so an invalid type or missing integer may fail during casting.</p>
</div>

A <span class="blog-highlight blog-highlight--graph">characteristic sample</span> should cover boundary values, allowed nulls and different join outcomes. An agent can propose cases; a person must review the expected outputs.

Run the tasks in order and compare their outputs. <span class="blog-highlight blog-highlight--dynamicio">DynamicIO</span>'s `ExpectedOutputs` collects mismatches and retains failed files. Configure comparison rules to match the contract; don’t automatically bless a failed output as the new expected result.

<script src="{{ '/assets/js/dynamicio-output-demo.js' | relative_url }}" defer></script>
<div class="orders-output" data-output-demo>
  <div class="oo-top">
    <div class="oo-title">What the developer sees</div>
    <div class="oo-controls" role="group" aria-label="Choose a test result" hidden>
      <button type="button" data-output="pass" aria-pressed="true">Passing run</button>
      <button type="button" data-output="fail" aria-pressed="false">Output mismatch</button>
    </div>
  </div>
  <div class="oo-terminal">
    <div class="oo-terminal-head">ExpectedOutputs · fictional orders example</div>
    <pre data-output-panel="pass"><code>dynamicio expected outputs: <span class="oo-good">2 matched, 0 failed</span>
  <span class="oo-good">✓</span> STAGED_ORDERS  3 rows x 2 columns, as staged_orders_expected.parquet
  <span class="oo-good">✓</span> FINAL_ORDERS   3 rows x 2 columns, as final_orders_expected.parquet</code></pre>
    <pre data-output-panel="fail" hidden><code>dynamicio expected outputs: <span class="oo-bad">1 matched, 1 failed</span>
  <span class="oo-good">✓</span> STAGED_ORDERS  3 rows x 2 columns, as staged_orders_expected.parquet
  <span class="oo-bad">✗</span> FINAL_ORDERS  DataFrame.iloc[:, 1] (column name="amount") are different

<span class="oo-bad">OutputMismatchError:</span> The following AssertionErrors occurred (1):

[FINAL_ORDERS]
DataFrame.iloc[:, 1] (column name="amount") are different

DataFrame.iloc[:, 1] (column name="amount") values are different (33.33333 %)
[index]: [0, 1, 2]
[left]:  [42.5, 18.0, 0.0]
[right]: [42.5, 19.0, 0.0]
At positional index 1, first diff: 18.0 != 19.0

Matched (1): STAGED_ORDERS</code></pre>
  </div>
  <p class="oo-note" role="status" aria-live="polite" data-output-status>Passing run: two outputs matched.</p>
  <p class="oo-note">Fictional data, based on an actual pandas-engine harness run. Here <code>left</code> is the generated output and <code>right</code> is the expected file. Exact details depend on the engine and comparison rules.</p>
</div>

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

A local <span class="blog-highlight blog-highlight--verification">end-to-end test</span> complements unit, integration and cloud checks. In my work, a three-hour cloud path had a characteristic local test under five minutes: useful correctness feedback, not a production-scale benchmark.

<figure class="blog-figure blog-figure--wide blog-figure--dynamicio">
  <img src="{{ 'assets/images/posts/2026/dynamicio-12-polars/local-feedback-loop.png' | relative_url }}" alt="A ninja engineer, panda and polar bear run sample data through pipeline tasks and compare the resulting table with an expected output." loading="lazy" />
  <figcaption class="blog-figure__caption">Edit, run and compare locally; use the feedback to investigate changes before the larger cloud run.</figcaption>
</figure>

## What Polars adds—and what migration costs

Pandas remains the default; Polars is optional. One process chooses one engine, and its frames and models must match. <span class="blog-highlight blog-highlight--dynamicio">DynamicIO</span> provides a migration tool for models, but it does not rewrite your transformations or guarantee that every option has an equivalent.

Polars adds lazy `scan()` and `sink()`. A supported CSV or Parquet scan can place selections and filters in the plan before collection. **A scan does not run DynamicIO validations or metrics**, and a cast can fail on collection; decide where checks belong. The write-side sink runs the configured validations and metrics.

Start with one pipeline: compare types, nulls, ordering and index-dependent behaviour against reviewed outputs, then benchmark representative volumes. Upgrading even a pandas-only project to version 12 requires Python 3.11 or later and attention to changed write casting order and some missing-column errors. The [Polars engine guide](https://dynamicio.readthedocs.io/en/latest/guides/polars-engine/) covers the migration and resource limitations.

<span class="blog-highlight blog-highlight--dynamicio">DynamicIO</span> also supports <span class="blog-highlight blog-highlight--aws">S3</span> and <span class="blog-highlight blog-highlight--python">Postgres</span>, as well as <span class="blog-highlight blog-highlight--aws">Athena</span> and <span class="blog-highlight blog-highlight--kafka">Kafka</span>. Read and write capabilities differ by engine; consult [sources and formats](https://dynamicio.readthedocs.io/en/latest/guides/sources-and-formats/) for the details. The [quickstart](https://dynamicio.readthedocs.io/en/latest/getting-started/quickstart/) and [pipeline examples](https://dynamicio.readthedocs.io/en/latest/examples/pipelines/) are a place to begin.

Give the engineer and the agent a fast loop, keep the data agreement visible, and measure the improvement that matters. Then a faster edit has a chance to become a faster, dependable pipeline.
