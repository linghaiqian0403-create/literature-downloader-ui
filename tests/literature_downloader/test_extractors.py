from pathlib import Path

from downloader.extractors import extract_pmc_markdown


def test_extract_pmc_markdown_returns_full_text_for_body_fixture():
    xml_text = Path("tests/literature_downloader/fixtures/pmc_full.xml").read_text()
    result = extract_pmc_markdown(xml_text, "PMC123")
    assert result is not None
    assert result.body_char_count > 1000
    assert result.section_count >= 2
    assert result.reference_count >= 1
    assert "## Introduction" in result.markdown
    assert "## Methods" in result.markdown


def test_extract_pmc_markdown_rejects_abstract_only_fixture():
    xml_text = Path("tests/literature_downloader/fixtures/pmc_abstract_only.xml").read_text()
    result = extract_pmc_markdown(xml_text, "PMC124")
    assert result is None


def test_extract_pmc_markdown_rejects_weak_body_without_references():
    xml_text = """
    <article>
      <body>
        <sec>
          <title>Introduction</title>
          <p>{paragraph}</p>
        </sec>
        <sec>
          <title>Methods</title>
          <p>{paragraph}</p>
        </sec>
      </body>
    </article>
    """.format(paragraph="Structured text " * 80)

    result = extract_pmc_markdown(xml_text, "PMC125")

    assert result is None
