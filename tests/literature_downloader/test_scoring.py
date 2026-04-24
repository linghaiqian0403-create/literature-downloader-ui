from downloader.models import CandidateRecord
from downloader.search_sources import deduplicate_candidates


def test_deduplicate_candidates_prefers_doi_then_pmcid_then_pmid_then_title():
    candidates = [
        CandidateRecord(source="pmc", title="Paper A", doi="10.1/a", pmcid="PMC1", pmid="1"),
        CandidateRecord(source="openalex", title="Paper A", doi="10.1/a", pmcid="", pmid=""),
        CandidateRecord(source="pmc", title="Paper B", doi="", pmcid="PMC2", pmid="2"),
        CandidateRecord(source="pubmed", title="Paper B", doi="", pmcid="", pmid="2"),
    ]

    result = deduplicate_candidates(candidates)

    assert len(result) == 2
    assert result[0].doi == "10.1/a"
    assert result[1].pmcid == "PMC2"
