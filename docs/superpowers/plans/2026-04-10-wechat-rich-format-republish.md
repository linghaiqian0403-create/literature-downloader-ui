# WeChat Rich Format Republishing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Re-generate and push a new rich-formatted WeChat draft for the validated patient-education topic “腰椎间盘突出术后多久能下地” using the current production pipeline.

**Architecture:** Reuse the existing CLI task flow end to end rather than introducing any new publishing subsystem. Keep changes tightly scoped to a new task fixture plus execution and verification, relying on the already-merged rich renderer, image upload flow, and WeChat draft push path.

**Tech Stack:** Node.js CLI, existing `src/wechat-assistant` pipeline, dotenv-based runtime config, WeChat draft API, JSON task fixtures

---

## File structure

### Existing files to reference

- `docs/superpowers/specs/2026-04-10-wechat-rich-format-republish-design.md` - approved execution design
- `tasks/live-push-task.json` - current real push fixture using the target topic and cover image
- `src/wechat-assistant/index.js` - CLI entry and env validation
- `src/wechat-assistant/pipeline/run-task.js` - generation, rendering, upload, and push orchestration

### Files to create

- `tasks/live-push-rich-format-task.json` - dedicated republish task fixture for the new rich-formatted repush

### Files to modify

- None required by design unless verification uncovers a concrete regression in the already-merged pipeline

---

### Task 1: Create the dedicated republish task fixture

**Files:**
- Create: `tasks/live-push-rich-format-task.json`

- [ ] **Step 1: Write the task fixture file**

Create `tasks/live-push-rich-format-task.json` with:

```json
{
  "topic": "腰椎间盘突出术后多久能下地",
  "contentLine": "patient-education",
  "sourceMode": "hybrid",
  "autoPushToWechatDraft": true,
  "coverImagePath": "/workspaces/platform/pic/OK.jpg"
}
```

- [ ] **Step 2: Verify the file contents**

Run: `node -e "const fs=require('fs'); const task=JSON.parse(fs.readFileSync('tasks/live-push-rich-format-task.json','utf8')); console.log(JSON.stringify(task));"`
Expected: JSON prints with `patient-education`, `autoPushToWechatDraft: true`, and `/workspaces/platform/pic/OK.jpg`.

- [ ] **Step 3: Commit the task fixture**

```bash
git add tasks/live-push-rich-format-task.json
git commit -m "chore: add rich-format republish task"
```

### Task 2: Run the real rich-format republish flow

**Files:**
- Reference: `tasks/live-push-rich-format-task.json`
- Reference: `.env`

- [ ] **Step 1: Verify runtime credentials are present**

Run: `node -e "require('dotenv').config(); const keys=['LLM_API_BASE_URL','LLM_API_KEY','LLM_MODEL','WECHAT_APP_ID','WECHAT_APP_SECRET']; const missing=keys.filter((key)=>!process.env[key]); if (missing.length) { console.error(missing.join(',')); process.exit(1); } console.log('ok');"`
Expected: prints `ok`.

- [ ] **Step 2: Execute the real push command**

Run: `node src/wechat-assistant/index.js tasks/live-push-rich-format-task.json`
Expected: command prints JSON with `status` equal to `pushed` and includes `pushResult.mediaId`.

- [ ] **Step 3: Capture the returned `media_id`**

Run: `node src/wechat-assistant/index.js tasks/live-push-rich-format-task.json > /tmp/live-rich-format-push.json && node -e "const result=require('/tmp/live-rich-format-push.json'); console.log(result.pushResult.mediaId);"`
Expected: prints a non-empty WeChat draft `media_id` string.

### Task 3: Verify the generated draft HTML is the richer formatted variant

**Files:**
- Reference: latest file in `drafts/`

- [ ] **Step 1: Identify the latest generated draft artifact**

Run: `node -e "const fs=require('fs'); const path=require('path'); const dir='drafts'; const files=fs.readdirSync(dir).filter((f)=>f.endsWith('.json')).map((f)=>({file:f,mtime:fs.statSync(path.join(dir,f)).mtimeMs})).sort((a,b)=>b.mtime-a.mtime); console.log(files[0].file);"`
Expected: prints the newest draft JSON filename.

- [ ] **Step 2: Verify rich-format HTML markers**

Run: `node -e "const fs=require('fs'); const path=require('path'); const dir='drafts'; const files=fs.readdirSync(dir).filter((f)=>f.endsWith('.json')).map((f)=>({file:f,mtime:fs.statSync(path.join(dir,f)).mtimeMs})).sort((a,b)=>b.mtime-a.mtime); const draft=JSON.parse(fs.readFileSync(path.join(dir,files[0].file),'utf8')); const html=draft.bodyHtml; const checks=[/<h1 style=/.test(html), /<h2 style=/.test(html), /<ul style=/.test(html), /data-block=\"tipBox\"/.test(html) || /data-block=\"warningBox\"/.test(html) || /data-block=\"ctaBox\"/.test(html)]; console.log(JSON.stringify({file:files[0].file, checks})); if (checks.some((ok)=>!ok)) process.exit(1);"`
Expected: prints the draft filename and `checks` array of all `true` values.

- [ ] **Step 3: Verify the pushed draft persisted push metadata**

Run: `node -e "const fs=require('fs'); const path=require('path'); const dir='drafts'; const files=fs.readdirSync(dir).filter((f)=>f.endsWith('.json')).map((f)=>({file:f,mtime:fs.statSync(path.join(dir,f)).mtimeMs})).sort((a,b)=>b.mtime-a.mtime); const draft=JSON.parse(fs.readFileSync(path.join(dir,files[0].file),'utf8')); console.log(JSON.stringify({status:draft.status,pushResult:draft.pushResult||null},null,2)); if (draft.status!=='pushed' || !draft.pushResult || !draft.pushResult.mediaId) process.exit(1);"`
Expected: prints `status: "pushed"` and a non-empty `pushResult.mediaId`.

### Task 4: Run final verification and summarize the publishing result

**Files:**
- Reference: `publish-logs/`
- Reference: latest `drafts/*.json`

- [ ] **Step 1: Run the full automated test suite after the real push**

Run: `npm test`
Expected: all tests still pass after the live republish run.

- [ ] **Step 2: Verify the latest publish log contains a successful push event**

Run: `node -e "const fs=require('fs'); const path=require('path'); const dir='publish-logs'; const files=fs.readdirSync(dir).filter((f)=>f.endsWith('.log')).sort(); const log=fs.readFileSync(path.join(dir,files[files.length-1]),'utf8'); console.log(/draft pushed to wechat/.test(log) ? 'push-log-found' : 'push-log-missing'); if (!/draft pushed to wechat/.test(log)) process.exit(1);"`
Expected: prints `push-log-found`.

- [ ] **Step 3: Commit the republish task artifact if it changed repository state**

```bash
git add tasks/live-push-rich-format-task.json
git commit -m "chore: add rich-format republish fixture"
```

## Self-review checklist

- Spec coverage: task fixture creation, real CLI run, `media_id` capture, rich `bodyHtml` verification, persisted push metadata, and post-run test verification are all covered
- Placeholder scan: no `TBD`, `TODO`, or vague “verify manually” steps remain
- Type consistency: task file keys stay aligned with the existing publishing pipeline (`topic`, `contentLine`, `sourceMode`, `autoPushToWechatDraft`, `coverImagePath`)

## Implementation notes

- This plan assumes `.env` already exists locally with real LLM and WeChat credentials; do not commit `.env`.
- If the WeChat API rejects the generated payload, stop and capture the exact `errcode`/`errmsg` before changing code.
- If the newest draft file is ambiguous because multiple runs happen close together, use modification time exactly as shown above rather than guessing by filename.
