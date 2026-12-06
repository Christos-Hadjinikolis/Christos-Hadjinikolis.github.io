# Year-end 2026 career evidence

Updated: 3 December 2026. Curated, externally safe CV source context derived from the user’s 2026 review and a separate December clarification. Raw review and detailed positioning are retained locally in the ignored `raw/` and `positioning/` folders. This note is excluded from the generated website, but its claims are suitable for a public repository.

## Leadership and delivery

- Led the team responsible for business-critical real-time AIS/ML infrastructure processing approximately 90 million AIS signals/day. This is an input/estate measure, not model inference throughput or a service-level guarantee.
- Led team delivery of production Kalman filtering, new destination models and more stable committed destination predictions, with improvements to ship-to-ship transfer and cargo-release prediction behaviour.
- Enabled human-in-the-loop AIS noise-cleaning interventions and strengthened validation, monitoring, replay and prediction guardrails.
- Promoted Flink adoption and accountable ownership of production operations alongside longer-term platform work.
- Advanced synthetic vessel-position generation with a partner team through implementation and UAT. Do not describe this as a completed production rollout.

## Batch efficiency and reusable engineering foundations

Improved a batch data-processing component through sharding, Polars adoption and I/O optimisation, paired with end-to-end tests for fast development feedback. Established reusable foundations for other engineers to apply the same approach. Public copy should describe the processing capability rather than an internal project name. The user reports approximately 25% lower end-to-end batch-pipeline latency. Two subsequently supplied Airflow screenshots support a separate stage-runtime observation: an initial daily mean of 2h13m (five cycles) and a latest run of 22 minutes; the month-wide stage mean is about 38–39 minutes. Public wording can say “over two hours to about 22 minutes” for that stage, without presenting the latest value as the monthly average. The 25% overall figure is user-reported, not derived from the screenshot’s month-wide end-to-end mean. Runtime and development-feedback measurements remain separate. No screenshot files are retained.

## Shared operational understanding

The user created a control page centralising system flows, ownership, operational monitoring, alerts and schedules. Its contribution is to turn knowledge held in individual mental maps into a shared view for Product, analysts and engineers. Use this as evidence of individual initiative, technical communication and platform-level collaboration. No measured adoption, incident-response improvement or time-saving figure was supplied.

The published article “Stop Operating Your Data Platform From Memory” explains the approach. A source-cited cross-repository guide and separate maintenance agent are built and being trialled in development; do not present them as production deployments. Fictional article examples are not evidence of production results.

## Cross-functional alignment and engineering practice

- Organised destination-prediction workshops that made accuracy, stability, explainability and vessel-versus-cargo destination semantics explicit and established shared direction.
- Evolved LLM-assisted development reviews around risk, required behaviour, focused reviewer guidance, validation and rollout. Actual productivity gains have not been quantified.
- Retain historical people, hiring and local-test feedback evidence with its original dates and scope; do not treat older throughput or MTTR figures as current measurements.

## Current positioning

Engineering Manager / ML Systems Lead remains the current role. Platform leadership is demonstrated through technical direction, production accountability, shared operational understanding and cross-team alignment. Director-level responsibility is a future career direction and must not be presented as an appointment already held.

## December 2026: DynamicIO and pipeline iteration

DynamicIO 12 adds Polars support, Pandera contracts and configurable I/O for characteristic local end-to-end tests. The user and a colleague report a separate production build-and-publish pipeline improving from more than two hours to roughly 15 minutes in recent runs, through multiple changes including large-table processing, skipping unchanged work and Polars. DynamicIO supported rapid local feedback and output comparison; do not attribute the full performance gain to it or to Polars alone. This is separate from the 25% batch-latency figure and the historical development-feedback measurement. The published DynamicIO 12 article presents the public account.
