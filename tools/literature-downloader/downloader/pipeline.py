from collections import Counter
from dataclasses import dataclass
import re
from pathlib import Path
from typing import Callable

from downloader.fetchers import fetch_pmc_markdown_payload, save_fetched_artifact
from downloader.models import AccessType, CandidateRecord, ProbeRecord
from downloader.packaging import package_results
from downloader.probing import probe_pmc_candidate
from downloader.querying import QueryPlan, build_query_plan
from downloader.scoring import score_candidates
from downloader.search_sources import deduplicate_candidates, search_pmc_candidates


SearchCandidates = Callable[[QueryPlan, int], list[CandidateRecord]]
ProbeCandidate = Callable[[CandidateRecord], ProbeRecord]
FetchPayload = Callable[[ProbeRecord], str | bytes | None]


def summarize_records(records: list[ProbeRecord]) -> dict[str, int]:
    counts = Counter(record.access_type.value for record in records)
    tier_counts = Counter(
        getattr(record.candidate.match_tier, "value", record.candidate.match_tier)
        for record in records
    )
    return {
        "strict": tier_counts.get("strict", 0),
        "broad": tier_counts.get("broad", 0),
        "fulltext_pdf": counts.get("fulltext_pdf", 0),
        "fulltext_markdown": counts.get("fulltext_markdown", 0),
        "abstract_only": counts.get("abstract_only", 0),
        "unreadable": counts.get("unreadable", 0),
        "success_total": counts.get("fulltext_pdf", 0) + counts.get("fulltext_markdown", 0),
    }


def _slugify_topic(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "_", value.lower()).strip("_")
    return slug or "literature_results"


def resolve_output_root(script_path: Path) -> Path:
    resolved = script_path.resolve()
    for parent in resolved.parents:
        if parent.name == ".worktrees":
            return parent.parent
    return resolved.parents[2]


def _output_root(base_dir: Path) -> Path:
    return base_dir / "literature_downloads"


def default_search_candidates(query_plan: QueryPlan, limit: int) -> list[CandidateRecord]:
    return search_pmc_candidates(query_plan, limit)


def default_probe_candidate(candidate: CandidateRecord) -> ProbeRecord:
    return probe_pmc_candidate(candidate)


def default_fetch_payload(record: ProbeRecord) -> str | bytes | None:
    return fetch_pmc_markdown_payload(record)


@dataclass(slots=True)
class PipelineResult:
    topic: str
    topic_slug: str
    topic_dir: Path
    query_plan: QueryPlan
    records: list[ProbeRecord]
    summary: dict[str, int]


def _all_queries(query_plan: QueryPlan) -> list[str]:
    ordered_queries: list[str] = []
    for query in [query_plan.raw_query, *query_plan.topic_variants, *query_plan.intent_variants, *query_plan.pmc_queries, *query_plan.arxiv_queries]:
        if query and query not in ordered_queries:
            ordered_queries.append(query)
    return ordered_queries


def _supports_fetch(record: ProbeRecord) -> bool:
    return record.access_type in {AccessType.FULLTEXT_MARKDOWN, AccessType.FULLTEXT_PDF}


def _has_relevance_evidence(candidate: CandidateRecord) -> bool:
    return candidate.relevance_score > 0


def _artifact_layer_dir(topic_dir: Path, record: ProbeRecord) -> Path:
    match_tier = getattr(record.candidate, "match_tier", None)
    if hasattr(match_tier, "value"):
        match_tier = match_tier.value
    layer_name = "strict_matches" if match_tier == "strict" else "broad_matches"
    return topic_dir / layer_name


def run_pipeline(
    topic: str,
    limit: int,
    base_dir: Path,
    *,
    search_candidates: SearchCandidates | None = None,
    probe_candidate: ProbeCandidate | None = None,
    fetch_payload: FetchPayload | None = None,
) -> PipelineResult:
    if limit < 0:
        raise ValueError("limit must be >= 0")

    query_plan = build_query_plan(topic)
    topic_slug = _slugify_topic(query_plan.raw_query)
    output_root = _output_root(base_dir)
    topic_dir = output_root / topic_slug
    topic_dir.mkdir(parents=True, exist_ok=True)

    search_fn = search_candidates or default_search_candidates
    probe_fn = probe_candidate or default_probe_candidate
    fetch_fn = fetch_payload or default_fetch_payload
    ranked_candidates = score_candidates(
        deduplicate_candidates(search_fn(query_plan, limit)),
        topic=query_plan.raw_query,
    )
    if search_candidates is None and probe_candidate is None and fetch_payload is None:
        ranked_candidates = [
            candidate for candidate in ranked_candidates if _has_relevance_evidence(candidate)
        ]
    ranked_candidates = ranked_candidates[:limit]

    records: list[ProbeRecord] = []
    for candidate in ranked_candidates:
        record = probe_fn(candidate)
        if record.validation_passed and _supports_fetch(record):
            payload = fetch_fn(record)
            if payload is not None:
                save_fetched_artifact(_artifact_layer_dir(topic_dir, record), record, payload)
        records.append(record)

    package_results(output_root, topic_slug=topic_slug, records=records, queries=_all_queries(query_plan))
    summary = summarize_records(records)
    return PipelineResult(
        topic=query_plan.raw_query,
        topic_slug=topic_slug,
        topic_dir=topic_dir,
        query_plan=query_plan,
        records=records,
        summary=summary,
    )
