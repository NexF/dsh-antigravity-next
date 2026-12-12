# dsh-antigravity-next

<p align="center">
  <img src="./assets/images/chat-model-picker.png" alt="dsh-antigravity-next" width="100%" />
</p>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="license" /></a>
</p>

[English](./README.md) | 简体中文

适用于 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的 Google Antigravity / Cloud Code Assist 模型提供商插件，基于长时间未更新的上游 [LiZhenNet/dsh-antigravity](https://github.com/LiZhenNet/dsh-antigravity)（`0.0.9`）修复并持续维护，现已支持 Antigravity 2.x、**Gemini 4**、**Claude 5.5** 与远程网页版登录。

这是一个 DSH Web 插件（包名仍保持 `dsh-antigravity` 以无缝替换）。它在 provider 路由 `agy` 下注册 DSH `LlmAdapter`，OAuth 凭证存储于 DSH home 目录下，直接与 Cloud Code Assist 流式 API 通信，并且 Web 设置页面完整支持中英文双语国际化（i18n）。

> 非官方集成。本项目与 Google 无关，亦未获得 Google 认可。请仅在您有权访问的账号和服务中使用。

---

## 相比上游 `0.0.9` 的修复与新增

- **Antigravity 2.x 协议与端点兼容**：
  - 将默认 `User-Agent` 更新为 `antigravity/hub/2.23.1`（仍可通过 `ANTIGRAVITY_USER_AGENT` 覆盖），解锁完整的 Gemini 4 / Claude 5.5 模型目录与双配额分组。
  - 将主 API 端点切换为 `https://daily-cloudcode-pa.googleapis.com`（原端点会直接 429 / 403），`https://cloudcode-pa.googleapis.com` 作为备用。
  - 修复触发上游流式请求 `429 RESOURCE_EXHAUSTED` 的请求头覆盖（DSH `user-agent` 覆盖）与旧版 `systemInstruction` 拼接问题。
- **动态模型发现与精确路由（Gemini 4 / Claude 5.5）**：
  - 自动解析服务端 `groupedModels` 与 `agentModelSorts`，将 `low / medium / high / xhigh` 思考变体折叠为单个模型，并按用户选择的思考强度精确映射到对应运行时模型 ID（`effortModels`）。
  - 直接采用服务端下发的 `contextWindow`（`maxTokens`）、`maxOutputTokens`（Gemini 4 为 `262144`，Claude 5.5 为 `128000`）、`supportsImages` 与 `supportsThinking` 能力信息。
  - 完善 Gemini 4 多轮工具调用的 `functionCall.id` 与 `thoughtSignature` 回放，防止多轮 tool loop 断链或产生空文本块。
- **远程网页版登录（Remote Sign-In）**：
  - 针对 DSH 部署在服务器、浏览器在另一台电脑的场景，新增「远程登录」面板：完成 Google 授权后，直接把浏览器地址栏跳转到 `localhost:51121` 的完整回调 URL 粘贴回来即可完成 PKCE 登录。
- **OpenAI 兼容接口（多账户 · 用量与计费）**：
  - 直接在 DSH Web 端口暴露 `/antigravity/v1/models` 与 `/antigravity/v1/chat/completions`（支持流式/非流式、工具调用与多轮 `thoughtSignature` 自动回放、思考流 `reasoning_content`、Base64 图片）。
  - 严格限制仅可查看和调用设置页里勾选的模型。
  - 支持创建多个独立 API Key 账户（`sk-agy-...`），每个 Key 独立鉴权、启停、设置 USD 预算上限、按模型记录请求数 / Token 明细 / 估算费用，支持自定义模型单价表。
- **设置页面与交互优化**：
  - 适配 DSH 深色主题（`[data-ds-dark-theme]`），支持 `ULTRA` 订阅徽章、模型上下文窗口显示，并接入官方 `settings.section.icon` 图标槽位。

---

## 安装到 DSH Web

### 方式一：直接从 GitHub 安装（推荐）

```sh
dsh plugin --profile web add github:NexF/dsh-antigravity-next
```

### 方式二：本地克隆后挂载

```sh
git clone https://github.com/NexF/dsh-antigravity-next.git
cd dsh-antigravity-next
dsh plugin --profile web add .
```

### 方式三：通过本地 Release 包安装

```sh
npm run pack:dist
dsh plugin --profile web add ./dist/dsh-antigravity-0.1.0.tgz
```

该 package 声明了 DSH bundle patch，安装后会自动挂载 host 插件与浏览器设置页面。

如果您的 DSH 版本暂不支持 `dsh plugin add`，可手动复制到 Web profile：

```sh
cp -R dsh-antigravity-next "$DSH_HOME/profiles/web/node_modules/dsh-antigravity"
```

然后在 profile 的 `cordis.patch.yml` 中添加该插件：

```yaml
- insert:
    - id: dsh-antigravity
      name: dsh-antigravity
```

重启 DSH：

```sh
dsh web
```

---

## 登录与授权

### 本机浏览器登录

打开 **设置（Settings）> Antigravity** 并点击 **登录（Sign in）**。设置页面会在 `http://localhost:51121/oauth-callback` 监听 Google OAuth 回调，并在登录完成后自动刷新配额（Quota）。

![Antigravity Settings - 未登录](./assets/images/settings-not-signed-in.png)

### 远程浏览器登录（DSH 运行在服务器上）

打开 **设置 > Antigravity** 的 **远程登录** 卡片，点击 **生成登录链接**。在新标签页完成 Google 授权后，浏览器会停在打不开的 `http://localhost:51121/oauth-callback?state=...&code=...` 页面；把地址栏那一整条链接复制并粘进输入框，点击 **提交回调链接** 即可完成登录。

### 终端命令行登录

如果 Web 服务无法自动唤起浏览器，也可以在同机器终端运行命令行登录助手：

```sh
node "$DSH_HOME/profiles/web/node_modules/dsh-antigravity/bin/antigravity-login.mjs"
```

登录成功后，设置页面将展示账号信息、按模型分组的实时配额进度条、重置倒计时以及模型选择器：

- **Gemini Models** —— Gemini 4 / Gemini 3 变体共享同一个配额池（绿色进度条）。
- **Claude and GPT models** —— Claude Opus / Sonnet 共享独立的 3P 配额池（青色进度条）。

每个分组均展示 **5 小时限额**（平滑短期突发用量）与 **每周限额**（绑定至订阅级别，如 Google AI Pro / Ultra），并配有实时重置倒计时。

![Antigravity Settings - 已登录](./assets/images/settings-signed-in.png)

凭证存储路径：

```text
$DSH_HOME/storages/antigravity-oauth.json
```

> 请妥善保管该文件，其中包含 access token 与 refresh token。

---

## 代理设置

在 **设置 > Antigravity > 代理设置** 中可启用独立代理，并填写本机 HTTP 代理端口（默认 `7890`）。启用后，插件会把 Google OAuth token、账号信息、配额、模型发现和对话流请求发送到 `http://127.0.0.1:<端口>`，无需重启即可对后续请求生效。

设置页的 **测试连接** 会通过当前输入的端口访问 Google OAuth 服务，并显示 HTTP 状态与耗时。该功能仅支持本机 HTTP/HTTPS CONNECT 代理，不支持 SOCKS 端口。浏览器中的 Google 授权页仍使用浏览器/系统代理。

代理配置保存在：

```text
$DSH_HOME/storages/antigravity-proxy.json
```

---

## OpenAI 兼容接口（外部 API 接入与计费）

在 **设置 > Antigravity > OpenAI 兼容接口（多账户 · 用量与计费）** 中开启总开关并生成 API Key 后，即可直接通过 DSH 的 Web 端口（默认 `13080`）对外提供标准 OpenAI 接口：

- **Base URL**：`http://<你的DSH地址>:13080/antigravity/v1`
- **支持端点**：
  - `GET /antigravity/v1/models` —— 仅返回设置页中已勾选的模型；
  - `POST /antigravity/v1/chat/completions` —— 支持流式（`stream: true`）与非流式、`tools` 多轮工具调用、`reasoning_effort`（也兼容 `<模型名>-low/-medium/-high/-xhigh` 后缀）、`stream_options.include_usage` 及 Base64 `image_url`。
- **多账户、用量与计费统计**：
  - 可生成多个带名称和备注的 API Key（`sk-agy-...`），支持单独启用/禁用、轮换 Key、设置可选的 USD 预算上限（超额自动拦截）；
  - 实时按 Key、按模型统计请求数（成功/失败）、输入/缓存/输出/思考 Token 与估算费用，数据持久化保存在 `$DSH_HOME/storages/antigravity-openai.json`，并可在设置页自定义各模型单价（USD / 1M Tokens）。

调用示例：

```sh
curl http://127.0.0.1:13080/antigravity/v1/chat/completions \
  -H "Authorization: Bearer sk-agy-..." \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gemini-4-neon",
    "reasoning_effort": "high",
    "messages": [{"role": "user", "content": "你好"}]
  }'
```

---

## 模型列表

登录后，在 DSH 模型选择器中选择 **Antigravity** 提供商。您可以在 **设置 > Antigravity** 的模型选择器中按需勾选或关闭单个模型（已勾选的模型将自动置顶展示），每个模型副标题均会显示其上下文窗口、图像/推理支持及实时可用额度百分比。

实测动态下发模型列表（通过 `fetchAvailableModels` 实时获取）：

| 模型 ID | 名称 | 额度池 |
|---|---|---|
| `gemini-4-neon` | Gemini 4 Neon | Gemini |
| `gemini-4-carbon` | Gemini 4 Carbon | Gemini |
| `gemini-4-hydrogen` | Gemini 4 Hydrogen | Gemini |
| `gemini-4-hydrogen-sonar` | Gemini 4 Hydrogen Sonar | Gemini |
| `gemini-3.8-flash-tiered` | Gemini 3.8 Flash | Gemini |
| `gemini-3.5-flash-lite` | Gemini 3.5 Flash Lite | Gemini |
| `gemini-3.1-flash-lite` | Gemini 3.1 Flash Lite | Gemini |
| `gemini-3.1-flash-image` | Gemini 3.1 Flash Image | Gemini |
| `gemini-3-flash` | Gemini 3 Flash | Gemini |
| `gemini-nano-banana-3` | Nano Banana 3 | Gemini |
| `claude-opus-5-5` | Claude Opus 5.5 | Claude & GPT (3P) |
| `claude-sonnet-5-5` | Claude Sonnet 5.5 | Claude & GPT (3P) |

同一额度池内的模型共享 5 小时与每周额度。额度按 Token 成本比例扣除，因此较重的大模型（如 Claude Opus）消耗额度速度会快于轻量模型。

对于支持推理的模型，Gemini 4 默认采用 `high` 强度（其他模型默认 `medium` 或 `high`），显式请求上游返回 thoughts，并把流中的 thoughts 映射为 DSH `reasoning` 内容块；仍可在模型选择器中随时调整推理等级。

---

## 许可证

[MIT](./LICENSE) —— 原始上游项目来自 [LiZhenNet/dsh-antigravity](https://github.com/LiZhenNet/dsh-antigravity)。
