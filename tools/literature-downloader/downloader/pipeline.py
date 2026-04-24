from collections import Counter
from dataclasses import dataclass
import re
from pathlib import Path
from typing import Callable

from downloader.fetchers import save_fetched_artifact
from downloader.models import AccessType, CandidateRecord, ProbeRecord
from downloader.packaging import package_results
from downloader.querying import QueryPlan, build_query_plan
from downloader.scoring import score_candidates
from downloader.search_sources import deduplicate_candidates


SearchCandidates = Callable[[QueryPlan, int], list[CandidateRecord]]
ProbeCandidate = Callable[[CandidateRecord], ProbeRecord]
FetchPayload = Callable[[ProbeRecord], str | bytes | None]


def summarize_records(records: list[ProbeRecord]) -> dict[str, int]:
    counts = Counter(record.access_type.value for record in records)
    return {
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


def default_search_candidates(query_plan: QueryPlan, limit: int) -> list[CandidateRecord]:
    del query_plan, limit
    return []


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
    topic_dir = base_dir / topic_slug
    topic_dir.mkdir(parents=True, exist_ok=True)

    search_fn = search_candidates or default_search_candidates
    ranked_candidates = score_candidates(
        deduplicate_candidates(search_fn(query_plan, limit)),
        topic=query_plan.raw_query,
    )[:limit]

    records: list[ProbeRecord] = []
    for candidate in ranked_candidates:
        if probe_candidate is None:
            break
        record = probe_candidate(candidate)
        if fetch_payload is not None and record.validation_passed and _supports_fetch(record):
            payload = fetch_payload(record)
            if payload is not None:
                save_fetched_artifact(topic_dir, record, payload)
        records.append(record)

    package_results(base_dir, topic_slug=topic_slug, records=records, queries=_all_queries(query_plan))
    summary = summarize_records(records)
    return PipelineResult(
        topic=query_plan.raw_query,
        topic_slug=topic_slug,
        topic_dir=topic_dir,
        query_plan=query_plan,
        records=records,
        summary=summary,
    )
