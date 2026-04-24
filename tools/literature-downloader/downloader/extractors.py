from dataclasses import dataclass
import re


@dataclass(slots=True)
class MarkdownExtraction:
    markdown: str
    body_char_count: int
    section_count: int
    reference_count: int


def extract_pmc_markdown(xml_text: str, pmcid: str) -> MarkdownExtraction | None:
    body_match = re.search(r"<body[^>]*>(.*?)</body>", xml_text, re.DOTALL)
    if not body_match:
        return None

    body = body_match.group(1)
    sections = re.findall(r"<sec[^>]*>(.*?)</sec>", body, re.DOTALL)
    clean_body = re.sub(r"<[^>]+>", " ", body)
    clean_body = " ".join(clean_body.split())
    references = re.findall(r"<ref[^>]*>(.*?)</ref>", xml_text, re.DOTALL)
    if len(sections) < 2 or len(clean_body) < 1000:
        return None

    markdown = f"# PMC {pmcid}\n\n## Full Text\n\n{clean_body}"
    return MarkdownExtraction(
        markdown=markdown,
        body_char_count=len(clean_body),
        section_count=len(sections),
        reference_count=len(references),
    )
