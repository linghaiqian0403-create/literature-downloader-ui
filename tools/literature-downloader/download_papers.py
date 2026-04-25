"""CLI entrypoint for the literature downloader pipeline.

The canonical implementation runs a `search -> probe -> fetch -> package`
workflow and writes topic results into the workspace using the validated
output classes `fulltext_pdf`, `fulltext_markdown`, `abstract_only`, and
`unreadable`.
"""

import argparse
from pathlib import Path

from downloader.pipeline import resolve_output_root, run_pipeline


def parse_limit(value: str) -> int:
    limit = int(value)
    if limit < 0:
        raise argparse.ArgumentTypeError("limit must be >= 0")
    return limit


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Run the literature downloader pipeline")
    parser.add_argument("topic", help="Topic to search for")
    parser.add_argument("-n", "--limit", type=parse_limit, default=10, help="Maximum candidates to process")
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=resolve_output_root(Path(__file__)),
        help="Directory where topic results are written",
    )
    return parser


def main() -> int:
    args = build_parser().parse_args()
    result = run_pipeline(args.topic, args.limit, args.output_dir)

    print(f"topic: {result.topic}")
    print(f"output_dir: {result.topic_dir}")
    print(f"strict: {result.summary['strict']}")
    print(f"broad: {result.summary['broad']}")
    print(f"fulltext_pdf: {result.summary['fulltext_pdf']}")
    print(f"fulltext_markdown: {result.summary['fulltext_markdown']}")
    print(f"abstract_only: {result.summary['abstract_only']}")
    print(f"unreadable: {result.summary['unreadable']}")
    print(f"success_total: {result.summary['success_total']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
