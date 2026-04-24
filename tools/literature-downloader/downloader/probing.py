from downloader.models import AccessType, CandidateRecord, ProbeRecord


RAW_BYTE_HTTP_STATUS = 0
RAW_BYTE_CONTENT_TYPE = ""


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
