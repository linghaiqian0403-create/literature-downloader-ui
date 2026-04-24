from pathlib import Path

from downloader.extractors import extract_pmc_markdown


def test_extract_pmc_markdown_returns_full_text_for_body_fixture():
    xml_text = Path("tests/literature_downloader/fixtures/pmc_full.xml").read_text()
    result = extract_pmc_markdown(xml_text, "PMC123")
    assert result is not None
    assert result.body_char_count > 1000
    assert result.section_count >= 2


def test_extract_pmc_markdown_rejects_abstract_only_fixture():
    xml_text = Path("tests/literature_downloader/fixtures/pmc_abstract_only.xml").read_text()
    result = extract_pmc_markdown(xml_text, "PMC124")
    assert result is None
