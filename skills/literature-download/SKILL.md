---
name: literature-download
description: Use when the user wants you to download, save locally, collect into a folder, or gather readable full-text papers, articles, studies, 文献, or 论文 for a topic. Trigger whenever the request implies creating local copies in the workspace or a local directory, including phrases like 下载全文, save full text, collect papers locally, or fetch readable papers, even if the user does not mention a database. Do not trigger for generic literature search, reading lists, summarization, citation export, PMID organization, or format conversion alone.
---

# Literature Download

## Overview

Use this skill to download and save as many readable full-text papers as possible for a user-provided topic.

Use it for requests such as:
- "download papers about perioperative osteoporosis treatment and save readable full text"
- "帮我下载围手术期骨质疏松治疗相关全文文献到工作空间"
- "帮我检索并下载糖尿病足治疗的相关论文，尽量要全文"

Do not use it when the user only wants to summarize an already-downloaded paper, extract citations, or convert a specific paper into another format.

## Execution

- Delegate to the canonical downloader entrypoint in `tools/literature-downloader/download_papers.py`.
- Let the downloader choose the topic slug and output layout.
- Prefer readable full text when available instead of metadata-only results.

## Command

Run:

```bash
python3 tools/literature-downloader/download_papers.py "<topic>" --output-dir <workspace-root>
```

## Report Back

- output directory
- strict and broad counts
- access-type counts
- note when only a subset were readable full text
