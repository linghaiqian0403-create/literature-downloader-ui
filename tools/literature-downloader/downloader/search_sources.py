from downloader.models import CandidateRecord


def candidate_identities(candidate: CandidateRecord) -> list[tuple[str, str]]:
    identities: list[tuple[str, str]] = []
    if candidate.doi:
        identities.append(("doi", candidate.doi.lower()))
    if candidate.pmcid:
        identities.append(("pmcid", candidate.pmcid.lower()))
    if candidate.pmid:
        identities.append(("pmid", candidate.pmid.lower()))
    if identities:
        return identities
    normalized_title = " ".join(candidate.title.lower().split())
    if normalized_title:
        identities.append(("title", normalized_title))
    return identities


def deduplicate_candidates(candidates: list[CandidateRecord]) -> list[CandidateRecord]:
    seen: set[tuple[str, str]] = set()
    result: list[CandidateRecord] = []
    for candidate in candidates:
        identities = candidate_identities(candidate)
        if not identities:
            result.append(candidate)
            continue
        if any(identity in seen for identity in identities):
            seen.update(identities)
            continue
        seen.update(identities)
        result.append(candidate)
    return result
