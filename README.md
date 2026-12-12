# dsh-antigravity-next

<p align="center">
  <img src="./assets/images/chat-model-picker.png" alt="dsh-antigravity-next" width="100%" />
</p>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="license" /></a>
</p>

English | [简体中文](./README.zh.md)

Google Antigravity / Cloud Code Assist model provider for
[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness), maintained as a drop-in continuation of [LiZhenNet/dsh-antigravity](https://github.com/LiZhenNet/dsh-antigravity) (`0.0.9`) with Antigravity 2.x, **Gemini 4**, **Claude 5.5**, and remote web sign-in support.

This is a DSH Web plugin (`dsh-antigravity`). It registers a DSH `LlmAdapter`
under provider route `agy`, stores OAuth credentials under DSH home,
talks to the Cloud Code Assist streaming API directly, and provides full bilingual (English & Simplified Chinese) i18n support in the Web settings page.

> Unofficial integration. This project is not affiliated with or endorsed by
> Google. Use it only with accounts and services you are authorized to access.

## What's Fixed & Added vs Upstream `0.0.9`

- **Antigravity 2.x client & endpoint compatibility**:
  - Updated default `User-Agent` to `antigravity/hub/2.23.1` (overridable via `ANTIGRAVITY_USER_AGENT`) so upstream returns the full Gemini 4 / Claude 5.5 catalog and both quota pools.
  - Switched primary API endpoint to `https://daily-cloudcode-pa.googleapis.com` with `https://cloudcode-pa.googleapis.com` as fallback.
  - Fixed header and `systemInstruction` payload triggers that caused upstream `429 RESOURCE_EXHAUSTED` errors on streaming chat requests.
- **Dynamic Gemini 4 & Claude 5.5 discovery and routing**:
  - Collapses upstream `groupedModels` thinking tiers (`low`, `medium`, `high`, `xhigh`) into clean entries with exact `effortModels` routing and `agentModelSorts` ordering.
  - Uses live `contextWindow` (`maxTokens`), `maxOutputTokens` (`262144` for Gemini 4, `128000` for Claude 5.5), `supportsImages`, and `supportsThinking` metadata directly from `fetchAvailableModels`.
  - Properly handles multi-turn `thoughtSignature` + `functionCall.id` replay for Gemini 4 tool calling.
- **Remote Web Sign-In**:
  - Added a **Remote sign-in** card in **Settings > Antigravity** for headless/remote DSH servers where Google redirects to `localhost:51121` on the user's own browser machine — paste the redirected URL back to complete OAuth PKCE token exchange.
- **OpenAI-Compatible API Gateway (`/antigravity/v1`)**:
  - Exposes `GET /antigravity/v1/models` and `POST /antigravity/v1/chat/completions` (streaming & non-streaming, tools + multi-turn `thoughtSignature` replay, reasoning, base64 images) directly on the DSH Web port.
  - Restricted strictly to models checked in **Settings > Antigravity > Model Selector**.
  - Built-in multi-account API keys (`sk-agy-...`) with per-key enable/disable, optional USD budget caps, per-model request/token usage stats, and configurable USD / 1M token billing rates.
- **Settings UI polish**:
  - Dark-theme support (`[data-ds-dark-theme]`), `ULTRA` plan badge, context window labels in the model selector, and native `settings.section.icon` slot registration.

## Install into DSH Web

### Option 1: Direct from GitHub (Recommended)

```sh
dsh plugin --profile web add github:NexF/dsh-antigravity-next
```

### Option 2: Link Local Clone (For Development)

```sh
git clone https://github.com/NexF/dsh-antigravity-next.git
cd dsh-antigravity-next
dsh plugin --profile web add .
```

### Option 3: From Local Release Tarball

```sh
npm run pack:dist
dsh plugin --profile web add ./dist/dsh-antigravity-0.1.0.tgz
```

The package declares a DSH bundle patch, so installation automatically mounts
the host plugin and browser settings page.

If your DSH version does not support `dsh plugin add`, copy the package into
the Web profile manually:

```sh
cp -R dsh-antigravity-next "$DSH_HOME/profiles/web/node_modules/dsh-antigravity"
```

Then add the plugin to the profile `cordis.patch.yml`:

```yaml
- insert:
    - id: dsh-antigravity
      name: dsh-antigravity
```

Restart DSH:

```sh
dsh web
```

## Login

### Local browser (same machine as DSH)

Open **Settings > Antigravity** and click **Sign in**. The settings page starts
Google OAuth on `http://localhost:51121/oauth-callback` and refreshes quota after login completes.

![Antigravity Settings - Not Signed In](./assets/images/settings-not-signed-in.png)

### Remote browser (DSH running on a server)

Open **Settings > Antigravity**, expand **Remote sign-in**, and click **Generate sign-in link**. Complete Google consent in the new tab; when your browser lands on the unreachable `http://localhost:51121/oauth-callback?state=...&code=...` page, copy the full address bar URL, paste it back into the input box, and click **Submit callback URL**.

### Terminal helper

If the Web service cannot open a browser, run the terminal helper on the same machine:

```sh
node "$DSH_HOME/profiles/web/node_modules/dsh-antigravity/bin/antigravity-login.mjs"
```

After login, the settings page displays account information, quota grouped by model family, reset times, and model selector options:

- **Gemini Models** — Gemini 4 / Gemini 3 variants share one quota pool (green bars).
- **Claude and GPT models** — Claude Opus / Sonnet share a separate 3P quota pool (cyan bars).

Each group shows a **5-hour limit** (smooths short-term demand) and a **weekly limit** (tied to your subscription tier) with a live countdown to reset.

![Antigravity Settings - Signed In with Quota](./assets/images/settings-signed-in.png)

Credentials are stored at:

```text
$DSH_HOME/storages/antigravity-oauth.json
```

Keep that file private. It contains access and refresh tokens.

## Proxy Settings

Open **Settings > Antigravity > Proxy Settings** to enable a dedicated proxy and enter the local HTTP proxy port (default `7890`). When enabled, Google OAuth token, account, quota, model-discovery, and chat-stream requests are routed through `http://127.0.0.1:<port>`. Changes apply to new requests immediately without restarting DSH.

The **Test connection** button probes Google OAuth through the port currently entered and reports the HTTP status and latency. This supports local HTTP/HTTPS CONNECT proxies only, not SOCKS ports. The Google authorization page opened in the browser continues to use the browser/system proxy.

The proxy configuration is stored at:

```text
$DSH_HOME/storages/antigravity-proxy.json
```

## OpenAI-Compatible API & Multi-Account Billing

Open **Settings > Antigravity > OpenAI-Compatible API** to enable the external API gateway on your DSH Web port (default `13080`):

- **Base URL**: `http://<your-dsh-host>:13080/antigravity/v1`
- **Endpoints**:
  - `GET /antigravity/v1/models` — lists only the models currently checked in **Model Selector**.
  - `POST /antigravity/v1/chat/completions` — supports `stream: true` / `false`, `tools`, `reasoning_effort` (plus `<model>-low/-medium/-high/-xhigh` aliases), `stream_options.include_usage`, and base64 `image_url`.
- **Accounts & API Keys**: create multiple named API keys (`sk-agy-...`), toggle individual keys on/off, rotate keys, set optional USD budget caps, and view per-key / per-model request, token, and estimated cost breakdowns.
- **Billing Rates**: configurable USD / 1M tokens rates per model (`$DSH_HOME/storages/antigravity-openai.json`) for internal accounting and budget enforcement.

Example request:

```sh
curl http://127.0.0.1:13080/antigravity/v1/chat/completions \
  -H "Authorization: Bearer sk-agy-..." \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gemini-4-neon",
    "reasoning_effort": "high",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

## Models

After login, select the **Antigravity** provider in DSH's model picker. Use the
model selector in **Settings > Antigravity** to enable or disable individual
models (enabled models are prioritized at the top of the list) — the context window, supported modalities/thinking levels, and live remaining quota percentage are shown next to each one.

Typical live catalog models (populated dynamically from `fetchAvailableModels`):

| Model ID | Name | Quota pool |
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

Models in the same quota pool share a weekly limit and a 5-hour limit. Quota is
consumed proportionally to token cost, so heavier models (e.g. Claude Opus)
drain the pool faster than lighter ones.

For reasoning-capable models, the plugin defaults to `high` on Gemini 4 (and `medium` or `high` on other families), explicitly requests upstream thoughts, and
maps streamed thoughts to DSH `reasoning` content blocks. The effort remains
selectable from the model picker.

## License

[MIT](./LICENSE) — original upstream work by [LiZhenNet/dsh-antigravity](https://github.com/LiZhenNet/dsh-antigravity).
