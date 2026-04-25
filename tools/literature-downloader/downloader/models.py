from dataclasses import dataclass, field
from dataclasses import asdict
from enum import Enum
from pathlib import Path


class AccessType(str, Enum):
    FULLTEXT_PDF = "fulltext_pdf"
    FULLTEXT_MARKDOWN = "fulltext_markdown"
    ABSTRACT_ONLY = "abstract_only"
    UNREADABLE = "unreadable"


class MatchTier(str, Enum):
    STRICT = "strict"
    BROAD = "broad"


@dataclass(slots=True)
class CandidateRecord:
    source: str
    title: str
    authors: list[str] = field(default_factory=list)
    year: str = ""
    doi: str = ""
    pmid: str = ""
    pmcid: str = ""
    abstract: str = ""
    landing_page_url: str = ""
    candidate_pdf_url: str = ""
    candidate_xml_url: str = ""
    matched_queries: list[str] = field(default_factory=list)
    relevance_score: float = 0.0
    match_tier: MatchTier | None = None
    match_score: float = 0.0
    match_reasons: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, object]:
        payload = asdict(self)
        if self.match_tier is not None:
            payload["match_tier"] = getattr(self.match_tier, "value", self.match_tier)
        return payload


@dataclass(slots=True)
class ProbeRecord:
    candidate: CandidateRecord
    access_type: AccessType
    probe_result: str
    http_status: int
    content_type: str
    detected_format: str
    body_char_count: int
    section_count: int
    reference_count: int
    validation_passed: bool
    validation_reason: str
    saved_path: Path | None = None
    rendered_markdown: str | None = None

    def to_dict(self) -> dict[str, object]:
        payload = asdict(self)
        payload["access_type"] = self.access_type.value
        payload["saved_path"] = None if self.saved_path is None else str(self.saved_path)
        payload.pop("rendered_markdown", None)
        return payload
