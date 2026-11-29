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

## Reusable character

Use the author's supplied ninja reference when available. Preserve its silhouette, mask, proportions,
palette and expressive eyes. Hand-drawn editorial illustration, restrained humour, confident ink lines,
soft paper texture, simple shapes. Prepare a reusable full-body character on a transparent background.
Avoid inventing a replacement likeness before the author supplies the reference.

## Scene 01 — architecture in the dark

Place at the first placeholder, after the opening thesis. Wide editorial scene, 16:9. The familiar
ninja holds a small torch among floating repository islands and tangled cables fading into darkness.
Three teammates each hold one fragment of a map; nobody has the whole picture. The mood is recognisable
engineering frustration, not disaster. Generic abstract boxes only; no logos, real architecture, generated
text or identifiable company information. Leave space for a typeset caption outside the image.

## Scene 02 — a shared engineering control room

Place after “This Changes System Design Discussions”. Same characters and illustration language, 16:9.
They stand together around one illuminated wall map with two abstract processing lanes and a single
amber alert. The senior ninja points out a connection to a curious new joiner. Show shared understanding,
not a heroic lone operator. Generic blocks, no copied company topology, no embedded labels or logos.

## Scene 03 — the agent maintains the map

Place after “Let An Agent Help Keep The Map Honest”. Same ninja, seated reviewing a patch. A smaller
assistant ninja compares two map scrolls and offers a highlighted correction. Production levers are
visible behind a glass partition, out of the assistant's reach. Warm and slightly self-aware. No
robot takeover imagery, vendor logos, real identifiers or text inside the illustration.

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
