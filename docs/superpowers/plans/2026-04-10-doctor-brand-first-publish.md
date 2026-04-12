# Doctor Brand First Publish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generate and push the first real doctor-brand WeChat draft for the topic “很多患者以为恢复快就代表手术更成功，但我更关注的是这3件事” using the already-merged doctor-brand template enhancements.

**Architecture:** Reuse the existing live publishing path with a dedicated doctor-brand task fixture rather than adding any new runtime features. The work is mostly operational: create a precise task input, run the CLI against real credentials, verify the returned `media_id`, and confirm the saved `bodyHtml` contains the new doctor-brand module markers and styles.

**Tech Stack:** Node.js CLI, existing `src/wechat-assistant` pipeline, dotenv runtime config, WeChat draft API, JSON task fixtures

---

## File structure

### Existing files to reference

- `docs/superpowers/specs/2026-04-10-doctor-brand-first-publish-design.md` - approved publish design
- `tasks/live-push-task.json` - existing patient-education real push fixture
- `src/wechat-assistant/index.js` - CLI entrypoint and env validation
- `src/wechat-assistant/pipeline/run-task.js` - generation, rendering, upload, and push orchestration
- `src/wechat-assistant/pipeline/wechat-block-rules.js` - doctor-brand semantic upgrades
- `src/wechat-assistant/pipeline/wechat-block-renderer.js` - doctor-brand module rendering

### Files to create

- `tasks/live-push-doctor-brand-task.json` - dedicated doctor-brand publish fixture for the first real doctor-brand push

### Files to modify

- None required by design unless verification uncovers a concrete regression in the already-merged pipeline

---

### Task 1: Create the dedicated doctor-brand live publish fixture

**Files:**
- Create: `tasks/live-push-doctor-brand-task.json`

- [ ] **Step 1: Write the doctor-brand task fixture**

Create `tasks/live-push-doctor-brand-task.json` with:

```json
{
  "topic": "很多患者以为恢复快就代表手术更成功，但我更关注的是这3件事",
  "contentLine": "doctor-brand",
  "sourceMode": "hybrid",
  "autoPushToWechatDraft": true,
  "coverImagePath": "/workspaces/platform/pic/OK.jpg"
}
```

- [ ] **Step 2: Verify the fixture content**

Run: `node -e "const fs=require('fs'); const task=JSON.parse(fs.readFileSync('tasks/live-push-doctor-brand-task.json','utf8')); console.log(JSON.stringify(task));"`
Expected: JSON prints with `contentLine: "doctor-brand"`, the exact topic text, `autoPushToWechatDraft: true`, and the cover image path.

- [ ] **Step 3: Commit the doctor-brand fixture**

```bash
git add tasks/live-push-doctor-brand-task.json
git commit -m "chore: add doctor brand publish task"
```

### Task 2: Run the real doctor-brand publish flow

**Files:**
- Reference: `tasks/live-push-doctor-brand-task.json`
- Reference: `.env`

- [ ] **Step 1: Verify runtime credentials are available**

Run: `node -e "require('dotenv').config(); const keys=['LLM_API_BASE_URL','LLM_API_KEY','LLM_MODEL','WECHAT_APP_ID','WECHAT_APP_SECRET']; const missing=keys.filter((key)=>!process.env[key]); if (missing.length) { console.error(missing.join(',')); process.exit(1); } console.log('ok');"`
Expected: prints `ok`.

- [ ] **Step 2: Execute the real doctor-brand push command**

Run: `node src/wechat-assistant/index.js tasks/live-push-doctor-brand-task.json`
Expected: command prints JSON with `status` equal to `pushed` and includes `pushResult.mediaId`.

- [ ] **Step 3: Capture the returned `media_id` as a standalone artifact**

Run: `node src/wechat-assistant/index.js tasks/live-push-doctor-brand-task.json > /tmp/live-doctor-brand-push.json && node -e "const fs=require('fs'); const text=fs.readFileSync('/tmp/live-doctor-brand-push.json','utf8'); const start=text.indexOf('\n{\n  \"status\"'); if (start === -1) throw new Error('main-json-not-found'); const payload=text.slice(start + 1); fs.writeFileSync('/tmp/live-doctor-brand-push.clean.json', payload); const result=JSON.parse(payload); fs.writeFileSync('/tmp/live-doctor-brand-media-id.txt', result.pushResult.mediaId + '\n'); console.log(result.pushResult.mediaId);"`
Expected: prints a non-empty WeChat draft `media_id` string and writes it to `/tmp/live-doctor-brand-media-id.txt`.

### Task 3: Verify the saved draft uses doctor-brand modules and styling

**Files:**
- Reference: latest file in `drafts/`

- [ ] **Step 1: Identify the latest generated draft artifact**

Run: `node -e "const fs=require('fs'); const path=require('path'); const dir='drafts'; const files=fs.readdirSync(dir).filter((f)=>f.endsWith('.json')).map((f)=>({file:f,mtime:fs.statSync(path.join(dir,f)).mtimeMs})).sort((a,b)=>b.mtime-a.mtime); console.log(files[0].file);"`
Expected: prints the newest draft JSON filename.

- [ ] **Step 2: Verify doctor-brand module markers exist in `bodyHtml`**

Run: `node -e "const fs=require('fs'); const path=require('path'); const dir='drafts'; const files=fs.readdirSync(dir).filter((f)=>f.endsWith('.json')).map((f)=>({file:f,mtime:fs.statSync(path.join(dir,f)).mtimeMs})).sort((a,b)=>b.mtime-a.mtime); const draft=JSON.parse(fs.readFileSync(path.join(dir,files[0].file),'utf8')); const html=draft.bodyHtml; const checks=[/data-block=\"opinionLeadBox\"/.test(html), /data-block=\"clinicalObservationBox\"/.test(html), /data-block=\"professionalJudgmentBox\"/.test(html), /data-block=\"expertReminderBox\"/.test(html)]; console.log(JSON.stringify({file:files[0].file, checks})); if (checks.some((ok)=>!ok)) process.exit(1);"`
Expected: prints the draft filename and `checks` array with all `true` values.

- [ ] **Step 3: Verify doctor-brand visual styling is present**

Run: `node -e "const fs=require('fs'); const path=require('path'); const dir='drafts'; const files=fs.readdirSync(dir).filter((f)=>f.endsWith('.json')).map((f)=>({file:f,mtime:fs.statSync(path.join(dir,f)).mtimeMs})).sort((a,b)=>b.mtime-a.mtime); const draft=JSON.parse(fs.readFileSync(path.join(dir,files[0].file),'utf8')); const html=draft.bodyHtml; const checks=[/border-left: 4px solid #0f766e/.test(html), /background: #eef6f5/.test(html)]; console.log(JSON.stringify({file:files[0].file, checks})); if (checks.some((ok)=>!ok)) process.exit(1);"`
Expected: prints the draft filename and style checks with all `true` values.

### Task 4: Final verification and commit of the publish fixture

**Files:**
- Reference: `publish-logs/`
- Reference: `tasks/live-push-doctor-brand-task.json`

- [ ] **Step 1: Run the full test suite after the live publish**

Run: `npm test`
Expected: all tests still pass after the doctor-brand live push.

- [ ] **Step 2: Verify the latest publish log contains a successful WeChat push event**

Run: `node -e "const fs=require('fs'); const path=require('path'); const dir='publish-logs'; const files=fs.readdirSync(dir).filter((f)=>f.endsWith('.log')).sort(); const log=fs.readFileSync(path.join(dir,files[files.length-1]),'utf8'); console.log(/draft pushed to wechat/.test(log) ? 'push-log-found' : 'push-log-missing'); if (!/draft pushed to wechat/.test(log)) process.exit(1);"`
Expected: prints `push-log-found`.

- [ ] **Step 3: Commit the doctor-brand publish fixture**

```bash
git add tasks/live-push-doctor-brand-task.json
git commit -m "chore: add doctor brand publish fixture"
```

## Self-review checklist

- Spec coverage: doctor-brand fixture creation, real push execution, `media_id` capture, doctor-brand `bodyHtml` verification, style verification, and post-run regression checks are all explicitly covered
- Placeholder scan: no `TBD`, `TODO`, or vague manual-only verification steps remain
- Type consistency: the task fixture keys stay aligned with the existing publishing pipeline (`topic`, `contentLine`, `sourceMode`, `autoPushToWechatDraft`, `coverImagePath`)

## Implementation notes

- This plan assumes `.env` already exists locally with valid live credentials and must not be committed.
- If the WeChat API rejects the doctor-brand draft, capture the exact `errcode`/`errmsg` before making any code changes.
- If the LLM endpoint returns a transient 500 during the live run, retry the exact same command once before treating it as a code problem.
