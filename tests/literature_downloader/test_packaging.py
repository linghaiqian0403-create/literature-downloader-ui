import json
from pathlib import Path

from downloader.models import AccessType, CandidateRecord, ProbeRecord
from downloader.packaging import package_results


def test_package_results_creates_classified_directories_and_manifest(tmp_path):
    candidate = CandidateRecord(source="pmc", title="Example", pmcid="PMC123")
    record = ProbeRecord(
        candidate=candidate,
        access_type=AccessType.FULLTEXT_MARKDOWN,
        probe_result="xml_body_detected",
        http_status=200,
        content_type="application/xml",
        detected_format="pmc_xml",
        body_char_count=2000,
        section_count=4,
        reference_count=10,
        validation_passed=True,
        validation_reason="full body",
    )

    package_results(tmp_path, topic_slug="example-topic", records=[record], queries=["example[tiab]"])

    manifest = json.loads((tmp_path / "example-topic" / "manifest.json").read_text())
    assert (tmp_path / "example-topic" / "fulltext_markdown").exists()
    assert manifest[0]["access_type"] == "fulltext_markdown"
