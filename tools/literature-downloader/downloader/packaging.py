import json
from pathlib import Path


def _match_tier_value(record) -> str | None:
    match_tier = getattr(record.candidate, "match_tier", None)
    if hasattr(match_tier, "value"):
        match_tier = match_tier.value
    if match_tier in {"strict", "broad"}:
        return match_tier
    return None


def _tier_directory(record) -> str:
    if _match_tier_value(record) == "strict":
        return "strict_matches"
    return "broad_matches"


def _build_report(topic_slug: str, records: list) -> str:
    strict = sum(1 for record in records if _match_tier_value(record) == "strict")
    broad = sum(1 for record in records if _match_tier_value(record) == "broad")
    access_counts = {
        "fulltext_pdf": 0,
        "fulltext_markdown": 0,
        "abstract_only": 0,
        "unreadable": 0,
    }
    for record in records:
        access_type = getattr(record.access_type, "value", record.access_type)
        if access_type in access_counts:
            access_counts[access_type] += 1
    return (
        f"# Search Report\n\n"
        f"- Topic: {topic_slug}\n"
        f"- Candidates: {len(records)}\n"
        f"- strict: {strict}\n"
        f"- broad: {broad}\n"
        f"- fulltext_pdf: {access_counts['fulltext_pdf']}\n"
        f"- fulltext_markdown: {access_counts['fulltext_markdown']}\n"
        f"- abstract_only: {access_counts['abstract_only']}\n"
        f"- unreadable: {access_counts['unreadable']}\n"
    )


def _candidate_manifest_row(record) -> dict[str, object]:
    candidate = record.candidate
    if hasattr(candidate, "to_dict"):
        payload = candidate.to_dict()
    elif isinstance(candidate, dict):
        payload = candidate
    else:
        payload = {}
    manifest_row = dict(payload)
    normalized_tier = _match_tier_value(record)
    if normalized_tier is not None:
        manifest_row["match_tier"] = normalized_tier
    return manifest_row


def package_results(base_dir: Path, topic_slug: str, records: list, queries: list[str]) -> Path:
    topic_dir = base_dir / topic_slug
    topic_dir.mkdir(parents=True, exist_ok=True)
    for layer_name in ["strict_matches", "broad_matches"]:
        for directory_name in ["fulltext_pdf", "fulltext_markdown", "abstract_only", "unreadable", "logs"]:
            (topic_dir / layer_name / directory_name).mkdir(parents=True, exist_ok=True)
    manifest = []
    for record in records:
        manifest_row = record.to_dict()
        manifest_row.pop("candidate")
        manifest_row.update(_candidate_manifest_row(record))
        manifest.append(manifest_row)
    (topic_dir / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False))
    (topic_dir / "queries.json").write_text(json.dumps(queries, indent=2, ensure_ascii=False))
    (topic_dir / "search_report.md").write_text(_build_report(topic_slug, records))
    return topic_dir
