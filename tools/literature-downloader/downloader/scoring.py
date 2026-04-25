import re
from dataclasses import replace

from downloader.models import CandidateRecord, MatchTier


TERM_PATTERN = re.compile(r"[a-z0-9]+")
RECENT_YEAR_THRESHOLD = 2020
RECENCY_BONUS = 0.25


def tokenize(text: str) -> set[str]:
    return set(TERM_PATTERN.findall(text.lower()))


def parse_year(year: str) -> int | None:
    normalized = year.strip()
    if not normalized.isdigit() or len(normalized) != 4:
        return None
    return int(normalized)


def _match_metadata(
    candidate: CandidateRecord,
    topic_terms: set[str],
    title_terms: set[str],
    abstract_terms: set[str],
    relevance_score: float,
) -> tuple[MatchTier | None, float, list[str]]:
    if candidate.match_tier is not None:
        return candidate.match_tier, candidate.match_score, list(candidate.match_reasons)

    if not topic_terms:
        return None, candidate.match_score, list(candidate.match_reasons)

    if topic_terms.issubset(title_terms):
        return MatchTier.STRICT, relevance_score, ["all topic terms in title"]

    if topic_terms & (title_terms | abstract_terms):
        return MatchTier.BROAD, relevance_score, ["partial topic match"]

    if relevance_score > 0:
        return MatchTier.BROAD, relevance_score, ["positive relevance score"]

    return None, candidate.match_score, list(candidate.match_reasons)


def score_candidates(candidates: list[CandidateRecord], topic: str) -> list[CandidateRecord]:
    terms = tokenize(topic)
    scored: list[CandidateRecord] = []
    for candidate in candidates:
        title_terms = tokenize(candidate.title)
        abstract_terms = tokenize(candidate.abstract)
        score = 0.0
        for term in terms:
            if term in title_terms:
                score += 3.0
            if term in abstract_terms:
                score += 1.0
        year = parse_year(candidate.year)
        if year is not None and year >= RECENT_YEAR_THRESHOLD:
            score += RECENCY_BONUS
        match_tier, match_score, match_reasons = _match_metadata(
            candidate,
            topic_terms=terms,
            title_terms=title_terms,
            abstract_terms=abstract_terms,
            relevance_score=score,
        )
        scored.append(
            replace(
                candidate,
                relevance_score=score,
                match_tier=match_tier,
                match_score=match_score,
                match_reasons=match_reasons,
            )
        )
    return sorted(scored, key=lambda item: item.relevance_score, reverse=True)
