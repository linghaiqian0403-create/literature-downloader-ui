# WeChat Assistant Troubleshooting

## Overview

Use this runbook when the WeChat assistant cannot fetch a token or push a draft.

## Error: 40164

Symptom:

- `wechat token api error: 40164`

Most likely cause:

- The real outbound IPv4 is not in the WeChat `IP 白名单`.

### What to check first

- Confirm the process can reach `api.weixin.qq.com:443`.
- Confirm the outbound IPv4 used by the Node process, not only an IPv6 result.
- Confirm the whitelist entry was added to the correct WeChat public account backend.

### PowerShell checks

```powershell
(Invoke-RestMethod "https://ipv4.icanhazip.com").Trim()
Test-NetConnection api.weixin.qq.com -Port 443
```

Optional IPv6 check:

```powershell
(Invoke-RestMethod "https://ifconfig.me/ip").Trim()
```

### Recovery steps

1. Add the real outbound IPv4 to the WeChat `IP 白名单`.
2. Wait a few minutes for the whitelist change to apply.
3. Restart the API process.
4. Retry the draft push.

If it still fails, verify whether the request actually comes from Docker, WSL, or another host, and confirm the network path did not change during debugging.

If it still fails after that, compare the live egress IP seen by the running process with the IP currently whitelisted in WeChat, then retry from the same runtime that will handle production pushes.

## Direct mode vs proxy mode

### 直连模式

When `WECHAT_API_BASE_URL` is empty, the project calls `https://api.weixin.qq.com` directly. The whitelist must contain the outbound IPv4 of the machine running the Node process.

### 代理模式

When `WECHAT_API_BASE_URL` points to a proxy and the WeChat requests actually flow through that proxy, the whitelist must contain the proxy server outbound IPv4.

Notes:

- Having a cloud Nginx server is not enough by itself.
- If requests still go straight to `api.weixin.qq.com`, the deployment is still in direct mode.

## Longer-term stability

- Keep one documented owner for the WeChat `IP 白名单` and update it whenever the deployment host changes.
- Prefer a stable egress path for production pushes so the outbound IPv4 does not drift between restarts or host moves.
- Re-check `WECHAT_API_BASE_URL` and the actual request path after infra changes, proxy changes, or container moves.

## Security note

If `WECHAT_APP_SECRET` or access tokens were exposed during troubleshooting, rotate the secret, clear cached tokens, and restart the process.
