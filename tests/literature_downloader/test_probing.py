import json
from pathlib import Path

from downloader.models import AccessType, CandidateRecord, ProbeRecord
from downloader.probing import classify_pdf_bytes, probe_pmc_candidate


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


def test_probe_record_to_dict_is_json_safe():
    candidate = CandidateRecord(
        source="pmc",
        title="Example paper",
        authors=["A Author"],
        pmcid="PMC123",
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

    payload = probe.to_dict()

    assert payload["access_type"] == "fulltext_markdown"
    assert payload["saved_path"] == "fulltext_markdown/PMC123_example.md"
    assert payload["candidate"]["pmcid"] == "PMC123"
    assert json.loads(json.dumps(payload))["probe_result"] == "xml_body_detected"


def test_classify_pdf_bytes_accepts_real_pdf_fixture():
    payload = Path("tests/literature_downloader/fixtures/fake_pdf.bin").read_bytes()
    probe = classify_pdf_bytes(payload)
    assert probe.access_type is AccessType.FULLTEXT_PDF
    assert probe.http_status == 0
    assert probe.content_type == ""


def test_classify_pdf_bytes_rejects_html_error_fixture():
    payload = Path("tests/literature_downloader/fixtures/fake_html_error.html").read_bytes()
    probe = classify_pdf_bytes(payload)
    assert probe.access_type is AccessType.UNREADABLE
    assert probe.http_status == 0
    assert probe.content_type == ""


def test_classify_pdf_bytes_rejects_large_fake_pdf_garbage():
    payload = b"%PDF-1.4\n" + (b"garbage" * 2000)

    probe = classify_pdf_bytes(payload)

    assert probe.access_type is AccessType.UNREADABLE


def test_classify_pdf_bytes_rejects_marker_only_pseudo_pdf():
    payload = (
        b"%PDF-1.7\n"
        + b"1 0 obj\n"
        + (b"padding" * 2000)
        + b"\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF"
    )

    probe = classify_pdf_bytes(payload)

    assert probe.access_type is AccessType.UNREADABLE


def test_probe_pmc_candidate_returns_fulltext_markdown_for_valid_xml(monkeypatch):
    xml_text = Path("tests/literature_downloader/fixtures/pmc_full.xml").read_text()

    monkeypatch.setattr("downloader.probing.fetch_pmc_xml_text", lambda candidate: xml_text, raising=False)
    candidate = CandidateRecord(source="pmc", title="Example", pmcid="PMC123")

    record = probe_pmc_candidate(candidate)

    assert record.access_type is AccessType.FULLTEXT_MARKDOWN
    assert record.validation_passed is True
    assert record.detected_format == "pmc_xml"
    assert "## Introduction" in record.rendered_markdown
