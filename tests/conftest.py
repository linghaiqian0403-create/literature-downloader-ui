from pathlib import Path
import sys


DOWNLOADER_SCRIPTS = Path("/root/.claude/skills/literature-downloader/scripts")

if DOWNLOADER_SCRIPTS.is_dir():
    sys.path.insert(0, str(DOWNLOADER_SCRIPTS))
