import json
import importlib.util
from dataclasses import dataclass
from pathlib import Path

import pytest

from downloader.models import AccessType, CandidateRecord, MatchTier, ProbeRecord
from downloader.fetchers import fetch_pmc_markdown_payload, save_fetched_artifact
from downloader.packaging import package_results
from downloader.pipeline import resolve_output_root, run_pipeline, summarize_records


CHECKOUT_ROOT = Path(__file__).resolve().parents[2]
CHECKOUT_ENTRYPOINT = CHECKOUT_ROOT / "tools/literature-downloader/download_papers.py"


class _TieredCandidate:
    def __init__(self, title: str, identifier: str, match_tier: str):
        self.source = "pmc"
        self.title = title
        self.pmcid = identifier
        self.pmid = ""
        self.doi = ""
        self.match_tier = match_tier

    def to_dict(self) -> dict[str, object]:
        return {
            "source": self.source,
            "title": self.title,
            "pmcid": self.pmcid,
            "pmid": self.pmid,
            "doi": self.doi,
            "match_tier": self.match_tier,
        }


@dataclass(slots=True)
class _TieredRuntimeCandidate(CandidateRecord):
    match_tier: str = "broad"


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
    assert (tmp_path / "example-topic" / "broad_matches" / "fulltext_markdown").exists()
    assert manifest[0]["access_type"] == "fulltext_markdown"


def test_run_pipeline_writes_into_fixed_literature_downloads_root(tmp_path):
    candidate = CandidateRecord(source="pmc", title="Example", pmcid="PMC123")
    probe_record = ProbeRecord(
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

    result = run_pipeline(
        "perioperative osteoporosis",
        1,
        tmp_path,
        search_candidates=lambda query_plan, limit: [candidate],
        probe_candidate=lambda record_candidate: probe_record,
        fetch_payload=lambda record: "# Example\n\nBody",
    )

    assert result.topic_dir == tmp_path / "literature_downloads" / "perioperative_osteoporosis"
    assert (result.topic_dir / "strict_matches").exists()
    assert (result.topic_dir / "broad_matches").exists()
    assert probe_record.saved_path == (
        result.topic_dir / "broad_matches" / "fulltext_markdown" / "PMC123-example.md"
    )
    assert probe_record.saved_path.exists()


def test_run_pipeline_saves_strict_match_artifact_in_strict_layer(tmp_path):
    candidate = _TieredRuntimeCandidate(
        source="pmc",
        title="Strict Example",
        pmcid="PMC999",
        match_tier="strict",
    )
    probe_record = ProbeRecord(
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

    result = run_pipeline(
        "strict osteoporosis",
        1,
        tmp_path,
        search_candidates=lambda query_plan, limit: [candidate],
        probe_candidate=lambda record_candidate: probe_record,
        fetch_payload=lambda record: "# Strict Example\n\nBody",
    )

    assert probe_record.saved_path == (
        result.topic_dir / "strict_matches" / "fulltext_markdown" / "PMC999-strict-example.md"
    )
    assert probe_record.saved_path.exists()


def test_run_pipeline_end_to_end_outputs_fixed_layered_structure(tmp_path):
    candidate = CandidateRecord(
        source="pmc",
        title="Perioperative Osteoporosis Management",
        pmcid="PMC123",
        match_tier=MatchTier.STRICT,
    )
    probe_record = ProbeRecord(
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

    result = run_pipeline(
        "perioperative osteoporosis treatment",
        1,
        tmp_path,
        search_candidates=lambda query_plan, limit: [candidate],
        probe_candidate=lambda record_candidate: probe_record,
        fetch_payload=lambda record: "# Perioperative Osteoporosis Management\n\nBody",
    )

    expected_root = tmp_path / "literature_downloads" / "perioperative_osteoporosis_treatment"
    assert result.topic_dir == expected_root
    assert (expected_root / "strict_matches" / "fulltext_markdown").exists()
    assert not any((expected_root / "broad_matches").glob("**/*.md"))
    assert probe_record.saved_path == (
        expected_root
        / "strict_matches"
        / "fulltext_markdown"
        / "PMC123-perioperative-osteoporosis-management.md"
    )
    assert probe_record.saved_path.read_text() == "# Perioperative Osteoporosis Management\n\nBody"
    assert (expected_root / "manifest.json").exists()
    assert (expected_root / "queries.json").exists()
    assert (expected_root / "search_report.md").exists()


def test_run_pipeline_uses_default_live_callbacks(monkeypatch, tmp_path):
    calls = {"search": 0, "probe": 0, "fetch": 0}

    def fake_search(query_plan, limit):
        calls["search"] += 1
        return [
            CandidateRecord(
                source="pmc",
                title="Perioperative Osteoporosis Management",
                pmcid="PMC001",
                year="2024",
            )
        ]

    def fake_probe(candidate):
        calls["probe"] += 1
        return ProbeRecord(
            candidate=candidate,
            access_type=AccessType.FULLTEXT_MARKDOWN,
            probe_result="pmc_fulltext_validated",
            http_status=200,
            content_type="application/xml",
            detected_format="pmc_xml",
            body_char_count=1500,
            section_count=2,
            reference_count=1,
            validation_passed=True,
            validation_reason="ok",
            rendered_markdown="# Perioperative Osteoporosis Management\n\nBody",
        )

    def fake_fetch(record):
        calls["fetch"] += 1
        return record.rendered_markdown

    monkeypatch.setattr("downloader.pipeline.search_pmc_candidates", fake_search, raising=False)
    monkeypatch.setattr("downloader.pipeline.probe_pmc_candidate", fake_probe, raising=False)
    monkeypatch.setattr("downloader.pipeline.fetch_pmc_markdown_payload", fake_fetch, raising=False)

    result = run_pipeline("perioperative osteoporosis", 1, tmp_path)

    assert calls == {"search": 1, "probe": 1, "fetch": 1}
    assert result.summary["fulltext_markdown"] == 1


def test_run_pipeline_default_live_path_preserves_scored_tier_metadata(monkeypatch, tmp_path):
    def fake_search(query_plan, limit):
        return [
            CandidateRecord(
                source="pmc",
                title="Perioperative Osteoporosis Treatment",
                pmcid="PMC001",
                year="2024",
            )
        ]

    def fake_probe(candidate):
        return ProbeRecord(
            candidate=candidate,
            access_type=AccessType.FULLTEXT_MARKDOWN,
            probe_result="pmc_fulltext_validated",
            http_status=200,
            content_type="application/xml",
            detected_format="pmc_xml",
            body_char_count=1500,
            section_count=2,
            reference_count=1,
            validation_passed=True,
            validation_reason="ok",
            rendered_markdown="# Perioperative Osteoporosis Treatment\n\nBody",
        )

    def fake_fetch(record):
        return record.rendered_markdown

    monkeypatch.setattr("downloader.pipeline.search_pmc_candidates", fake_search, raising=False)
    monkeypatch.setattr("downloader.pipeline.probe_pmc_candidate", fake_probe, raising=False)
    monkeypatch.setattr("downloader.pipeline.fetch_pmc_markdown_payload", fake_fetch, raising=False)

    result = run_pipeline("perioperative osteoporosis treatment", 1, tmp_path)

    manifest = json.loads((result.topic_dir / "manifest.json").read_text())
    report = (result.topic_dir / "search_report.md").read_text()

    assert result.summary["strict"] == 1
    assert result.summary["broad"] == 0
    assert manifest[0]["match_tier"] == "strict"
    assert manifest[0]["match_score"] == 9.25
    assert manifest[0]["match_reasons"] == ["all topic terms in title"]
    assert report.count("strict: 1") == 1
    assert report.count("broad: 0") == 1
    assert result.records[0].saved_path == (
        result.topic_dir / "strict_matches" / "fulltext_markdown" / "PMC001-perioperative-osteoporosis-treatment.md"
    )


def test_run_pipeline_default_live_path_skips_zero_evidence_candidates_before_probe(monkeypatch, tmp_path):
    probed: list[str] = []
    fetched: list[str] = []

    def fake_search(query_plan, limit):
        return [
            CandidateRecord(
                source="pmc",
                title="Irrelevant cardiology update",
                pmcid="PMC000",
                year="2015",
                abstract="No overlap with the requested topic.",
            ),
            CandidateRecord(
                source="pmc",
                title="Perioperative osteoporosis treatment",
                pmcid="PMC111",
                year="2024",
                abstract="Clinical review",
            ),
        ]

    def fake_probe(candidate):
        probed.append(candidate.pmcid)
        return ProbeRecord(
            candidate=candidate,
            access_type=AccessType.FULLTEXT_MARKDOWN,
            probe_result="pmc_fulltext_validated",
            http_status=200,
            content_type="application/xml",
            detected_format="pmc_xml",
            body_char_count=1500,
            section_count=2,
            reference_count=1,
            validation_passed=True,
            validation_reason="ok",
            rendered_markdown=f"# {candidate.title}\n\nBody",
        )

    def fake_fetch(record):
        fetched.append(record.candidate.pmcid)
        return record.rendered_markdown

    monkeypatch.setattr("downloader.pipeline.search_pmc_candidates", fake_search, raising=False)
    monkeypatch.setattr("downloader.pipeline.probe_pmc_candidate", fake_probe, raising=False)
    monkeypatch.setattr("downloader.pipeline.fetch_pmc_markdown_payload", fake_fetch, raising=False)

    result = run_pipeline("perioperative osteoporosis treatment", 2, tmp_path)

    assert probed == ["PMC111"]
    assert fetched == ["PMC111"]
    assert [record.candidate.pmcid for record in result.records] == ["PMC111"]
    assert result.summary["strict"] == 1
    assert result.summary["broad"] == 0


def test_run_pipeline_default_live_path_assigns_broad_tier_to_positive_unclassified_candidates(monkeypatch, tmp_path):
    def fake_search(query_plan, limit):
        return [
            CandidateRecord(
                source="pmc",
                title="General medicine update",
                pmcid="PMC222",
                year="2024",
                abstract="No lexical overlap with the requested topic.",
            )
        ]

    def fake_probe(candidate):
        return ProbeRecord(
            candidate=candidate,
            access_type=AccessType.FULLTEXT_MARKDOWN,
            probe_result="pmc_fulltext_validated",
            http_status=200,
            content_type="application/xml",
            detected_format="pmc_xml",
            body_char_count=1500,
            section_count=2,
            reference_count=1,
            validation_passed=True,
            validation_reason="ok",
            rendered_markdown="# General medicine update\n\nBody",
        )

    def fake_fetch(record):
        return record.rendered_markdown

    monkeypatch.setattr("downloader.pipeline.search_pmc_candidates", fake_search, raising=False)
    monkeypatch.setattr("downloader.pipeline.probe_pmc_candidate", fake_probe, raising=False)
    monkeypatch.setattr("downloader.pipeline.fetch_pmc_markdown_payload", fake_fetch, raising=False)

    result = run_pipeline("perioperative osteoporosis treatment", 1, tmp_path)

    manifest = json.loads((result.topic_dir / "manifest.json").read_text())
    report = (result.topic_dir / "search_report.md").read_text()

    assert result.records[0].candidate.relevance_score == 0.25
    assert result.summary["strict"] == 0
    assert result.summary["broad"] == 1
    assert manifest[0]["match_tier"] == "broad"
    assert manifest[0]["match_score"] == 0.25
    assert manifest[0]["match_reasons"] == ["positive relevance score"]
    assert report.count("strict: 0") == 1
    assert report.count("broad: 1") == 1
    assert result.records[0].saved_path == (
        result.topic_dir / "broad_matches" / "fulltext_markdown" / "PMC222-general-medicine-update.md"
    )


def test_package_results_writes_strict_and_broad_layers(tmp_path):
    strict_record = ProbeRecord(
        candidate=_TieredCandidate("Strict", "PMC1", "strict"),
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
        saved_path=tmp_path / "literature_downloads" / "topic" / "strict_matches" / "fulltext_markdown" / "PMC1-strict.md",
    )
    broad_record = ProbeRecord(
        candidate=_TieredCandidate("Broad", "PMC2", "broad"),
        access_type=AccessType.ABSTRACT_ONLY,
        probe_result="xml_abstract_only",
        http_status=200,
        content_type="application/xml",
        detected_format="pmc_xml",
        body_char_count=0,
        section_count=0,
        reference_count=0,
        validation_passed=False,
        validation_reason="no body",
    )

    topic_dir = package_results(
        tmp_path / "literature_downloads",
        topic_slug="topic",
        records=[strict_record, broad_record],
        queries=["topic[tiab]"],
    )

    assert (topic_dir / "strict_matches" / "fulltext_markdown").exists()
    assert (topic_dir / "broad_matches" / "abstract_only").exists()
    manifest = json.loads((topic_dir / "manifest.json").read_text())
    assert manifest[0]["match_tier"] == "strict"
    assert manifest[1]["match_tier"] == "broad"
    assert "match_layer" not in manifest[0]
    assert "match_layer" not in manifest[1]


def test_probe_record_manifest_includes_match_tier_and_score(tmp_path):
    record = ProbeRecord(
        candidate=CandidateRecord(
            source="pmc",
            title="Example",
            pmcid="PMC123",
            match_tier=MatchTier.STRICT,
            match_score=4.25,
            match_reasons=["all topic terms in title"],
        ),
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

    topic_dir = package_results(
        tmp_path / "literature_downloads",
        topic_slug="topic",
        records=[record],
        queries=["topic[tiab]"],
    )
    manifest = json.loads((topic_dir / "manifest.json").read_text())

    assert manifest[0]["match_tier"] == "strict"
    assert manifest[0]["match_score"] == 4.25
    assert manifest[0]["match_reasons"] == ["all topic terms in title"]


def test_probe_record_manifest_preserves_unknown_or_missing_match_tier(tmp_path):
    records = [
        ProbeRecord(
            candidate=_TieredCandidate("Unknown", "PMCX", "unexpected"),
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
        ),
        ProbeRecord(
            candidate=CandidateRecord(
                source="pmc",
                title="Missing",
                pmcid="PMCY",
            ),
            access_type=AccessType.ABSTRACT_ONLY,
            probe_result="xml_abstract_only",
            http_status=200,
            content_type="application/xml",
            detected_format="pmc_xml",
            body_char_count=0,
            section_count=0,
            reference_count=0,
            validation_passed=False,
            validation_reason="no body",
        ),
    ]

    topic_dir = package_results(
        tmp_path / "literature_downloads",
        topic_slug="topic",
        records=records,
        queries=["topic[tiab]"],
    )
    manifest = json.loads((topic_dir / "manifest.json").read_text())

    assert manifest[0]["match_tier"] == "unexpected"
    assert manifest[1].get("match_tier") is None


def test_search_report_includes_tier_and_access_summary(tmp_path):
    records = [
        ProbeRecord(
            candidate=CandidateRecord(
                source="pmc",
                title="Strict",
                pmcid="PMC1",
                match_tier=MatchTier.STRICT,
            ),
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
        ),
        ProbeRecord(
            candidate=CandidateRecord(
                source="pmc",
                title="Broad",
                pmcid="PMC2",
                match_tier=MatchTier.BROAD,
            ),
            access_type=AccessType.ABSTRACT_ONLY,
            probe_result="xml_abstract_only",
            http_status=200,
            content_type="application/xml",
            detected_format="pmc_xml",
            body_char_count=0,
            section_count=0,
            reference_count=0,
            validation_passed=False,
            validation_reason="no body",
        ),
    ]

    topic_dir = package_results(
        tmp_path / "literature_downloads",
        topic_slug="topic",
        records=records,
        queries=["topic[tiab]"],
    )
    report = (topic_dir / "search_report.md").read_text()

    assert "strict: 1" in report
    assert "broad: 1" in report
    assert "fulltext_markdown: 1" in report
    assert "abstract_only: 1" in report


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


def test_save_fetched_artifact_truncates_overlong_title_slug(tmp_path):
    candidate = CandidateRecord(source="pmc", title="Very Long Title " * 30, pmcid="PMC123")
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

    saved_path = save_fetched_artifact(tmp_path / "example-topic", record, "# Body")

    assert saved_path.exists()
    assert len(saved_path.name) <= 180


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


def test_fetch_pmc_markdown_payload_returns_saved_markdown_from_probe_record():
    candidate = CandidateRecord(source="pmc", title="Example", pmcid="PMC123")
    record = ProbeRecord(
        candidate=candidate,
        access_type=AccessType.FULLTEXT_MARKDOWN,
        probe_result="pmc_fulltext_validated",
        http_status=200,
        content_type="application/xml",
        detected_format="pmc_xml",
        body_char_count=1500,
        section_count=2,
        reference_count=1,
        validation_passed=True,
        validation_reason="ok",
        rendered_markdown="# PMC PMC123\n\n## Intro\n\nBody",
    )

    payload = fetch_pmc_markdown_payload(record)

    assert payload == "# PMC PMC123\n\n## Intro\n\nBody"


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
    script_path = CHECKOUT_ROOT / ".worktrees" / "synthetic" / "tools/literature-downloader/download_papers.py"

    output_root = resolve_output_root(script_path)

    assert output_root == CHECKOUT_ROOT


def test_run_pipeline_rejects_negative_limit(tmp_path):
    with pytest.raises(ValueError, match="limit"):
        run_pipeline("osteoporosis treatment", -1, tmp_path)


def test_cli_rejects_negative_limit_without_traceback(capsys):
    spec = importlib.util.spec_from_file_location("download_papers_cli", CHECKOUT_ENTRYPOINT)
    module = importlib.util.module_from_spec(spec)
    assert spec is not None
    assert spec.loader is not None
    spec.loader.exec_module(module)

    with pytest.raises(SystemExit) as exc_info:
        module.build_parser().parse_args(["osteoporosis treatment", "-n", "-1"])

    captured = capsys.readouterr()
    assert exc_info.value.code == 2
    assert "limit must be >= 0" in captured.err


def test_cli_prints_tier_and_access_summary(monkeypatch, capsys):
    spec = importlib.util.spec_from_file_location("download_papers_cli", CHECKOUT_ENTRYPOINT)
    module = importlib.util.module_from_spec(spec)
    assert spec is not None
    assert spec.loader is not None
    spec.loader.exec_module(module)

    fake_result = module.run_pipeline.__annotations__.get("return")(
        topic="perioperative osteoporosis treatment",
        topic_slug="perioperative_osteoporosis_treatment",
        topic_dir=Path("/tmp/literature_downloads/perioperative_osteoporosis_treatment"),
        query_plan=None,
        records=[],
        summary={
            "strict": 1,
            "broad": 2,
            "fulltext_pdf": 0,
            "fulltext_markdown": 1,
            "abstract_only": 1,
            "unreadable": 1,
            "success_total": 1,
        },
    )

    monkeypatch.setattr(module, "run_pipeline", lambda topic, limit, output_dir: fake_result)
    monkeypatch.setattr("sys.argv", ["download_papers.py", "perioperative osteoporosis treatment", "-n", "3"])

    exit_code = module.main()

    captured = capsys.readouterr()
    assert exit_code == 0
    assert "strict: 1" in captured.out
    assert "broad: 2" in captured.out
    assert "fulltext_markdown: 1" in captured.out
