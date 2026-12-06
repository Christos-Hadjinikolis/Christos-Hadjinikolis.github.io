---
description: "Explore Christos Hadjinikolis’s CV: engineering leadership, production ML, real-time data systems, platform reliability and research."
seo_keywords: ["engineering manager", "ML engineering", "streaming data", "platform leadership", "CV"]
title: My CV
subtitle: Engineering leadership · production ML · real-time data
intro_theme: cv
intro_kicker: "Engineering leadership"
intro_summary: "Engineering Manager for production ML and real-time data platforms: people development, reliable predictions and shared operational understanding."
intro_card_title: "At a glance"
intro_points:
  - "~90 million AIS signals processed daily"
  - "Engineering leadership across ML and data systems"
  - "People, platform direction and operational reliability"
layout: "page"
icon: fa-id-card
icon_image: assets/images/site/icons/cv.svg
order: 2
permalink: /my-cv.html
---
<div class="page-shell cv-page">
  <section class="page-hero">
    <div class="page-panel page-panel--tinted">
      <div class="page-kicker">Profile</div>
      <h3>Engineering Manager for production ML and data platforms</h3>
      <p class="page-summary">
        I lead the team responsible for Vortexa’s business-critical real-time AIS and ML infrastructure, processing approximately 90 million AIS signals/day. My work combines people development, technical direction, delivery and operational reliability. At Vortexa I have grown from senior engineering into engineering management, leading a cross-functional team across data science, data engineering, Product and domain analysis.
      </p>
      <ul class="page-pills">
        <li class="page-pill">👥 Team leadership</li>
        <li class="page-pill">🧠 Applied ML systems</li>
        <li class="page-pill">🌱 People development</li>
        <li class="page-pill">🧭 Technical direction</li>
        <li class="page-pill">🛡️ Client-facing reliability</li>
        <li class="page-pill">🏛️ AI standards</li>
      </ul>
      <div class="page-actions">
        <a href="{{ '/catch-up/' | relative_url }}" class="button">Get in touch</a>
        <a href="{{ '/assets/pdfs/cv.pdf' | relative_url }}" class="button scrolly">Download CV (PDF)</a>
        <a href="{{ '/experience.html' | relative_url }}" class="button scrolly">Experience timeline</a>
      </div>
    </div>

    <div class="page-panel cv-portrait-panel">
      <figure class="page-panel-image page-panel-image--wide">
        <img src="{{ 'assets/images/pages/cv/big-data-london-2018-cv.jpeg' | relative_url }}" alt="Christos Hadjinikolis presenting at Big Data London in 2018" loading="lazy" />
      </figure>
    </div>
  </section>

  <section class="page-panel cv-working-principles" aria-labelledby="cv-how-i-work">
      <h3 id="cv-how-i-work">How I work</h3>
      <ul class="page-rule-list">
        <li>
          <strong>Build and manage technical teams</strong>
          Coach colleagues, run performance and career reviews, and agree delivery priorities across engineering, Data Science, Product and domain analysis.
        </li>
        <li>
          <strong>Move ML work from research towards production</strong>
          Led delivery of destination and arrival-time models, with versioning, deployment, evaluation and monitoring so the team can improve production predictions.
        </li>
        <li>
          <strong>Agree priorities across disciplines</strong>
          Bring engineers, Product and domain experts together to resolve competing definitions of model quality and turn them into measurable objectives and prioritised work.
        </li>
        <li>
          <strong>Help teams deliver with confidence</strong>
          Make changes easier to test and review, share architecture decisions, and define risk, required behaviour, validation and rollout considerations for LLM-assisted engineering.
        </li>
        <li>
          <strong>Make operational knowledge shared</strong>
          Created a <a href="/2026/11/29/stop-operating-your-data-platform-from-memory.html">control page</a> bringing system flows, interfaces and operational signals together for Product, analysts and engineers; trialling agents for evidence-backed questions and reviewed maintenance.
        </li>
      </ul>
  </section>

  <section class="page-grid cv-content-grid" aria-label="Career details">
    <div class="page-panel">
      <h3>Selected impact</h3>
      <ul class="page-list">
        <li><strong>People:</strong> six direct reports and leadership of a ten-person cross-functional team; retained the full team and supported each member’s promotion or progression (July 2026 snapshot).</li>
        <li><strong>Hiring and growth:</strong> hiring manager for six roles over time; shaped hiring, system-design interviews, onboarding and mentoring as Data Production grew from four to more than thirty people.</li>
        <li><strong>Delivery:</strong> cut a three-hour pipeline development feedback loop to under five minutes through local end-to-end tests, reusable I/O boundaries and explicit data contracts, supporting engineers and coding agents.</li>
        <li><strong>Estate:</strong> lead the team responsible for real-time AIS and ML infrastructure processing approximately 90 million AIS signals/day; the figure describes incoming signals, not model-inference volume.</li>
        <li><strong>ML delivery:</strong> led 0-to-1 research-to-production delivery for destination and arrival-time sequence/transformer models in PyTorch.</li>
        <li><strong>Evaluation:</strong> established batch/online model-evaluation and replay loops, analysed failure modes with domain experts and Product, and converted findings into model, data, and interface improvements.</li>
        <li><strong>Prediction quality:</strong> led team delivery of production Kalman filtering, new destination models and more stable committed destination predictions, with fixes to ship-to-ship transfer and cargo-release prediction behaviour.</li>
        <li><strong>Human oversight:</strong> enabled human-in-the-loop AIS noise-cleaning interventions and strengthened validation, replay, monitoring and prediction guardrails.</li>
        <li><strong>Batch efficiency:</strong> led sharding, Polars adoption and I/O optimisation that reduced one end-to-end batch latency by approximately 25%. With a colleague, improved a separate build-and-publish pipeline from over two hours to roughly 15 minutes in recent runs through processing changes, Polars and output checks.</li>
        <li><strong>Shared operational context:</strong> built a <a href="/2026/11/29/stop-operating-your-data-platform-from-memory.html">control page</a> joining cross-team flows, interfaces, feedback loops and operational signals. A source-cited guide and a separate maintenance agent are being trialled, with human review of proposed updates.</li>
        <li><strong>Cross-team delivery:</strong> advanced synthetic vessel-position generation through implementation and UAT with a partner team; aligned destination-prediction expectations through cross-functional workshops.</li>
        <li><strong>Platform direction:</strong> led the Kafka Streams-to-Flink migration, enabling compute scaling independent of Kafka partitioning and improving operational visibility and maintainability; established shared on-call, runbooks and rollback/fallback practices.</li>
      </ul>
    </div>

    <div class="page-panel">
      <h3>Selected engineering work</h3>
      <ul class="page-list">
        <li><strong>Promet:</strong> personal project exploring local AI assistant runtimes, voice, tool execution, approval boundaries, durable state and trace/replay workflows.</li>
        <li><strong><a href="https://pypi.org/project/skeleton-replay/">skeleton-replay</a>:</strong> public Python tooling that turns script/pytest runs into traces, architecture snapshots, workflow evidence, and replayable reports for review, debugging, onboarding, and LLM-assisted code understanding.</li>
        <li><strong><a href="https://plugins.jetbrains.com/plugin/32807-skeleton-replay">Skeleton Replay plugin</a>:</strong> PyCharm/IntelliJ workflow that brings runtime evidence and source navigation into the IDE.</li>
        <li><strong><a href="https://pypi.org/project/dynamicio/">dynamicio</a>:</strong> public pandas/Polars library for configurable I/O, Pandera data contracts and local end-to-end testing, used across 15+ repositories. <a href="/2026/12/05/dynamicio-12-polars.html">Read the DynamicIO 12 article</a>.</li>
      </ul>
    </div>

    <div class="page-panel">
      <h3>Career snapshot</h3>
      <ul class="page-timeline">
        <li><strong>12/2020–present · Vortexa, London</strong><br>Engineering Manager / ML Systems Lead: people development, technical direction, delivery and operational reliability; progressed from senior ML engineering.</li>
        <li><strong>04/2016–12/2020 · Data Reply, London</strong><br>Senior Consultant and first London spin-off consultant; grew from data scientist into ML engineer while supporting team growth, client delivery, mentoring, and project leadership across Vodafone, CNHi, and UBS.</li>
        <li><strong>2010–2016 · KCL, UCL, GSM, David Game College</strong><br>Teaching and academic roles across computing, AI, software, and data subjects.</li>
      </ul>
    </div>

    <div class="page-panel">
      <h3>Standards & research</h3>
      <ul class="page-list">
        <li><strong>Since 10/2024 · UCL</strong><br>Associate Researcher helping students connect AI standards, the AI Act, auditability, explainability, and practical AI adoption.</li>
        <li><strong>Since 2021 · ISO/CEN-CENELEC JTC 21 WG3</strong><br>Committee Expert Member contributing to AI standards aligned with EU policy and international norms, with emphasis on auditability, model/data versioning, explainability, and safer adoption.</li>
      </ul>
    </div>

    <div class="page-panel">
      <h3>Engineering principles</h3>
      <ul class="page-list">
        <li><strong>Production is the only truth.</strong></li>
        <li><strong>Models need evaluation, replay, monitoring, and graceful failure paths.</strong></li>
        <li><strong>Responsible AI is partly an engineering discipline: evidence, auditability, ownership, and human accountability.</strong></li>
        <li><strong>System quality should come through clear ownership, measurable interfaces, and repeatable practice.</strong></li>
      </ul>
    </div>

    <div class="page-panel">
      <h3>Talks & interviews</h3>
      <ul class="page-list">
        <li><strong>2023</strong> Agile in Action podcast interview on the Vortexa journey and agile data science.</li>
        <li><strong>2022</strong> ODSC talk on <a href="https://pypi.org/project/dynamicio/"><em>dynamicio</em></a>, a published PyPI library for abstracting I/O in ML systems.</li>
        <li><strong>2020</strong> iunera interview blog on the agile approach in data science.</li>
        <li><strong>2020</strong> Big Data Warsaw talk on monitoring communication and trade events as graphs.</li>
        <li><strong>2018</strong> Connected Data London panel and Minds Mastering Machines talk.</li>
      </ul>
    </div>

    <div class="page-panel">
      <h3>Education & credentials</h3>
      <ul class="page-list">
        <li><strong>Ph.D. in Computer Science · King’s College London</strong><br>Persuasion dialogues, opponent modelling, knowledge graphs, Bayesian techniques, and formal semantics.</li>
        <li><strong>Diploma (BEng) in Computer Engineering · University of Thessaly</strong><br>Polytechnic training with a strong focus on mathematics and artificial intelligence.</li>
        <li><strong>Selected historical credentials</strong><br>AWS Machine Learning Specialty (2020), Google Professional Data Engineer (2017), Apache Spark Developer (2016).</li>
      </ul>
    </div>
  </section>
</div>
