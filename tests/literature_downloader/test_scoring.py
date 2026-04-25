from downloader.models import CandidateRecord, MatchTier
from downloader.scoring import score_candidates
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


def test_deduplicate_candidates_tracks_transitive_identifier_overlap():
    candidates = [
        CandidateRecord(source="pmc", title="Paper A", doi="10.1/a", pmcid="PMC1", pmid="1"),
        CandidateRecord(source="pubmed", title="Paper A bridge", doi="", pmcid="PMC1", pmid="2"),
        CandidateRecord(source="crossref", title="Paper A by pmid", doi="", pmcid="", pmid="2"),
    ]

    result = deduplicate_candidates(candidates)

    assert len(result) == 1
    assert result[0].doi == "10.1/a"


def test_deduplicate_candidates_does_not_collapse_blank_title_fallbacks():
    candidates = [
        CandidateRecord(source="pmc", title="   ", doi="", pmcid="", pmid=""),
        CandidateRecord(source="pubmed", title="\n\t", doi="", pmcid="", pmid=""),
    ]

    result = deduplicate_candidates(candidates)

    assert len(result) == 2


def test_deduplicate_candidates_keeps_distinct_doi_records_with_same_title():
    candidates = [
        CandidateRecord(source="pmc", title="Shared Title", doi="10.1/a", pmcid="PMC1", pmid="1"),
        CandidateRecord(source="openalex", title="Shared Title", doi="10.1/b", pmcid="", pmid=""),
    ]

    result = deduplicate_candidates(candidates)

    assert len(result) == 2
    assert [candidate.doi for candidate in result] == ["10.1/a", "10.1/b"]


def test_score_candidates_prefers_title_hits_over_abstract_hits():
    candidates = [
        CandidateRecord(source="pmc", title="Perioperative osteoporosis treatment guide", abstract="", year="2024"),
        CandidateRecord(source="pmc", title="General bone article", abstract="Discusses perioperative osteoporosis treatment in detail", year="2024"),
    ]

    ranked = score_candidates(candidates, topic="perioperative osteoporosis treatment")

    assert ranked[0].title == "Perioperative osteoporosis treatment guide"
    assert ranked[0].relevance_score > ranked[1].relevance_score


def test_score_candidates_ignores_malformed_year_for_recency_bonus():
    candidates = [
        CandidateRecord(source="pmc", title="Heart treatment overview", abstract="", year="unknown"),
        CandidateRecord(source="pmc", title="Heart treatment overview", abstract="", year="2024"),
    ]

    ranked = score_candidates(candidates, topic="heart treatment")

    assert ranked[0].year == "2024"
    assert ranked[0].relevance_score == 6.25
    assert ranked[1].relevance_score == 6.0


def test_score_candidates_avoids_substring_false_positives():
    candidates = [
        CandidateRecord(source="pmc", title="Art therapy update", abstract="", year="2024"),
        CandidateRecord(source="pmc", title="Heart therapy update", abstract="", year="2024"),
    ]

    ranked = score_candidates(candidates, topic="art therapy")

    assert ranked[0].title == "Art therapy update"
    assert ranked[0].relevance_score == 6.25
    assert ranked[1].relevance_score == 3.25


def test_score_candidates_returns_new_records_with_scores():
    candidate = CandidateRecord(source="pmc", title="Perioperative guide", abstract="", year="2024")

    ranked = score_candidates([candidate], topic="perioperative")

    assert ranked[0] is not candidate
    assert ranked[0].relevance_score == 3.25
    assert candidate.relevance_score == 0.0


def test_score_candidates_preserves_match_metadata_on_ranked_records():
    candidate = CandidateRecord(
        source="pmc",
        title="Perioperative guide",
        abstract="",
        year="2024",
        match_tier=MatchTier.STRICT,
        match_score=4.25,
        match_reasons=["all topic terms in title"],
    )

    ranked = score_candidates([candidate], topic="perioperative")

    assert ranked[0].match_tier is MatchTier.STRICT
    assert ranked[0].match_score == 4.25
    assert ranked[0].match_reasons == ["all topic terms in title"]


def test_score_candidates_assigns_match_tier_metadata_when_missing():
    candidates = [
        CandidateRecord(
            source="pmc",
            title="Perioperative osteoporosis treatment guide",
            abstract="Practice recommendations",
            year="2024",
        ),
        CandidateRecord(
            source="pmc",
            title="Bone health guide",
            abstract="Discusses perioperative osteoporosis treatment in detail",
            year="2024",
        ),
    ]

    ranked = score_candidates(candidates, topic="perioperative osteoporosis treatment")

    assert ranked[0].match_tier is MatchTier.STRICT
    assert ranked[0].match_score == ranked[0].relevance_score
    assert ranked[0].match_reasons == ["all topic terms in title"]
    assert ranked[1].match_tier is MatchTier.BROAD
    assert ranked[1].match_score == ranked[1].relevance_score
    assert ranked[1].match_reasons == ["partial topic match"]


def test_score_candidates_assigns_broad_tier_to_positive_score_without_explicit_match_metadata():
    candidate = CandidateRecord(
        source="pmc",
        title="General medicine update",
        abstract="No lexical overlap with the requested topic.",
        year="2024",
    )

    ranked = score_candidates([candidate], topic="perioperative osteoporosis treatment")

    assert ranked[0].relevance_score == 0.25
    assert ranked[0].match_tier is MatchTier.BROAD
    assert ranked[0].match_score == ranked[0].relevance_score
    assert ranked[0].match_reasons == ["positive relevance score"]
