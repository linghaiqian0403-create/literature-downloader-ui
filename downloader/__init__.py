from pathlib import Path


_CANONICAL_PACKAGE_DIR = (
    Path(__file__).resolve().parent.parent
    / "tools"
    / "literature-downloader"
    / "downloader"
)

__path__ = [str(_CANONICAL_PACKAGE_DIR)]
