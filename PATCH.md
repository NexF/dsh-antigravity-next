# dsh-antigravity（本地补丁版）

从 npm `dsh-antigravity@0.0.9` 拉下来打的本地补丁包，包含两部分改动：
1. **远程网页版登录**（`0.0.9-local.1`）
2. **Antigravity 2.x / Gemini 4 & Claude 5.5 适配与 Bug 修复**（`0.0.9-local.2`）

## `0.0.9-local.2` 补了什么

**服务端 `lib/index.js`**

- **升级默认 `User-Agent`**：从 `antigravity/1.15.8` 更新为 `antigravity/hub/2.23.1`（仍可通过 `ANTIGRAVITY_USER_AGENT` 覆盖），解锁新版模型目录（Gemini 4 Neon / Carbon / Hydrogen、Claude Opus/Sonnet 5.5）及完整 Gemini + 3P 额度分组。
- **修复默认端点与兜底端点**：主端点改为 `https://daily-cloudcode-pa.googleapis.com`（原 `cloudcode-pa.googleapis.com` 流式对话返回 429，原 `daily-cloudcode-pa.sandbox.googleapis.com` 返回 403），`https://cloudcode-pa.googleapis.com` 作为备用。
- **动态解析 `groupedModels` 与 `agentModelSorts`**：
  - 按服务端 `groupedModels` 将 `low / medium / high / xhigh` 变体折叠为单个模型并记录 `effortModels` 映射，按用户选择的思考强度精确路由到对应 runtime model ID；
  - 去除会把 `claude-opus-5-5` / `claude-sonnet-5-5` 吞并成 4.6 的宽泛正则匹配，去除在拉到实时列表后仍强行塞入失效静态模型的行为，并过滤重定向到新版的旧版别名（如 `gemini-2.5-flash*` → `Gemini 3.5 Flash Lite`）；
  - 直接采用服务端返回的 `maxTokens`（contextWindow）、`maxOutputTokens`、`supportsImages`、`supportsThinking`（如 Gemini 4 支持 262144 输出、Claude 5.5 支持 1M 上下文 / 128000 输出、纯图像模型不再误标 thinking）。
- **修复思考参数、请求头与多轮工具调用回放**：
  - 过滤 `attributionHeaders()` 中的 `user-agent`（并将其置于 `antigravityHeaders` 之前），避免 DSH 默认的 `deepseek-harness/...` 覆盖 `antigravity/hub/2.23.1` 导致流式请求被服务端返回 429；
  - 清理旧版 `systemInstruction` 中触发服务端 429 的拼接文案（`"You are pair programming..."` 与 `[ignore]...[/ignore]` 包装），保留标准 Antigravity 身份声明及 DSH 系统提示词；
  - 对后缀已含思考强度的模型（`-(low|medium|high|xhigh)` 及 `gemini-4-hydrogen-sonar`）仅传 `{ includeThoughts: true }`，避免旧版 `thinkingBudget` 冲突；
  - 为 `gemini-4-*` 开启 `functionCall`/`functionResponse` 的 `id` 透传；
  - 修复 `assistantParts` 丢弃 `textSignature` 和空文本 `thinkingSignature` 的问题，并避免流式响应尾部空 `text` chunk 生成空文本块；
  - `normalizeCustomToolSchema` 为缺少 `properties` 的 `object` schema 补 `{}`。
- **修复首次拉取默认启用逻辑 & 退出刷新**：修复 `isFirstTime` 恒为 `false` 的 bug；退出登录时触发 `llm/adapters-updated`。

**前端 `lib/client.js`**

- 同步新版模型排序（支持 `sortOrder` 及 Neon / Carbon / Hydrogen / Opus / Sonnet 排序）、显示上下文窗口大小（如 `1M ctx`）、支持 `ULTRA` 计划徽章；
- 增加 `[data-ds-dark-theme]` 深色模式样式适配；
- 注册 `settings.section.icon` 官方槽位并移除每 300ms 轮询 DOM 的 `setInterval`。

---

## 为什么需要远程登录（`0.0.9-local.1`）

上游的 OAuth 走 Google 的 installed-app 回环规范（源码里 `resolveCallbackHost` / `redirectUri`）：

- `redirect_uri = http://localhost:51121/oauth-callback`
- 回调 HTTP server 只绑 `127.0.0.1`（写 LAN IP 会抛 `Unsafe ANTIGRAVITY_CALLBACK_HOST`）

所以 dsh 跑在服务器上、浏览器在另一台机器时，Google 会把浏览器跳到你自己的 `localhost:51121`，
那里没有服务，页面直接打不开，流程 5 分钟后超时。UI 里对此没有任何提示。

## 补了什么

**服务端 `lib/index.js`**

- `beginWebLogin(store, { manual })`：`manual: true` 时不监听回环，只生成授权链接，
  把 PKCE `verifier` / `state` / `callbackUrl` 留在 flow 上，TTL 15 分钟。
  自动模式（不带参数）行为与上游一致，仍然绑 `127.0.0.1:51121`；两种模式都会保存 PKCE 材料，
  所以哪怕点了普通「登录」，也能改用粘贴回调收尾。
- 新增 `POST /antigravity/api/complete`，body `{ callbackUrl }`（或 `{ url }` / `{ code }`）：
  解析地址栏那条 URL → 校验 `state` → 用留存的 verifier 做 code→token 交换 → 落盘凭证。
  失败时流程保持 `pending`，可拿正确链接重试。
- 自动流程的 `catch` 加了 `if (flow.status === "pending")` 守卫，避免 5 分钟超时的
  「OAuth callback timed out」把粘贴路径已经成功的状态盖掉。
- `getWebLoginStatus()` 多返回 `manual` / `expiresAt`。

**前端 `lib/client.js`**

- 账号卡片下方新增「远程登录」卡片（仅未登录时显示）：`生成登录链接` → 新标签页授权 →
  把地址栏 URL 粘进输入框 → `提交回调链接`。中英双语文案、`dsha-remote-input` 样式。

**`package.json`**

- `peerDependencies` 从 `^0.1.5-rc.1` 放宽到 `>=0.1.5-rc.1 <0.3.0`：上游声明的
  `dsh.compatibility.dsh` 本来就是 `>=0.1.5-rc.1 <0.3.0`，peer 范围是漏改的，卡在 0.2.2-rc.1 上装不进来。
- `version` 改成 `0.0.9-local.1`，便于辨认。

## 怎么被用起来

如果 profile 里通过 `link:` 依赖挂载本地仓库，直接改这里并重启 DSH 即可生效：

```
$DSH_HOME/profiles/web/package.json
  "dsh-antigravity": "link:<path-to-this-repo>"
  dsh.profile.bundles: [..., "dsh-antigravity"]
```

如果使用 `link:` 依赖且位于 profile 目录之外，`node_modules/` 里的 `@deepseek-ai/dsh-*` 与 `undici` 需要能解析到宿主 DSH 的依赖目录，否则会报 `ERR_MODULE_NOT_FOUND`。

## 上游参考补丁

仓库中保留了最初针对上游 `0.0.9` 的 `remote-login.patch`（`-p1`，仅包含远程登录部分），仅供对照参考。
