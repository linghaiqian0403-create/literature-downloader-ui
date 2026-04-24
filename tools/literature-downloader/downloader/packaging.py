import json
from pathlib import Path


def package_results(base_dir: Path, topic_slug: str, records: list, queries: list[str]) -> Path:
    topic_dir = base_dir / topic_slug
    topic_dir.mkdir(parents=True, exist_ok=True)
    for directory_name in ["fulltext_pdf", "fulltext_markdown", "abstract_only", "unreadable", "logs"]:
        (topic_dir / directory_name).mkdir(exist_ok=True)
    manifest = []
    for record in records:
        manifest.append(
            {
                "title": record.candidate.title,
                "source": record.candidate.source,
                "doi": record.candidate.doi,
                "pmid": record.candidate.pmid,
                "pmcid": record.candidate.pmcid,
                "access_type": record.access_type.value,
                "probe_result": record.probe_result,
                "http_status": record.http_status,
                "content_type": record.content_type,
                "detected_format": record.detected_format,
                "body_char_count": record.body_char_count,
                "section_count": record.section_count,
                "reference_count": record.reference_count,
                "validation_passed": record.validation_passed,
                "validation_reason": record.validation_reason,
            }
        )
    (topic_dir / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False))
    (topic_dir / "queries.json").write_text(json.dumps(queries, indent=2, ensure_ascii=False))
    (topic_dir / "search_report.md").write_text(
        f"# Search Report\n\n- Topic: {topic_slug}\n- Candidates: {len(records)}\n"
    )
    return topic_dir
