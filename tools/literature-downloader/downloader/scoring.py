import re
from dataclasses import replace

from downloader.models import CandidateRecord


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
        scored.append(replace(candidate, relevance_score=score))
    return sorted(scored, key=lambda item: item.relevance_score, reverse=True)
