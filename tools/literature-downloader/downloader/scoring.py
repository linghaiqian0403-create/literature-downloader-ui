from downloader.models import CandidateRecord


def score_candidates(candidates: list[CandidateRecord], topic: str) -> list[CandidateRecord]:
    terms = [term for term in topic.lower().split() if term]
    scored: list[CandidateRecord] = []
    for candidate in candidates:
        title = candidate.title.lower()
        abstract = candidate.abstract.lower()
        score = 0.0
        for term in terms:
            if term in title:
                score += 3.0
            if term in abstract:
                score += 1.0
        if candidate.year and candidate.year >= "2020":
            score += 0.25
        candidate.relevance_score = score
        scored.append(candidate)
    return sorted(scored, key=lambda item: item.relevance_score, reverse=True)
