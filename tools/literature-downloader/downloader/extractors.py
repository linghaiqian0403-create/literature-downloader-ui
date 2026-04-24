from dataclasses import dataclass
import re


@dataclass(slots=True)
class MarkdownExtraction:
    markdown: str
    body_char_count: int
    section_count: int
    reference_count: int


def _clean_xml_text(text: str) -> str:
    text = re.sub(r"<[^>]+>", " ", text)
    return " ".join(text.split())


def extract_pmc_markdown(xml_text: str, pmcid: str) -> MarkdownExtraction | None:
    body_match = re.search(r"<body[^>]*>(.*?)</body>", xml_text, re.DOTALL)
    if not body_match:
        return None

    body = body_match.group(1)
    sections = re.findall(r"<sec[^>]*>(.*?)</sec>", body, re.DOTALL)
    clean_body = _clean_xml_text(body)
    references = re.findall(r"<ref[^>]*>(.*?)</ref>", xml_text, re.DOTALL)
    if len(sections) < 2 or len(clean_body) < 1000 or len(references) < 1:
        return None

    markdown_sections: list[str] = [f"# PMC {pmcid}"]
    for section in sections:
        title_match = re.search(r"<title[^>]*>(.*?)</title>", section, re.DOTALL)
        title = _clean_xml_text(title_match.group(1)) if title_match else "Section"
        paragraphs = re.findall(r"<p[^>]*>(.*?)</p>", section, re.DOTALL)
        content_parts = [_clean_xml_text(paragraph) for paragraph in paragraphs]
        content = "\n\n".join(part for part in content_parts if part)
        if not content:
            content = _clean_xml_text(section)
        markdown_sections.append(f"## {title}\n\n{content}")

    markdown = "\n\n".join(markdown_sections)
    return MarkdownExtraction(
        markdown=markdown,
        body_char_count=len(clean_body),
        section_count=len(sections),
        reference_count=len(references),
    )
