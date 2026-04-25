import re
from pathlib import Path

from downloader.models import AccessType, ProbeRecord


MAX_FILENAME_LENGTH = 180


def _slugify_filename(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "paper"


def _sanitize_identifier(value: str) -> str:
    identifier = re.sub(r"[^A-Za-z0-9]+", "-", value).strip("-")
    return identifier or "record"


def _build_output_path(topic_dir: Path, record: ProbeRecord, suffix: str) -> Path:
    identifier = _sanitize_identifier(
        record.candidate.pmcid or record.candidate.pmid or record.candidate.doi or "record"
    )
    title_slug = _slugify_filename(record.candidate.title)
    max_title_length = max(16, MAX_FILENAME_LENGTH - len(identifier) - len(suffix) - 1)
    title_slug = title_slug[:max_title_length].rstrip("-") or "paper"
    return topic_dir / record.access_type.value / f"{identifier}-{title_slug}{suffix}"


def _require_text_payload(payload: str | bytes) -> str:
    if not isinstance(payload, str):
        raise TypeError("payload must be str for markdown artifacts")
    return payload


def _require_binary_payload(payload: str | bytes) -> bytes:
    if not isinstance(payload, bytes):
        raise TypeError("payload must be bytes for pdf artifacts")
    return payload


def fetch_pmc_markdown_payload(record: ProbeRecord) -> str | None:
    if record.access_type is not AccessType.FULLTEXT_MARKDOWN:
        return None
    return record.rendered_markdown


def save_fetched_artifact(topic_dir: Path, record: ProbeRecord, payload: str | bytes) -> Path:
    if record.access_type is AccessType.FULLTEXT_MARKDOWN:
        output_path = _build_output_path(topic_dir, record, ".md")
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(_require_text_payload(payload))
    elif record.access_type is AccessType.FULLTEXT_PDF:
        output_path = _build_output_path(topic_dir, record, ".pdf")
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_bytes(_require_binary_payload(payload))
    else:
        raise ValueError(f"cannot save artifacts for access type {record.access_type.value}")

    record.saved_path = output_path
    return output_path
