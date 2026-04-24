import json
from pathlib import Path

from downloader.models import AccessType, CandidateRecord, ProbeRecord
from downloader.fetchers import save_fetched_artifact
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


def test_save_fetched_artifact_writes_markdown_into_access_directory(tmp_path):
    candidate = CandidateRecord(source="pmc", title="Example Study", pmcid="PMC123")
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
    topic_dir = tmp_path / "example-topic"
    (topic_dir / "fulltext_markdown").mkdir(parents=True)

    saved_path = save_fetched_artifact(topic_dir, record, "# Example Study\n\nBody")

    assert saved_path == topic_dir / "fulltext_markdown" / "PMC123-example-study.md"
    assert saved_path.read_text() == "# Example Study\n\nBody"
    assert record.saved_path == saved_path
