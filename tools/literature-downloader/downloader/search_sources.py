from downloader.models import CandidateRecord


def candidate_identity(candidate: CandidateRecord) -> tuple[str, str]:
    if candidate.doi:
        return ("doi", candidate.doi.lower())
    if candidate.pmcid:
        return ("pmcid", candidate.pmcid.lower())
    if candidate.pmid:
        return ("pmid", candidate.pmid.lower())
    normalized_title = " ".join(candidate.title.lower().split())
    return ("title", normalized_title)


def deduplicate_candidates(candidates: list[CandidateRecord]) -> list[CandidateRecord]:
    seen: set[tuple[str, str]] = set()
    result: list[CandidateRecord] = []
    for candidate in candidates:
        identities: list[tuple[str, str]] = []
        if candidate.doi:
            identities.append(("doi", candidate.doi.lower()))
        if candidate.pmcid:
            identities.append(("pmcid", candidate.pmcid.lower()))
        if candidate.pmid:
            identities.append(("pmid", candidate.pmid.lower()))
        if not identities:
            identities.append(candidate_identity(candidate))
        if any(identity in seen for identity in identities):
            continue
        seen.update(identities)
        result.append(candidate)
    return result
