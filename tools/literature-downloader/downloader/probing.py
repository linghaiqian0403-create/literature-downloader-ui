import urllib.request

from downloader.extractors import extract_pmc_markdown
from downloader.models import AccessType, CandidateRecord, ProbeRecord


RAW_BYTE_HTTP_STATUS = 0
RAW_BYTE_CONTENT_TYPE = ""


def fetch_pmc_xml_text(candidate: CandidateRecord, timeout: float = 20.0) -> str:
    if not candidate.candidate_xml_url:
        raise ValueError("candidate_xml_url is required for PMC probing")
    with urllib.request.urlopen(candidate.candidate_xml_url, timeout=timeout) as response:
        return response.read().decode("utf-8", errors="replace")


def probe_pmc_candidate(candidate: CandidateRecord) -> ProbeRecord:
    try:
        xml_text = fetch_pmc_xml_text(candidate)
    except Exception as exc:
        return ProbeRecord(
            candidate=candidate,
            access_type=AccessType.UNREADABLE,
            probe_result="pmc_fetch_failed",
            http_status=0,
            content_type="",
            detected_format="pmc_xml",
            body_char_count=0,
            section_count=0,
            reference_count=0,
            validation_passed=False,
            validation_reason=str(exc),
        )

    extraction = extract_pmc_markdown(xml_text, candidate.pmcid or "PMC")
    if extraction is None:
        return ProbeRecord(
            candidate=candidate,
            access_type=AccessType.ABSTRACT_ONLY,
            probe_result="pmc_body_not_validated",
            http_status=200,
            content_type="application/xml",
            detected_format="pmc_xml",
            body_char_count=0,
            section_count=0,
            reference_count=0,
            validation_passed=False,
            validation_reason="xml available but full body validation failed",
        )

    return ProbeRecord(
        candidate=candidate,
        access_type=AccessType.FULLTEXT_MARKDOWN,
        probe_result="pmc_fulltext_validated",
        http_status=200,
        content_type="application/xml",
        detected_format="pmc_xml",
        body_char_count=extraction.body_char_count,
        section_count=extraction.section_count,
        reference_count=extraction.reference_count,
        validation_passed=True,
        validation_reason="pmc xml passed markdown extraction thresholds",
        rendered_markdown=extraction.markdown,
    )


def _detect_binary_format(payload: bytes) -> str:
    prefix = payload[:256].lower()
    if b"<html" in prefix or b"<!doctype html" in prefix or b"<body" in prefix:
        return "html"
    if payload.startswith(b"%PDF-"):
        return "pdf"
    return "unknown"


def _looks_like_real_pdf(payload: bytes) -> bool:
    return (
        payload.startswith(b"%PDF-")
        and len(payload) > 10000
        and b" obj" in payload
        and b"endobj" in payload
        and b"stream" in payload
        and b"endstream" in payload
        and b"trailer" in payload
        and b"%%EOF" in payload
        and b"/Type /Catalog" in payload
        and b"/Type /Pages" in payload
    )


def classify_pdf_bytes(payload: bytes) -> ProbeRecord:
    candidate = CandidateRecord(source="raw_bytes", title="", authors=[])
    detected_format = _detect_binary_format(payload)
    if _looks_like_real_pdf(payload):
        return ProbeRecord(
            candidate=candidate,
            access_type=AccessType.FULLTEXT_PDF,
            probe_result="pdf_valid",
            http_status=RAW_BYTE_HTTP_STATUS,
            content_type=RAW_BYTE_CONTENT_TYPE,
            detected_format=detected_format,
            body_char_count=0,
            section_count=0,
            reference_count=0,
            validation_passed=True,
            validation_reason="pdf structure markers and size threshold",
        )

    return ProbeRecord(
        candidate=candidate,
        access_type=AccessType.UNREADABLE,
        probe_result="pdf_invalid",
        http_status=RAW_BYTE_HTTP_STATUS,
        content_type=RAW_BYTE_CONTENT_TYPE,
        detected_format=detected_format,
        body_char_count=0,
        section_count=0,
        reference_count=0,
        validation_passed=False,
        validation_reason="not a valid pdf payload",
    )
