#!/usr/bin/env python3
"""Validate portfolio images and local destinations in the built homepage."""

from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


class PortfolioAudit(HTMLParser):
    """Check the portfolio section without requiring network access."""

    def __init__(self, site_dir: Path) -> None:
        super().__init__()
        self.site_dir = site_dir.resolve()
        self.in_portfolio = False
        self.images = 0
        self.failures: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        if tag == "section" and values.get("id") == "portfolio":
            self.in_portfolio = True
        if not self.in_portfolio:
            return
        if tag == "img":
            self.images += 1
            if not (values.get("alt") or "").strip():
                self.failures.append("Portfolio image needs descriptive alt text")
            if not values.get("src"):
                self.failures.append("Portfolio image has no source")
            if values.get("loading") != "lazy":
                self.failures.append("Portfolio images should load lazily")
            self.check_local(values.get("src"))
        if tag == "a":
            self.check_local(values.get("href"))

    def handle_endtag(self, tag: str) -> None:
        if tag == "section":
            self.in_portfolio = False

    def check_local(self, value: str | None) -> None:
        if not value:
            return
        url = urlsplit(value)
        if url.scheme or url.netloc or not url.path:
            return
        candidate = (self.site_dir / unquote(url.path).lstrip("/")).resolve()
        if not candidate.is_relative_to(self.site_dir):
            self.failures.append(f"Local URL escapes build directory: {value}")
        elif not (candidate.is_file() or (candidate / "index.html").is_file()):
            self.failures.append(f"Missing portfolio destination: {value}")


def main() -> int:
    site_dir = Path(__file__).resolve().parents[1] / "_site"
    parser = PortfolioAudit(site_dir)
    parser.feed((site_dir / "index.html").read_text(encoding="utf-8"))
    if not parser.images:
        parser.failures.append("No portfolio images found in built homepage")
    if parser.failures:
        print("Portfolio audit failed:\n" + "\n".join(parser.failures))
        return 1
    print(f"Portfolio audit passed ({parser.images} images and local destinations).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
