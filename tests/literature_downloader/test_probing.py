from pathlib import Path

from downloader.models import AccessType, CandidateRecord, ProbeRecord


def test_candidate_and_probe_models_capture_required_fields():
    candidate = CandidateRecord(
        source="pmc",
        title="Example paper",
        authors=["A Author"],
        year="2024",
        doi="10.1000/example",
        pmid="123",
        pmcid="PMC123",
        abstract="Short abstract",
        landing_page_url="https://example.org/paper",
        candidate_pdf_url="https://example.org/paper.pdf",
        candidate_xml_url="https://example.org/paper.xml",
        matched_queries=["example[tiab]"],
    )

    probe = ProbeRecord(
        candidate=candidate,
        access_type=AccessType.FULLTEXT_MARKDOWN,
        probe_result="xml_body_detected",
        http_status=200,
        content_type="application/xml",
        detected_format="pmc_xml",
        body_char_count=4200,
        section_count=4,
        reference_count=12,
        validation_passed=True,
        validation_reason="full body with multiple sections",
        saved_path=Path("fulltext_markdown/PMC123_example.md"),
    )

    assert probe.access_type is AccessType.FULLTEXT_MARKDOWN
    assert probe.validation_passed is True
    assert probe.body_char_count == 4200
    assert candidate.matched_queries == ["example[tiab]"]
