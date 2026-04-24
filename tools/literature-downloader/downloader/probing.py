from downloader.models import AccessType, CandidateRecord, ProbeRecord


def classify_pdf_bytes(payload: bytes) -> ProbeRecord:
    candidate = CandidateRecord(source="pdf", title="", authors=[])
    if payload.startswith(b"%PDF") and len(payload) > 10000:
        return ProbeRecord(
            candidate=candidate,
            access_type=AccessType.FULLTEXT_PDF,
            probe_result="pdf_valid",
            http_status=200,
            content_type="application/pdf",
            detected_format="pdf",
            body_char_count=0,
            section_count=0,
            reference_count=0,
            validation_passed=True,
            validation_reason="pdf magic bytes and size threshold",
        )

    return ProbeRecord(
        candidate=candidate,
        access_type=AccessType.UNREADABLE,
        probe_result="pdf_invalid",
        http_status=200,
        content_type="text/html",
        detected_format="html",
        body_char_count=0,
        section_count=0,
        reference_count=0,
        validation_passed=False,
        validation_reason="not a valid pdf payload",
    )
