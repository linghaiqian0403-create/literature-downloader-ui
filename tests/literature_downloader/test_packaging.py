import json
import importlib.util
from pathlib import Path

import pytest

from downloader.models import AccessType, CandidateRecord, ProbeRecord
from downloader.fetchers import save_fetched_artifact
from downloader.packaging import package_results
from downloader.pipeline import resolve_output_root, run_pipeline, summarize_records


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


def test_save_fetched_artifact_sanitizes_identifier_and_creates_parent_dirs(tmp_path):
    candidate = CandidateRecord(source="pmc", title="Example Study", doi="10.1000/foo:bar")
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

    saved_path = save_fetched_artifact(tmp_path / "example-topic", record, "# Example Study\n\nBody")

    assert saved_path == (
        tmp_path / "example-topic" / "fulltext_markdown" / "10-1000-foo-bar-example-study.md"
    )
    assert saved_path.exists()


@pytest.mark.parametrize(
    ("access_type", "payload"),
    [
        (AccessType.FULLTEXT_MARKDOWN, b"# Example Study\n\nBody"),
        (AccessType.FULLTEXT_PDF, "%PDF-1.7"),
    ],
)
def test_save_fetched_artifact_rejects_wrong_payload_type(tmp_path, access_type, payload):
    candidate = CandidateRecord(source="pmc", title="Example Study", pmcid="PMC123")
    record = ProbeRecord(
        candidate=candidate,
        access_type=access_type,
        probe_result="fetched",
        http_status=200,
        content_type="application/octet-stream",
        detected_format="payload",
        body_char_count=2000,
        section_count=4,
        reference_count=10,
        validation_passed=True,
        validation_reason="full body",
    )

    with pytest.raises(TypeError, match="payload"):
        save_fetched_artifact(tmp_path / "example-topic", record, payload)


def test_package_results_includes_serializer_fields_in_manifest(tmp_path):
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
        saved_path=tmp_path / "example-topic" / "fulltext_markdown" / "PMC123-example.md",
    )

    package_results(tmp_path, topic_slug="example-topic", records=[record], queries=["example[tiab]"])

    manifest = json.loads((tmp_path / "example-topic" / "manifest.json").read_text())
    assert manifest[0]["saved_path"] == str(record.saved_path)


def test_summarize_records_reports_classes_separately():
    candidate = CandidateRecord(source="pmc", title="Example")
    records = [
        ProbeRecord(candidate, AccessType.FULLTEXT_MARKDOWN, "ok", 200, "application/xml", "pmc_xml", 2000, 3, 5, True, "full body"),
        ProbeRecord(candidate, AccessType.ABSTRACT_ONLY, "abstract_only", 200, "application/xml", "pmc_xml", 200, 0, 0, False, "no body"),
    ]

    summary = summarize_records(records)

    assert summary["fulltext_markdown"] == 1
    assert summary["abstract_only"] == 1
    assert summary["success_total"] == 1


def test_resolve_output_root_uses_workspace_root_for_worktree_script():
    script_path = Path(
        "/workspaces/platform/.worktrees/literature-downloader-redesign/tools/literature-downloader/download_papers.py"
    )

    output_root = resolve_output_root(script_path)

    assert output_root == Path("/workspaces/platform")


def test_run_pipeline_rejects_negative_limit(tmp_path):
    with pytest.raises(ValueError, match="limit"):
        run_pipeline("osteoporosis treatment", -1, tmp_path)


def test_cli_rejects_negative_limit_without_traceback(capsys):
    module_path = Path(
        "/workspaces/platform/.worktrees/literature-downloader-redesign/tools/literature-downloader/download_papers.py"
    )
    spec = importlib.util.spec_from_file_location("download_papers_cli", module_path)
    module = importlib.util.module_from_spec(spec)
    assert spec is not None
    assert spec.loader is not None
    spec.loader.exec_module(module)

    with pytest.raises(SystemExit) as exc_info:
        module.build_parser().parse_args(["osteoporosis treatment", "-n", "-1"])

    captured = capsys.readouterr()
    assert exc_info.value.code == 2
    assert "limit must be >= 0" in captured.err
