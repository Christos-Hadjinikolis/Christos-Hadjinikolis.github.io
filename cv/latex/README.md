# CV LaTeX Workspace

This directory is the source-of-truth home for the LaTeX code that generates the public CV PDF.

## Intended Structure

Move the contents of your existing `CV-latex` directory into this folder.

Current layout:

- `cv/latex/cv.tex`: primary entrypoint
- `cv/latex/friggeri-cv.cls`: custom class
- `cv/latex/bibliography.bib`: bibliography source
- `cv/latex/images/`: local image assets
- `cv/latex/variants/`: role-specific tailored CV variants, grouped by year/month
- `cv/latex/versions/`: archived PDF versions
- `cv/latex/build/`: optional dedicated build output directory if you choose to use one

The public website should continue to serve the compiled PDF from:

- `assets/pdfs/cv.pdf`

That keeps the website asset separate from the editable source.

## Recommended Workflow

1. Edit the LaTeX source inside `cv/latex/`.
2. Compile locally from `cv.tex`.
3. Copy the final PDF to `assets/pdfs/cv.pdf`.
4. Commit both the source changes and the refreshed website PDF when needed.

## Job-Targeted Variants

When tailoring the CV to a specific role, keep `cv/latex/cv.tex` as the canonical master unless you explicitly want to replace it.

Recommended convention:

- create a variant under `cv/latex/variants/<YYYY>/<MM>/<role-slug>/`
- keep the tailored entrypoint as `cv.tex` inside that folder
- store the role link and description in `_role-context/job-post.md`
- store the fit analysis and tailoring rationale in `_role-context/fit-assessment.md`
- compile from inside the variant directory
- only copy the resulting PDF to `assets/pdfs/cv.pdf` if you want the website CV replaced

This keeps job-specific tailoring separate from the master source and avoids accidental overwrites.

For dated variants, the expected relative LaTeX paths from
`cv/latex/variants/<YYYY>/<MM>/<role-slug>/cv.tex` are:

- `\documentclass[]{../../../../friggeri-cv}`
- `\graphicspath{ {../../../../images/} }`

## Prerequisites

On macOS, install a TeX distribution first.

Recommended:

- `MacTeX` if you want the full distribution
- `BasicTeX` if you want a smaller install and are comfortable adding packages later

You also want `latexmk` available in your shell, since it handles the repeated runs needed by LaTeX, BibTeX/Biber, and references.

## Compile From Terminal

From this directory:

```bash
latexmk -xelatex -interaction=nonstopmode -synctex=1 cv.tex
```

If you want a dedicated build directory instead of emitting files next to `cv.tex`:

```bash
latexmk -xelatex -interaction=nonstopmode -synctex=1 -outdir=build cv.tex
```

Clean build artifacts:

```bash
latexmk -C cv.tex
```

Publish the latest PDF to the site:

```bash
cp cv.pdf ../../assets/pdfs/cv.pdf
```

If you compile to `build/`, use:

```bash
cp build/cv.pdf ../../assets/pdfs/cv.pdf
```

## Working In IntelliJ IDEA

IntelliJ can be made usable for LaTeX, but it is not first-party LaTeX tooling. The right setup is:

1. Install the `TeXiFy-IDEA` plugin from JetBrains Marketplace.
2. Make sure a PDF viewer plugin is enabled in IntelliJ for in-IDE preview.
3. Ensure your TeX distribution binaries are on your shell `PATH`.
4. Open `cv/latex/` as a project or module root.

### Recommended Plugins

- `TeXiFy-IDEA`
- `PDF Viewer` if it is not already enabled in your IntelliJ installation

What `TeXiFy-IDEA` gives you:

- LaTeX syntax support
- inspections and quick fixes
- completion for commands, labels, citations, and environments
- compiler support for `pdfLaTeX`, `XeLaTeX`, `LuaLaTeX`, `latexmk`, `bibtex`, and `biber`
- forward/backward search support with a PDF viewer

### IntelliJ Setup Notes

After installing the plugin:

1. Open `Settings` -> `Plugins` and install `TeXiFy-IDEA`.
2. Restart IntelliJ if prompted.
3. Open `Settings` -> search for `TeXiFy`.
4. Set the preferred compiler to `latexmk` unless you have a reason not to.
5. Point the plugin at `cv.tex` if it does not detect it automatically.

### Recommended Compiler Choice

Use `latexmk` as the default compiler.

Reason:

- it handles multiple passes automatically
- it is the least fragile option for references and bibliographies
- it works well for CV-style documents where you want a repeatable build

### Suggested Run Configuration

If you prefer explicit control, add a shell-based run configuration that executes:

```bash
latexmk -xelatex -interaction=nonstopmode -synctex=1 cv.tex
```

## Troubleshooting

- If IntelliJ cannot compile, check that `latexmk` is available in the environment launched by IntelliJ.
- If fonts or packages are missing, install them in your TeX distribution first.
- If PDF preview does not sync correctly, verify that SyncTeX is enabled via `-synctex=1`.
- If bibliography entries do not appear, confirm whether the template expects `bibtex` or `biber`.
- This CV currently declares `%!TEX TS-program = xelatex`, so XeLaTeX should be treated as the default engine.

## Practical Repo Rule

Edit source here.

Do not treat `assets/pdfs/cv.pdf` as the editable source. It is only the published artifact used by the website.

## Canonical positioning and evidence (October 2026)

The main CV uses `friggeri-cv.cls` and preserves the established two-page design:
charcoal name/header band, first-page sidebar and detailed experience, followed
by the full education, public tooling, affiliations, talks and credentials sections.
The design reference is
`variants/2026/09/permutable-ai-senior-engineering-leadership/cv.tex` and its PDF.
Preserve this structure, typography and career depth when updating the master or
creating variants. Do not replace it with a generic single-column CV or remove
sections for ATS optimisation unless explicitly requested.

The main CV leads with Engineering Manager responsibility for production ML and
data platforms. It makes the
December 2020 Vortexa joining date and February 2022 management progression
explicit. Role variants retain their historical content and templates.

For future updates, prioritise people development, delivery improvements and
technical decisions with supported outcomes. Distinguish direct reports,
cross-functional team size, hiring over time and contribution to wider company
growth. Date historical team snapshots; do not turn platform throughput into
inference throughput or development feedback into production latency.

Keep the published PDF, `content/pages/my-cv.md`, `content/pages/experience.md`
and the homepage intro/about sections consistent with the canonical source.
Private application assessments belong in the ignored `context/positioning/`
folder and must not enter the generated website.

## December 2026 published edition

The year-end edition incorporates the 2026 review and December batch-performance
evidence, keeping the Friggeri design and all career sections. Current source
context starts at `context/baseline/2026-year-end-cv-context.md`; raw review and
image observations remain in the ignored context folders. Supplied screenshots
are not retained.

The public download is `assets/pdfs/cv.pdf`, with a dated copy at
`assets/pdfs/cv-2026-12-03.pdf`. Build from this workspace with
`latexmk -xelatex -interaction=nonstopmode -halt-on-error -outdir=build/year-end-2026 cv.tex`.
Copy the inspected PDF to `cv.pdf` and both public asset paths.
The prior canonical source/PDF and previously served PDF are archived under
`versions/2026-12-03-before-year-end/`, excluded from the generated site.

The 25% result concerns end-to-end batch runtime. The stage observation of over
two hours to about 22 minutes has a separate scope, and neither is the historical
three-hour-to-under-five-minute local development feedback result.
