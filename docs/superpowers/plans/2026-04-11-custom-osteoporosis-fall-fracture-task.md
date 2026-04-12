# Custom Osteoporosis Fall Fracture Task Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add two reusable task JSON files for the topic `骨质疏松患者摔倒后为什么容易骨折`, one for local preview and one for WeChat draft push.

**Architecture:** Reuse the existing task-file pattern already proven in `tasks/demo-task.json` and `tasks/live-push-task.json`. Keep the change isolated to two new JSON files so the current default tasks remain untouched and the user can choose preview or push directly.

**Tech Stack:** JSON task files, existing WeChat assistant CLI, dotenv-based runtime config.

---

## File Map

- Create: `/workspaces/platform/tasks/osteoporosis-fall-fracture-demo-task.json`
  - Local preview task for the osteoporosis/fall/fracture topic
- Create: `/workspaces/platform/tasks/osteoporosis-fall-fracture-live-push-task.json`
  - WeChat draft push task for the same topic

### Task 1: Create The Local Preview Task File

**Files:**
- Create: `/workspaces/platform/tasks/osteoporosis-fall-fracture-demo-task.json`

- [ ] **Step 1: Read the existing preview task pattern**

Read and match the structure of:

```json
{
  "topic": "腰椎间盘突出术后多久能下地",
  "contentLine": "patient-education",
  "sourceMode": "hybrid",
  "autoPushToWechatDraft": false
}
```

Reference file: `/workspaces/platform/tasks/demo-task.json`

- [ ] **Step 2: Write the new preview task file**

Create `/workspaces/platform/tasks/osteoporosis-fall-fracture-demo-task.json` with exactly this content:

```json
{
  "topic": "骨质疏松患者摔倒后为什么容易骨折",
  "contentLine": "patient-education",
  "sourceMode": "hybrid",
  "autoPushToWechatDraft": false
}
```

- [ ] **Step 3: Validate the JSON file can be parsed**

Run:

```bash
node -e "console.log(JSON.parse(require('fs').readFileSync('/workspaces/platform/tasks/osteoporosis-fall-fracture-demo-task.json', 'utf8')).topic)"
```

Expected output:

```text
骨质疏松患者摔倒后为什么容易骨折
```

- [ ] **Step 4: Commit**

```bash
git add /workspaces/platform/tasks/osteoporosis-fall-fracture-demo-task.json
git commit -m "feat: add osteoporosis preview task"
```

### Task 2: Create The WeChat Push Task File

**Files:**
- Create: `/workspaces/platform/tasks/osteoporosis-fall-fracture-live-push-task.json`

- [ ] **Step 1: Read the existing push task pattern**

Read and match the structure of:

```json
{
  "topic": "腰椎间盘突出术后多久能下地",
  "contentLine": "patient-education",
  "sourceMode": "hybrid",
  "autoPushToWechatDraft": true,
  "coverImagePath": "/workspaces/platform/pic/OK.jpg"
}
```

Reference file: `/workspaces/platform/tasks/live-push-task.json`

- [ ] **Step 2: Write the new push task file**

Create `/workspaces/platform/tasks/osteoporosis-fall-fracture-live-push-task.json` with exactly this content:

```json
{
  "topic": "骨质疏松患者摔倒后为什么容易骨折",
  "contentLine": "patient-education",
  "sourceMode": "hybrid",
  "autoPushToWechatDraft": true,
  "coverImagePath": "/workspaces/platform/pic/OK.jpg"
}
```

- [ ] **Step 3: Validate the JSON file can be parsed**

Run:

```bash
node -e "const data = JSON.parse(require('fs').readFileSync('/workspaces/platform/tasks/osteoporosis-fall-fracture-live-push-task.json', 'utf8')); console.log(JSON.stringify({topic: data.topic, push: data.autoPushToWechatDraft, cover: data.coverImagePath}, null, 2))"
```

Expected output:

```json
{
  "topic": "骨质疏松患者摔倒后为什么容易骨折",
  "push": true,
  "cover": "/workspaces/platform/pic/OK.jpg"
}
```

- [ ] **Step 4: Commit**

```bash
git add /workspaces/platform/tasks/osteoporosis-fall-fracture-live-push-task.json
git commit -m "feat: add osteoporosis wechat push task"
```

### Task 3: Verify Both New Task Files Work With The Existing CLI

**Files:**
- Use: `/workspaces/platform/tasks/osteoporosis-fall-fracture-demo-task.json`
- Use: `/workspaces/platform/tasks/osteoporosis-fall-fracture-live-push-task.json`

- [ ] **Step 1: Run the local preview task**

Run:

```bash
cd /workspaces/platform && DOTENV_CONFIG_PATH="/workspaces/platform/.env" node -r dotenv/config src/wechat-assistant/index.js tasks/osteoporosis-fall-fracture-demo-task.json
```

Expected result:

```text
status: approved
```

- [ ] **Step 2: Confirm the generated draft status is local-only**

Check the JSON output from Step 1 and confirm:

```json
{
  "status": "approved"
}
```

- [ ] **Step 3: Report the push command without forcing a live push during setup**

Document the exact command the user can run later:

```bash
cd /workspaces/platform && DOTENV_CONFIG_PATH="/workspaces/platform/.env" node -r dotenv/config src/wechat-assistant/index.js tasks/osteoporosis-fall-fracture-live-push-task.json
```

- [ ] **Step 4: Commit**

```bash
git add /workspaces/platform/tasks/osteoporosis-fall-fracture-demo-task.json /workspaces/platform/tasks/osteoporosis-fall-fracture-live-push-task.json
git commit -m "feat: add osteoporosis task files"
```

## Self-Review Notes

- Spec coverage: both preview and live task files are covered; existing default tasks remain untouched
- Placeholder scan: no placeholders remain
- Type consistency: field names match the existing task JSON schema exactly (`topic`, `contentLine`, `sourceMode`, `autoPushToWechatDraft`, `coverImagePath`)
