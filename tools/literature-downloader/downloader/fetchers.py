import re
from pathlib import Path

from downloader.models import AccessType, ProbeRecord


def _slugify_filename(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "paper"


def _build_output_path(topic_dir: Path, record: ProbeRecord, suffix: str) -> Path:
    identifier = record.candidate.pmcid or record.candidate.pmid or record.candidate.doi or "record"
    title_slug = _slugify_filename(record.candidate.title)
    return topic_dir / record.access_type.value / f"{identifier}-{title_slug}{suffix}"


def save_fetched_artifact(topic_dir: Path, record: ProbeRecord, payload: str | bytes) -> Path:
    if record.access_type is AccessType.FULLTEXT_MARKDOWN:
        output_path = _build_output_path(topic_dir, record, ".md")
        output_path.write_text(payload)
    elif record.access_type is AccessType.FULLTEXT_PDF:
        output_path = _build_output_path(topic_dir, record, ".pdf")
        output_path.write_bytes(payload)
    else:
        raise ValueError(f"cannot save artifacts for access type {record.access_type.value}")

    record.saved_path = output_path
    return output_path
