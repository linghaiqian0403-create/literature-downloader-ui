from dataclasses import dataclass
import re
import xml.etree.ElementTree as ET


@dataclass(slots=True)
class MarkdownExtraction:
    markdown: str
    body_char_count: int
    section_count: int
    reference_count: int


def _clean_xml_text(text: str) -> str:
    text = re.sub(r"<[^>]+>", " ", text)
    return " ".join(text.split())


def _tag_name(element: ET.Element) -> str:
    return element.tag.rsplit("}", 1)[-1]


def _find_first_descendant(root: ET.Element, tag_name: str) -> ET.Element | None:
    for element in root.iter():
        if _tag_name(element) == tag_name:
            return element
    return None


def _direct_children(element: ET.Element, tag_name: str) -> list[ET.Element]:
    return [child for child in list(element) if _tag_name(child) == tag_name]


def _extract_section_blocks(section: ET.Element) -> list[tuple[str, str]]:
    title_element = next((child for child in list(section) if _tag_name(child) == "title"), None)
    title = _clean_xml_text("".join(title_element.itertext())) if title_element is not None else "Section"

    content_parts: list[str] = []
    for child in list(section):
        if _tag_name(child) == "p":
            text = _clean_xml_text("".join(child.itertext()))
            if text:
                content_parts.append(text)

    blocks: list[tuple[str, str]] = [(title, "\n\n".join(content_parts))]
    for child_section in _direct_children(section, "sec"):
        blocks.extend(_extract_section_blocks(child_section))
    return blocks


def extract_pmc_markdown(xml_text: str, pmcid: str) -> MarkdownExtraction | None:
    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError:
        return None

    body_element = _find_first_descendant(root, "body")
    if body_element is None:
        return None

    top_level_sections = _direct_children(body_element, "sec")
    section_blocks: list[tuple[str, str]] = []
    for section in top_level_sections:
        section_blocks.extend(_extract_section_blocks(section))

    clean_body = _clean_xml_text("".join(body_element.itertext()))
    references = [element for element in root.iter() if _tag_name(element) == "ref"]
    non_empty_sections = [(title, content) for title, content in section_blocks if content]
    if len(non_empty_sections) < 2 or len(clean_body) < 1000 or len(references) < 1:
        return None

    markdown_sections: list[str] = [f"# PMC {pmcid}"]
    for title, content in non_empty_sections:
        markdown_sections.append(f"## {title}\n\n{content}")

    markdown = "\n\n".join(markdown_sections)
    return MarkdownExtraction(
        markdown=markdown,
        body_char_count=len(clean_body),
        section_count=len(non_empty_sections),
        reference_count=len(references),
    )
