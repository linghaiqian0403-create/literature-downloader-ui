import json
from pathlib import Path


def package_results(base_dir: Path, topic_slug: str, records: list, queries: list[str]) -> Path:
    topic_dir = base_dir / topic_slug
    topic_dir.mkdir(parents=True, exist_ok=True)
    for directory_name in ["fulltext_pdf", "fulltext_markdown", "abstract_only", "unreadable", "logs"]:
        (topic_dir / directory_name).mkdir(exist_ok=True)
    manifest = []
    for record in records:
        manifest_row = record.to_dict()
        candidate = manifest_row.pop("candidate")
        manifest_row.update(candidate)
        manifest.append(manifest_row)
    (topic_dir / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False))
    (topic_dir / "queries.json").write_text(json.dumps(queries, indent=2, ensure_ascii=False))
    (topic_dir / "search_report.md").write_text(
        f"# Search Report\n\n- Topic: {topic_slug}\n- Candidates: {len(records)}\n"
    )
    return topic_dir
