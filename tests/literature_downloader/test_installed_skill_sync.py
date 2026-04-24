import importlib.util
from pathlib import Path


INSTALLED_SKILL_DIR = Path("/root/.claude/skills/literature-downloader")
CHECKOUT_ROOT = Path(__file__).resolve().parents[2]
CHECKOUT_ENTRYPOINT = CHECKOUT_ROOT / "tools/literature-downloader/download_papers.py"
WRAPPER_PATH = INSTALLED_SKILL_DIR / "scripts" / "download_papers.py"


def load_wrapper_module():
    spec = importlib.util.spec_from_file_location("installed_literature_downloader", WRAPPER_PATH)
    assert spec is not None
    assert spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_installed_skill_sync_test_is_path_agnostic():
    source_text = Path(__file__).read_text()
    forbidden_path_fragment = "/".join([
        "workspaces",
        "platform",
        ".worktrees",
        "literature-downloader-redesign",
    ])

    assert forbidden_path_fragment not in source_text


def test_installed_wrapper_targets_stable_workspace_entrypoint_first():
    wrapper_text = WRAPPER_PATH.read_text()

    assert "/workspaces/platform/.worktrees/" not in wrapper_text


def test_installed_wrapper_resolves_canonical_script_from_current_checkout():
    wrapper = load_wrapper_module()

    assert wrapper.resolve_canonical_script(CHECKOUT_ROOT) == CHECKOUT_ENTRYPOINT


def test_installed_skill_docs_describe_stable_entrypoints_and_sync_strategy():
    skill_text = (INSTALLED_SKILL_DIR / "SKILL.md").read_text()

    assert "python3 /root/.claude/skills/literature-downloader/scripts/download_papers.py" in skill_text
    assert "python3 tools/literature-downloader/download_papers.py" in skill_text
    assert "synced deployment target" in skill_text
    assert "/workspaces/platform/.worktrees/" not in skill_text
