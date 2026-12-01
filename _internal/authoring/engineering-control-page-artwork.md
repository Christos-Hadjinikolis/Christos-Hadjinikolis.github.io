# Stop Operating Your Data Platform From Memory — artwork handoff

The article is `content/_posts/2026-11-29-stop-operating-your-data-platform-from-memory.md`.
The interactive commerce example is synthetic. Do not add company screenshots, internal names,
real domains, business rules, employee names, repository identifiers or production measurements.

## Preview this branch

With the repository's Ruby and Bundler prerequisites on PATH:

```sh
make install
bundle exec jekyll serve --unpublished --host 127.0.0.1 --port 4011
```

Read `http://127.0.0.1:4011/writing/stop-operating-from-memory/`.
The standalone demonstration is `/assets/demos/engineering-control-page/index.html`.
Normal builds omit the unpublished article. The `draft` flag also keeps it out of the RSS feed
when building with `--unpublished` for review.

## Editorial emphasis for this revision

The central payoff is reducing the repeated reconstruction of a distributed system behind a product.
The walkthrough now connects monitoring responses to component badges, Airflow API reads to DAG
schedule and trigger cards, and a read-only guide's tool calls to source-backed business-logic answers.
The example has a “From API to screen” inspector, selectable DAG modes, an Airflow-only failed-run
scenario, and a curated source-code investigation. These are synthetic fixtures, not live integrations.
Keep promotional text grounded in those decisions rather than claiming measured savings or automatic
root-cause analysis. The guide locates and explains code; it does not establish live run status.

## Explanatory visuals already included

Three vector figures complement the ninja scenes: `api-to-map.svg` explains the identity join;
`schedules-and-triggers.svg` contrasts clock, upstream trigger, dataset and pause; `question-to-code.svg`
shows the route from registry to source-backed answer. All are fictional and original to the article.
The animated demo now starts with an incident, keeps health and runtime/schedule labels on the nodes,
uses distinct stream dots and batch tokens, and provides hover/focus context. Motion is illustrative,
can be disabled, and respects reduced-motion preferences. The supplied live page was used only as
a private interaction reference; no production screenshot or topology is included in the site.
Keep all three ninja placeholders: the author is preparing their images separately.

## Reusable character

Use the author's supplied ninja reference when available. Preserve its silhouette, mask, proportions,
palette and expressive eyes. Hand-drawn editorial illustration, restrained humour, confident ink lines,
soft paper texture, simple shapes. Prepare a reusable full-body character on a transparent background.
Avoid inventing a replacement likeness before the author supplies the reference.

## Scene 01 — reconstructing the system again

Place after the opening pain and pull quote, before the tool discussion. Wide editorial scene, 16:9.
The familiar ninja sits at a desk with several individually useful views: repository windows, a service
catalogue, a dense field-level lineage chart, and alert screens. Teammates bring different map fragments.
Incoming events appear at one edge of the room; a customer screen sits at the other. The missing visual
element is the path joining them. Show recurring detective work and cognitive overload, rather than
missing tools, incompetent colleagues or a dramatic outage. Abstract interfaces only, no vendor logos,
real architecture or generated text. Leave space for a caption outside the image.

## Scene 02 — different decisions on one shared map

Place after “This Changes System Design Discussions”. Same characters and illustration language, 16:9.
One coherent wall map connects incoming events, processing stages, a serving boundary and a customer
screen. One teammate opens a component's alert card; another follows a small clock/trigger marker
to its upstream job; a third receives a source-code reference from the assistant ninja. Show the
flow remaining visible behind these details. These are different investigations grounded in the
same map, not separate dashboards or a triptych. Keep it simple enough to read as a scene.
Show collective understanding, with no heroic lone operator, copied topology, labels or logos.

## Scene 03 — the agent maintains the map

Place after “Let An Agent Help Keep The Map Honest”. Return to the shared wall map. A new repository
tile has appeared, leaving a missing connection. A smaller assistant ninja compares the source and
map, then offers a highlighted patch with an abstract source-reference marker. The familiar ninja
reviews it while teammates continue using the map. Emphasise continuity as the organisation grows;
avoid a magical self-repair or autonomous production changes. No vendor logos, real identifiers or
text inside the illustration.

## Replacing placeholders

Save final PNG/WebP files in `assets/images/posts/2026/engineering-control-page/`. Replace each
`ec-art-slot` figure with an existing `blog-figure blog-figure--wide` pattern, descriptive alt text,
`loading="lazy"`, explicit width and height, and its caption. Use Jekyll's `relative_url` filter.

The current OG image is a real PNG of the synthetic demo. The first scene can replace it with a
1200×630 PNG/JPEG crop once approved. Update `og_image` and `og_image_alt` together.

The post is intentionally `published: false`, `draft: true`, `hide: true`, noindex, and has no canonical.
For publication, replace the artwork, choose the publication date, remove those preview flags, choose
the final permalink, and run the build, audit and visual review. No social messages have been sent.

## Optional LinkedIn draft — do not send until the article is published

“Which repo owns this?” is often the beginning of a much longer conversation.

Which job writes the data? Who reads it? Is the customer seeing the latest result? Who remembers why
that transformation exists?

I have been building a control page that brings architecture, ownership, alerts and schedules into
one shared view. The interesting part is the model behind the map: it can support design reviews,
lineage investigations and code-backed answers, while an agent helps keep its description current
through reviewed changes.

I wrote up the pattern, with an interactive fictional example you can explore. It works across
micro-repos and monorepos. The goal is simple: spend less engineering attention reconstructing the
system, and more of it improving the system.

[Insert the verified live article URL after publication.]
