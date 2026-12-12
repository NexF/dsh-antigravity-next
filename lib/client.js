window.__ModuleLoader__.load({
  id: "dsh-antigravity",
  factory(require) {
    const React = require("react");
    const { useCallback, useEffect, useMemo, useRef, useState } = React;

    const STYLE_ID = "dsh-antigravity-settings-style";
    const API = "/antigravity/api";
    const NS = "dsh-antigravity";
    const ANTIGRAVITY_SVG_PATH =
      "M89.6992 93.695C94.3659 97.195 101.366 94.8617 94.9492 88.445C75.6992 69.7783 79.7825 18.445 55.8659 18.445C31.9492 18.445 36.0325 69.7783 16.7825 88.445C9.78251 95.445 17.3658 97.195 22.0325 93.695C40.1159 81.445 38.9492 59.8617 55.8659 59.8617C72.7825 59.8617 71.6159 81.445 89.6992 93.695Z";

    const zh = {
      pageDesc: "登录 Google Antigravity / Cloud Code Assist，并查看当前账号的共享额度。",
      currentAccount: "当前账号",
      login: "登录",
      loggingIn: "登录中...",
      refresh: "刷新",
      refreshing: "刷新中...",
      logout: "退出",
      loading: "Loading...",
      notSignedIn: "未登录",
      notSignedInDesc: "点击右上角登录后，会在浏览器中完成 Google OAuth，登录成功后这里会显示 quota。",
      noQuotaDesc: "暂无 quota 数据，点击刷新。",
      fetchingQuota: "正在获取 quota...",
      quota: "额度",
      resetPrefix: "重置: {time}",
      resetUnavailable: "重置: n/a",
      resetNow: "现在",
      timeDayHour: "{days}天 {hours}时",
      timeHourMin: "{hours}h {minutes}m",
      timeMin: "{minutes}m",
      updatedAt: "更新时间：{time}",
      modelSelector: "模型选择器",
      modelSelectorDesc: "勾选后会出现在 DSH 的 Antigravity 模型列表中。",
      selectAll: "全选",
      unselectAll: "全不选",
      loadingModels: "正在加载模型配置...",
      modelSelectorNote: "勾选即自动保存。重新打开模型选择器即可看到最新列表；运行中的旧会话不受影响。",
      proxyTitle: "代理设置",
      proxyDesc: "让 Antigravity 的登录、配额、模型和对话请求通过本机 HTTP 代理。",
      proxyEnabled: "启用代理",
      proxyPort: "代理端口",
      proxyPortHint: "连接到 http://127.0.0.1:{port}（例如 Clash / mihomo 的 HTTP 端口）。",
      proxySave: "保存",
      proxySaving: "保存中...",
      proxyTest: "测试连接",
      proxyTesting: "测试中...",
      proxySaved: "代理设置已保存，后续请求立即生效。",
      proxyTestOk: "连接成功 · HTTP {status} · {ms} ms",
      proxyTestFail: "连接失败：{message}",
      quotaLabel: "额度: {percent}%",
      loginFailed: "登录失败",
      remoteTitle: "远程登录",
      remoteDesc: "浏览器不在这台服务器上时，Google 会把你跳到你自己电脑的 localhost:51121，那里没有服务，页面会打不开 —— 这是正常的。点「生成登录链接」完成授权后，把地址栏那一整条（http://localhost:51121/oauth-callback?state=…&code=…）复制到下面提交即可。",
      remoteStart: "生成登录链接",
      remoteStarting: "生成中...",
      remoteOpened: "已在新标签页打开授权页。授权后浏览器会停在打不开的 localhost 页面，把地址栏链接粘到下面。",
      remoteNeedUrl: "请先粘贴回调链接",
      remotePlaceholder: "http://localhost:51121/oauth-callback?state=...&code=...",
      remoteSubmit: "提交回调链接",
      remoteSubmitting: "提交中...",
      remoteOk: "登录成功：{email}",
      openAiTitle: "OpenAI 兼容接口（多账户 · 用量与计费）",
      openAiDesc: "在当前 DSH 服务端口暴露标准 OpenAI Chat Completions 接口，仅限下方勾选的模型，按 API Key 账户独立鉴权、统计用量与估算费用。",
      openAiEnabled: "启用 OpenAI 接口 (/antigravity/v1)",
      openAiBaseUrl: "Base URL",
      openAiCopy: "复制",
      openAiCopied: "已复制",
      openAiRefreshStats: "刷新统计",
      openAiResetAllUsage: "清空全部统计",
      openAiStatAccounts: "启用账户",
      openAiStatRequests: "总请求数",
      openAiStatTokens: "总 Tokens",
      openAiStatCost: "估算总费用",
      openAiCreateTitle: "新建 API Key 账户",
      openAiAccountName: "账户名称",
      openAiAccountNamePh: "例如 Cursor / 团队成员A",
      openAiAccountBudget: "预算上限 (USD，留空不限)",
      openAiAccountBudgetPh: "例如 10",
      openAiAccountNote: "备注（可选）",
      openAiAccountNotePh: "用途说明",
      openAiCreateBtn: "生成 API Key",
      openAiCreating: "生成中...",
      openAiNoAccounts: "暂无 API Key 账户，请先在上方创建一个。",
      openAiShowKey: "显示",
      openAiHideKey: "隐藏",
      openAiRotateKey: "轮换 Key",
      openAiResetUsage: "清零统计",
      openAiDeleteAccount: "删除",
      openAiConfirmDelete: "确定删除账户「{name}」吗？其对应的 Key 将立即失效。",
      openAiAccountEnabled: "启用",
      openAiBudgetLabel: "预算",
      openAiBudgetUnlimited: "不限",
      openAiLastUsed: "最近调用：{time}",
      openAiNeverUsed: "尚未调用",
      openAiReqSummary: "请求 {total}（成功 {ok} / 失败 {err}）",
      openAiTokenSummary: "输入 {inTok} · 缓存 {cacheTok} · 输出 {outTok} · 思考 {thinkTok}",
      openAiByModelShow: "按模型明细 ({count})",
      openAiByModelHide: "收起明细",
      openAiModelCol: "模型",
      openAiReqCol: "请求",
      openAiInCol: "输入",
      openAiCacheCol: "缓存",
      openAiOutCol: "输出",
      openAiThinkCol: "思考",
      openAiCostCol: "费用",
      openAiEditBudget: "修改预算",
      openAiPricingTitle: "计费单价配置（USD / 1M Tokens，参考估算）",
      openAiPricingShow: "展开单价表",
      openAiPricingHide: "收起单价表",
      openAiPricingSave: "保存单价",
      openAiPricingReset: "恢复默认",
      openAiPricingSaved: "计费单价已保存。",
      openAiPricingNote: "费用按各模型单价 × Token 用量估算（Antigravity 本身走订阅共享池配额，此处用于多 Key 内部核算与预算控制）。",
    };

    const en = {
      pageDesc: "Sign in to Google Antigravity / Cloud Code Assist and view shared quotas.",
      currentAccount: "Current Account",
      login: "Sign in",
      loggingIn: "Signing in...",
      refresh: "Refresh",
      refreshing: "Refreshing...",
      logout: "Sign out",
      loading: "Loading...",
      notSignedIn: "Not signed in",
      notSignedInDesc: "Click Sign in to complete Google OAuth in your browser. Quotas will appear here after login.",
      noQuotaDesc: "No quota data yet. Click Refresh.",
      fetchingQuota: "Fetching quota data...",
      quota: "Quota",
      resetPrefix: "Reset: {time}",
      resetUnavailable: "Reset: n/a",
      resetNow: "now",
      timeDayHour: "{days}d {hours}h",
      timeHourMin: "{hours}h {minutes}m",
      timeMin: "{minutes}m",
      updatedAt: "Updated at: {time}",
      modelSelector: "Model Selector",
      modelSelectorDesc: "Checked models will appear in DSH's Antigravity model list.",
      selectAll: "Select all",
      unselectAll: "Deselect all",
      loadingModels: "Loading model configuration...",
      modelSelectorNote: "Changes are saved automatically. Reopen the model picker to see the updated list; running sessions are unaffected.",
      proxyTitle: "Proxy Settings",
      proxyDesc: "Route Antigravity login, quota, model, and chat requests through a local HTTP proxy.",
      proxyEnabled: "Enable proxy",
      proxyPort: "Proxy port",
      proxyPortHint: "Connects to http://127.0.0.1:{port} (for example, the HTTP port exposed by Clash / mihomo).",
      proxySave: "Save",
      proxySaving: "Saving...",
      proxyTest: "Test connection",
      proxyTesting: "Testing...",
      proxySaved: "Proxy settings saved. New requests use them immediately.",
      proxyTestOk: "Connected · HTTP {status} · {ms} ms",
      proxyTestFail: "Connection failed: {message}",
      quotaLabel: "Quota: {percent}%",
      loginFailed: "Login failed",
      remoteTitle: "Remote sign-in",
      remoteDesc: "When the browser is not on the machine running DSH, Google redirects to localhost:51121 on your own computer, where nothing listens, so the page fails to load. That is expected. Click \"Generate sign-in link\", finish consent, then paste the full address bar URL (http://localhost:51121/oauth-callback?state=…&code=…) below.",
      remoteStart: "Generate sign-in link",
      remoteStarting: "Generating...",
      remoteOpened: "The consent page opened in a new tab. After consent the browser stalls on the unreachable localhost page — paste its address here.",
      remoteNeedUrl: "Paste the callback URL first",
      remotePlaceholder: "http://localhost:51121/oauth-callback?state=...&code=...",
      remoteSubmit: "Submit callback URL",
      remoteSubmitting: "Submitting...",
      remoteOk: "Signed in: {email}",
      openAiTitle: "OpenAI-Compatible API (Accounts · Usage & Billing)",
      openAiDesc: "Expose standard OpenAI Chat Completions endpoints on the DSH port. Restricted to checked models below, with per-key auth, usage tracking, and cost estimation.",
      openAiEnabled: "Enable OpenAI API (/antigravity/v1)",
      openAiBaseUrl: "Base URL",
      openAiCopy: "Copy",
      openAiCopied: "Copied",
      openAiRefreshStats: "Refresh stats",
      openAiResetAllUsage: "Reset all stats",
      openAiStatAccounts: "Active keys",
      openAiStatRequests: "Requests",
      openAiStatTokens: "Total tokens",
      openAiStatCost: "Est. total cost",
      openAiCreateTitle: "Create API Key Account",
      openAiAccountName: "Account name",
      openAiAccountNamePh: "e.g. Cursor / Member A",
      openAiAccountBudget: "Budget cap (USD, optional)",
      openAiAccountBudgetPh: "e.g. 10",
      openAiAccountNote: "Note (optional)",
      openAiAccountNotePh: "Usage notes",
      openAiCreateBtn: "Generate API Key",
      openAiCreating: "Creating...",
      openAiNoAccounts: "No API key accounts yet. Create one above.",
      openAiShowKey: "Show",
      openAiHideKey: "Hide",
      openAiRotateKey: "Rotate key",
      openAiResetUsage: "Reset stats",
      openAiDeleteAccount: "Delete",
      openAiConfirmDelete: "Delete account \"{name}\"? Its API key will stop working immediately.",
      openAiAccountEnabled: "Enabled",
      openAiBudgetLabel: "Budget",
      openAiBudgetUnlimited: "Unlimited",
      openAiLastUsed: "Last used: {time}",
      openAiNeverUsed: "Never used",
      openAiReqSummary: "Requests {total} (ok {ok} / err {err})",
      openAiTokenSummary: "In {inTok} · Cache {cacheTok} · Out {outTok} · Think {thinkTok}",
      openAiByModelShow: "Per-model breakdown ({count})",
      openAiByModelHide: "Hide breakdown",
      openAiModelCol: "Model",
      openAiReqCol: "Req",
      openAiInCol: "Input",
      openAiCacheCol: "Cache",
      openAiOutCol: "Output",
      openAiThinkCol: "Think",
      openAiCostCol: "Cost",
      openAiEditBudget: "Set budget",
      openAiPricingTitle: "Billing Rates (USD / 1M Tokens, reference estimate)",
      openAiPricingShow: "Edit rates",
      openAiPricingHide: "Hide rates",
      openAiPricingSave: "Save rates",
      openAiPricingReset: "Reset defaults",
      openAiPricingSaved: "Billing rates saved.",
      openAiPricingNote: "Costs are estimated from token usage × per-model rates (Antigravity upstream uses shared subscription pools; this is for internal multi-key accounting and budget caps).",
    };

    function createTranslator(ctx) {
      const boundT = (ctx && ctx.locale && typeof ctx.locale.bind === "function")
        ? ctx.locale.bind(NS)
        : null;

      return function t(key, params) {
        if (boundT) {
          try {
            const res = boundT(key, params);
            if (res && res !== key && res !== `${NS}.${key}`) return res;
          } catch (_) {}
        }
        const active = (ctx && ctx.locale && typeof ctx.locale.getLocale === "function")
          ? ctx.locale.getLocale()?.active
          : null;
        const isZh = active ? active.startsWith("zh") : (typeof navigator !== "undefined" && navigator.language && navigator.language.startsWith("zh"));
        const dict = isZh ? zh : en;
        let text = dict[key] || en[key] || zh[key] || key;
        if (params && typeof params === "object") {
          for (const [k, v] of Object.entries(params)) {
            text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
          }
        }
        return text;
      };
    }

    function patchNavIcon() {
      const spans = document.querySelectorAll("span");
      for (const span of spans) {
        if (span.textContent && span.textContent.trim() === "Antigravity") {
          const btn = span.closest("button");
          if (btn) {
            const svg = btn.querySelector("svg");
            if (svg) {
              svg.setAttribute("viewBox", "0 0 110 113");
              svg.setAttribute("width", "16");
              svg.setAttribute("height", "16");
              svg.setAttribute("fill", "none");
              const path = svg.querySelector("path");
              if (!path || path.getAttribute("d") !== ANTIGRAVITY_SVG_PATH) {
                svg.innerHTML = `<path d="${ANTIGRAVITY_SVG_PATH}" fill="currentColor"/>`;
              }
            }
          }
        }
      }
    }

    function initNavObserver() {
      patchNavIcon();
      if (window.__antigravityNavObserver) return;
      const observer = new MutationObserver(() => {
        patchNavIcon();
      });
      observer.observe(document.documentElement || document.body, { childList: true, subtree: true });
      window.__antigravityNavObserver = observer;
    }

    function installStyle() {
      if (document.getElementById(STYLE_ID)) return;
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
.dsha-wrap{box-sizing:border-box;width:100%;max-width:760px;padding:0 0 24px;color:#111827}
.dsha-page-head{display:flex;align-items:center;gap:10px}
.dsha-brand-icon{color:#111827;flex-shrink:0}
.dsha-page-title{margin:0;color:#111827;font-size:20px;font-weight:700;line-height:28px}
.dsha-page-desc{margin:8px 0 18px;color:#8b93a1;font-size:13px;line-height:20px}
.dsha-card{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:16px;box-shadow:none}
.dsha-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
.dsha-title{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:700;color:#111827}
.dsha-ok{width:18px;height:18px;border-radius:999px;border:2px solid #10b981;position:relative;flex:0 0 auto}
.dsha-ok:after{content:"";position:absolute;left:4px;top:2px;width:6px;height:9px;border:solid #10b981;border-width:0 2px 2px 0;transform:rotate(45deg)}
.dsha-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.dsha-btn{border:1px solid #d7dce3;background:#fff;color:#111827;border-radius:10px;padding:7px 12px;font-size:13px;line-height:18px;cursor:pointer}
.dsha-btn:hover{background:#f7f8fa}
.dsha-btn:disabled{cursor:not-allowed;opacity:.55}
.dsha-btn-primary{border-color:#111827;background:#111827;color:white}
.dsha-btn-primary:hover{background:#272d38}
.dsha-account{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;padding:12px;border:1px solid #eef1f5;border-radius:10px;background:#fafbfc;color:#4b5563}
.dsha-email{display:flex;align-items:center;gap:9px;font-size:14px;font-weight:650;min-width:0}
.dsha-email-mark{width:16px;height:12px;border:1.8px solid #7f8a9a;border-radius:3px;position:relative;flex:0 0 auto}
.dsha-email-mark:before{content:"";position:absolute;left:1px;right:1px;top:1px;height:7px;border-bottom:1.8px solid #7f8a9a;transform:skewY(-28deg)}
.dsha-email-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsha-badge{display:inline-flex;align-items:center;gap:6px;border-radius:999px;background:#eef2ff;color:#3f46d8;border:1px solid #dfe5ff;padding:4px 9px;font-size:12px;font-weight:800;letter-spacing:.02em}
.dsha-diamond{width:8px;height:8px;border-radius:2px;background:#4f5bf6;transform:rotate(45deg)}
.dsha-quota-title{margin:16px 0 6px;color:#111827;font-size:14px;font-weight:700}
.dsha-quota-group{margin-top:10px;padding:12px 14px;background:#fafbfc;border:1px solid #eef1f5;border-radius:10px}
.dsha-group-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap}
.dsha-group-title{font-size:13px;font-weight:700;color:#111827}
.dsha-group-desc{font-size:12px;color:#8b93a1}
.dsha-row{padding:8px 0;border-top:1px solid #edf1f5}
.dsha-row:first-of-type{border-top:0;padding-top:0}
.dsha-rowtop{display:flex;align-items:baseline;justify-content:space-between;gap:12px;color:#4b5563;font-weight:600;font-size:13px}
.dsha-metrics{display:flex;align-items:baseline;gap:10px;white-space:nowrap;color:#8b93a1;font-size:12px}
.dsha-percent{font-size:13px;font-weight:750;color:#059669}
.dsha-percent-cyan{color:#0284c7}
.dsha-bar{height:6px;margin-top:6px;border-radius:999px;background:#edf1f5;overflow:hidden}
.dsha-fill{height:100%;border-radius:999px;background:#10b981}
.dsha-fill-cyan{background:#06b6d4}
.dsha-empty{border:1px dashed #d8dee8;border-radius:10px;padding:14px;color:#747f90;background:#fafbfc;font-size:13px;line-height:20px}
.dsha-error{margin-top:12px;color:#991b1b;background:#fff5f5;border:1px solid #fecaca;border-radius:10px;padding:10px 12px;font-size:13px;white-space:pre-wrap}
.dsha-note{margin-top:12px;color:#8b93a1;font-size:12px;line-height:18px}
.dsha-model-card{margin-top:14px}
.dsha-model-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:10px}
.dsha-model-title{font-size:14px;font-weight:700;color:#111827}
.dsha-model-desc{margin-top:3px;color:#8b93a1;font-size:12px;line-height:18px}
.dsha-mini-actions{display:flex;gap:8px;white-space:nowrap}
.dsha-mini-btn{border:0;background:transparent;color:#4f5bf6;font-size:12px;line-height:18px;cursor:pointer;padding:0}
.dsha-mini-btn:hover{text-decoration:underline}
.dsha-proxy-row{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
.dsha-proxy-main{min-width:220px;flex:1 1 320px}
.dsha-proxy-toggle{display:flex;align-items:center;gap:8px;margin-top:12px;color:#374151;font-size:13px;font-weight:650}
.dsha-proxy-controls{display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap}
.dsha-field{display:flex;flex-direction:column;gap:5px;color:#4b5563;font-size:12px;font-weight:650}
.dsha-input{box-sizing:border-box;width:130px;border:1px solid #d7dce3;border-radius:9px;background:#fff;color:#111827;padding:7px 10px;font:inherit;outline:none}
.dsha-input:focus{border-color:#4f5bf6;box-shadow:0 0 0 2px rgba(79,91,246,.12)}
.dsha-remote-input{box-sizing:border-box;width:100%;border:1px solid #d7dce3;border-radius:9px;background:#fff;color:#111827;padding:7px 10px;font:inherit;font-size:12px;outline:none}
.dsha-remote-input:focus{border-color:#4f5bf6;box-shadow:0 0 0 2px rgba(79,91,246,.12)}
.dsha-remote-actions{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center}
.dsha-message{margin-top:10px;font-size:12px;line-height:18px}
.dsha-message-ok{color:#047857}
.dsha-message-error{color:#b91c1c}
.dsha-model-list{border:1px solid #eef1f5;border-radius:10px;overflow:hidden}
.dsha-model-row{display:flex;align-items:flex-start;gap:10px;padding:11px 14px;background:#fff;border-top:1px solid #eef1f5;cursor:pointer}
.dsha-model-row:hover{background:#fafbfc}
.dsha-model-row:first-child{border-top:0}
.dsha-check{margin-top:1px;width:16px;height:16px;accent-color:#111827;flex:0 0 auto}
.dsha-model-text{min-width:0;flex:1 1 auto}
.dsha-model-name{display:block;font-size:13px;font-weight:650;color:#111827;line-height:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsha-model-sub{display:block;margin-top:3px;color:#9aa3b0;font-size:12px;line-height:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsha-oai-url-row{display:flex;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap}
.dsha-oai-url-box{flex:1 1 260px;padding:7px 10px;border:1px solid #e5e7eb;border-radius:9px;background:#fafbfc;color:#111827;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsha-oai-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:12px}
.dsha-oai-stat{padding:10px 12px;border:1px solid #eef1f5;border-radius:10px;background:#fafbfc}
.dsha-oai-stat-label{font-size:11px;color:#8b93a1;line-height:16px}
.dsha-oai-stat-val{margin-top:2px;font-size:15px;font-weight:750;color:#111827;line-height:20px}
.dsha-oai-create{margin-top:14px;padding:12px;border:1px solid #eef1f5;border-radius:10px;background:#fafbfc}
.dsha-oai-create-grid{display:grid;grid-template-columns:1.3fr .9fr 1.2fr auto;gap:8px;align-items:end;margin-top:8px}
.dsha-oai-input{box-sizing:border-box;width:100%;border:1px solid #d7dce3;border-radius:9px;background:#fff;color:#111827;padding:7px 10px;font:inherit;font-size:12px;outline:none}
.dsha-oai-input:focus{border-color:#4f5bf6;box-shadow:0 0 0 2px rgba(79,91,246,.12)}
.dsha-oai-list{display:flex;flex-direction:column;gap:10px;margin-top:14px}
.dsha-oai-acct{padding:12px 14px;border:1px solid #e5e7eb;border-radius:10px;background:#fff}
.dsha-oai-acct-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.dsha-oai-acct-title{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:700;color:#111827;min-width:0}
.dsha-oai-acct-note{font-size:12px;color:#8b93a1;font-weight:400}
.dsha-oai-key-row{display:flex;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap}
.dsha-oai-key-code{flex:1 1 220px;min-width:0;padding:6px 9px;border:1px solid #eef1f5;border-radius:8px;background:#fafbfc;color:#374151;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsha-oai-usage-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px;flex-wrap:wrap;font-size:12px;color:#6b7280}
.dsha-oai-cost{font-weight:750;color:#059669}
.dsha-oai-table-wrap{margin-top:8px;overflow-x:auto;border:1px solid #eef1f5;border-radius:8px}
.dsha-oai-table{width:100%;border-collapse:collapse;font-size:12px;text-align:left}
.dsha-oai-table th,.dsha-oai-table td{padding:6px 8px;border-top:1px solid #eef1f5;white-space:nowrap}
.dsha-oai-table thead th{border-top:0;background:#fafbfc;color:#6b7280;font-weight:650}
.dsha-oai-rate-input{box-sizing:border-box;width:72px;border:1px solid #d7dce3;border-radius:6px;background:#fff;color:#111827;padding:4px 6px;font:inherit;font-size:12px}
@media (max-width:640px){.dsha-oai-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.dsha-oai-create-grid{grid-template-columns:1fr}}
[data-ds-dark-theme] .dsha-wrap{color:#e5e7eb}
[data-ds-dark-theme] .dsha-brand-icon,[data-ds-dark-theme] .dsha-page-title,[data-ds-dark-theme] .dsha-title,[data-ds-dark-theme] .dsha-quota-title,[data-ds-dark-theme] .dsha-group-title,[data-ds-dark-theme] .dsha-model-title,[data-ds-dark-theme] .dsha-model-name{color:#f3f4f6}
[data-ds-dark-theme] .dsha-page-desc,[data-ds-dark-theme] .dsha-group-desc,[data-ds-dark-theme] .dsha-metrics,[data-ds-dark-theme] .dsha-note,[data-ds-dark-theme] .dsha-model-desc,[data-ds-dark-theme] .dsha-model-sub{color:#9ca3af}
[data-ds-dark-theme] .dsha-card{background:#1f242c;border-color:#2f3642}
[data-ds-dark-theme] .dsha-account,[data-ds-dark-theme] .dsha-quota-group,[data-ds-dark-theme] .dsha-empty{background:#181c23;border-color:#2b313c;color:#d1d5db}
[data-ds-dark-theme] .dsha-row{border-top-color:#2b313c}
[data-ds-dark-theme] .dsha-rowtop,[data-ds-dark-theme] .dsha-proxy-toggle,[data-ds-dark-theme] .dsha-field{color:#d1d5db}
[data-ds-dark-theme] .dsha-bar{background:#2b313c}
[data-ds-dark-theme] .dsha-btn{background:#262c36;border-color:#3a4250;color:#f3f4f6}
[data-ds-dark-theme] .dsha-btn:hover{background:#303744}
[data-ds-dark-theme] .dsha-btn-primary{background:#f3f4f6;border-color:#f3f4f6;color:#111827}
[data-ds-dark-theme] .dsha-btn-primary:hover{background:#e5e7eb}
[data-ds-dark-theme] .dsha-input,[data-ds-dark-theme] .dsha-remote-input{background:#141820;border-color:#3a4250;color:#f3f4f6}
[data-ds-dark-theme] .dsha-model-list{border-color:#2b313c}
[data-ds-dark-theme] .dsha-model-row{background:#181c23;border-top-color:#2b313c}
[data-ds-dark-theme] .dsha-model-row:hover{background:#222833}
[data-ds-dark-theme] .dsha-check{accent-color:#6366f1}
[data-ds-dark-theme] .dsha-badge{background:rgba(99,102,241,.18);color:#a5b4fc;border-color:rgba(129,140,248,.35)}
[data-ds-dark-theme] .dsha-mini-btn{color:#818cf8}
[data-ds-dark-theme] .dsha-error{background:rgba(185,28,28,.16);border-color:rgba(248,113,113,.35);color:#fca5a5}
[data-ds-dark-theme] .dsha-message-ok{color:#34d399}
[data-ds-dark-theme] .dsha-message-error{color:#f87171}
[data-ds-dark-theme] .dsha-oai-url-box,[data-ds-dark-theme] .dsha-oai-stat,[data-ds-dark-theme] .dsha-oai-create,[data-ds-dark-theme] .dsha-oai-key-code{background:#181c23;border-color:#2b313c;color:#e5e7eb}
[data-ds-dark-theme] .dsha-oai-stat-val,[data-ds-dark-theme] .dsha-oai-acct-title{color:#f3f4f6}
[data-ds-dark-theme] .dsha-oai-acct{background:#181c23;border-color:#2b313c}
[data-ds-dark-theme] .dsha-oai-input,[data-ds-dark-theme] .dsha-oai-rate-input{background:#141820;border-color:#3a4250;color:#f3f4f6}
[data-ds-dark-theme] .dsha-oai-usage-row,[data-ds-dark-theme] .dsha-oai-stat-label,[data-ds-dark-theme] .dsha-oai-acct-note{color:#9ca3af}
[data-ds-dark-theme] .dsha-oai-cost{color:#34d399}
[data-ds-dark-theme] .dsha-oai-table-wrap{border-color:#2b313c}
[data-ds-dark-theme] .dsha-oai-table th,[data-ds-dark-theme] .dsha-oai-table td{border-top-color:#2b313c;color:#d1d5db}
[data-ds-dark-theme] .dsha-oai-table thead th{background:#141820;color:#9ca3af}
`;
      document.head.append(style);
    }

    async function api(path, options) {
      const response = await fetch(`${API}${path}`, {
        ...options,
        headers: {
          "content-type": "application/json",
          ...(options && options.headers ? options.headers : {}),
        },
      });
      const body = await response.json().catch(() => ({ ok: false, error: "invalid-json" }));
      if (!response.ok || !body.ok) {
        throw new Error(body.error || `HTTP ${response.status}`);
      }
      return body.value;
    }

    function AntigravityIcon({ size = 20, className = "" }) {
      return React.createElement(
        "svg",
        {
          viewBox: "0 0 110 113",
          width: size,
          height: size,
          fill: "none",
          className,
          style: { flexShrink: 0, display: "inline-block", verticalAlign: "middle" },
          xmlns: "http://www.w3.org/2000/svg",
          "aria-hidden": "true",
        },
        React.createElement("path", {
          d: "M89.6992 93.695C94.3659 97.195 101.366 94.8617 94.9492 88.445C75.6992 69.7783 79.7825 18.445 55.8659 18.445C31.9492 18.445 36.0325 69.7783 16.7825 88.445C9.78251 95.445 17.3658 97.195 22.0325 93.695C40.1159 81.445 38.9492 59.8617 55.8659 59.8617C72.7825 59.8617 71.6159 81.445 89.6992 93.695Z",
          fill: "currentColor",
        }),
      );
    }

    function extractModelVersion(model) {
      const name = String(model && model.name ? model.name : "");
      const id = String(model && model.id ? model.id : "");
      const idMatch = id.match(/(?:gemini|claude|gpt)[-_ ]*v?(\d+(?:\.\d+)*)/i)
        || id.match(/\b(\d+(?:\.\d+)+)\b/);
      if (idMatch) return idMatch[1].split(".").map((num) => parseInt(num, 10) || 0);

      const nameMatch = name.match(/(?:gemini|claude|gpt)[-_ ]*v?(\d+(?:\.\d+)*)/i)
        || name.match(/\b(\d+(?:\.\d+)+)\b/);
      if (nameMatch) return nameMatch[1].split(".").map((num) => parseInt(num, 10) || 0);

      return [0];
    }

    function compareVersionsDesc(v1, v2) {
      const len = Math.max(v1.length, v2.length);
      for (let i = 0; i < len; i++) {
        const num1 = v1[i] !== undefined ? v1[i] : 0;
        const num2 = v2[i] !== undefined ? v2[i] : 0;
        if (num1 !== num2) return num2 - num1;
      }
      return 0;
    }

    function getFamilyOrder(model) {
      const text = `${model && model.id ? model.id : ""} ${model && model.name ? model.name : ""}`.toLowerCase();
      if (text.includes("gemini")) return 1;
      if (text.includes("claude")) return 2;
      if (text.includes("gpt")) return 3;
      return 4;
    }

    function getVariantScore(model) {
      const text = `${model && model.name ? model.name : ""} ${model && model.id ? model.id : ""}`.toLowerCase();
      if (text.includes("ultra")) return 1;
      if (text.includes("neon")) return 2;
      if (text.includes("carbon")) return 3;
      if (text.includes("argon")) return 4;
      if (text.includes("hydrogen") && !text.includes("sonar")) return 5;
      if (text.includes("sonar")) return 6;
      if (text.includes("opus")) return 2;
      if (text.includes("sonnet")) return 3;
      if (text.includes("haiku")) return 4;
      if (text.includes("pro") && !text.includes("lite")) return 10;
      if (text.includes("flash") && !text.includes("lite") && !text.includes("thinking") && !text.includes("image")) return 11;
      if (text.includes("flash") && text.includes("thinking") && !text.includes("lite")) return 12;
      if (text.includes("image")) return 13;
      if (text.includes("lite") && !text.includes("thinking")) return 14;
      if (text.includes("lite") && text.includes("thinking")) return 15;
      return 20;
    }

    function compareAntigravityModels(a, b) {
      const famA = getFamilyOrder(a);
      const famB = getFamilyOrder(b);
      if (famA !== famB) return famA - famB;

      const verA = extractModelVersion(a);
      const verB = extractModelVersion(b);
      const verComp = compareVersionsDesc(verA, verB);
      if (verComp !== 0) return verComp;

      const sortA = typeof a?.sortOrder === "number" && Number.isFinite(a.sortOrder) ? a.sortOrder : undefined;
      const sortB = typeof b?.sortOrder === "number" && Number.isFinite(b.sortOrder) ? b.sortOrder : undefined;
      if (sortA !== undefined && sortB !== undefined && sortA !== sortB) return sortA - sortB;
      if (sortA !== undefined && sortB === undefined) return -1;
      if (sortA === undefined && sortB !== undefined) return 1;

      const variantA = getVariantScore(a);
      const variantB = getVariantScore(b);
      if (variantA !== variantB) return variantA - variantB;

      return (a.name || a.id || "").localeCompare(b.name || b.id || "") || (a.id || "").localeCompare(b.id || "");
    }

    function compareAntigravityModelOptions(a, b) {
      const aEnabled = Boolean(a && a.enabled);
      const bEnabled = Boolean(b && b.enabled);
      if (aEnabled !== bEnabled) return aEnabled ? -1 : 1;
      return compareAntigravityModels(a, b);
    }

    function formatReset(resetTime, t) {
      if (!resetTime) return "n/a";
      const timestamp = Date.parse(resetTime);
      if (!Number.isFinite(timestamp)) return resetTime;
      const delta = timestamp - Date.now();
      if (delta <= 0) return t ? t("resetNow") : "now";
      const totalMinutes = Math.round(delta / 60000);
      const days = Math.floor(totalMinutes / (60 * 24));
      const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
      const minutes = totalMinutes % 60;
      if (days > 0) return t ? t("timeDayHour", { days, hours }) : `${days}d ${hours}h`;
      if (hours > 0) return t ? t("timeHourMin", { hours, minutes }) : `${hours}h ${minutes}m`;
      return t ? t("timeMin", { minutes }) : `${minutes}m`;
    }

    function resetText(row, t) {
      if (row && row.resetLabel) return t ? t("resetPrefix", { time: row.resetLabel }) : `Reset: ${row.resetLabel}`;
      if (row && row.resetTime) return t ? t("resetPrefix", { time: formatReset(row.resetTime, t) }) : `Reset: ${formatReset(row.resetTime, t)}`;
      return t ? t("resetUnavailable") : "Reset: n/a";
    }

    function percentOf(row) {
      if (typeof row.remainingPercent === "number") return row.remainingPercent;
      if (typeof row.remainingFraction === "number") return Math.round(row.remainingFraction * 1000) / 10;
      return 0;
    }

    function QuotaRow({ row, accent, t }) {
      const percent = percentOf(row);
      const width = Math.max(0, Math.min(100, percent));
      return React.createElement("div", { className: "dsha-row" },
        React.createElement("div", { className: "dsha-rowtop" },
          React.createElement("div", null, row.label || row.displayName || row.id || (t ? t("quota") : "Quota")),
          React.createElement("div", { className: "dsha-metrics" },
            React.createElement("span", null, resetText(row, t)),
            React.createElement("span", { className: `dsha-percent${accent === "cyan" ? " dsha-percent-cyan" : ""}` }, `${percent}%`),
          ),
        ),
        React.createElement("div", { className: "dsha-bar" },
          React.createElement("div", {
            className: `dsha-fill${accent === "cyan" ? " dsha-fill-cyan" : ""}`,
            style: { width: `${width}%` },
          }),
        ),
      );
    }

    function QuotaGroup({ group, accent, t }) {
      const buckets = Array.isArray(group && group.buckets) ? group.buckets : [];
      return React.createElement("div", { className: "dsha-quota-group" },
        React.createElement("div", { className: "dsha-group-head" },
          React.createElement("span", { className: "dsha-group-title" }, group.displayName || (t ? t("quota") : "Quota group")),
          group.description && React.createElement("span", { className: "dsha-group-desc" }, group.description),
        ),
        buckets.map((bucket, index) => React.createElement(QuotaRow, {
          key: bucket.id || bucket.bucketId || bucket.label || bucket.displayName || index,
          row: bucket,
          accent,
          t,
        })),
      );
    }

    function formatContextWindow(tokens) {
      if (typeof tokens !== "number" || !Number.isFinite(tokens) || tokens <= 0) return "";
      if (tokens >= 1000000) return `${Math.round(tokens / 100000) / 10}M ctx`.replace(".0M", "M");
      if (tokens >= 1000) return `${Math.round(tokens / 1024)}K ctx`;
      return `${tokens} ctx`;
    }

    function modelMeta(option, t) {
      const parts = [];
      const ctxLabel = formatContextWindow(option.contextWindow);
      if (ctxLabel) parts.push(ctxLabel);
      if (Array.isArray(option.inputModalities) && option.inputModalities.includes("image")) parts.push("image");
      if (Array.isArray(option.reasoningEfforts) && option.reasoningEfforts.length) {
        parts.push(`thinking: ${option.reasoningEfforts.join("/")}`);
      }
      if (typeof option.remainingPercent === "number") {
        parts.push(t ? t("quotaLabel", { percent: option.remainingPercent }) : `Quota: ${option.remainingPercent}%`);
      }
      return parts.join(" · ");
    }

    function ModelOptionRow({ option, disabled, onToggle, t }) {
      return React.createElement("label", { className: "dsha-model-row" },
        React.createElement("input", {
          className: "dsha-check",
          type: "checkbox",
          checked: !!option.enabled,
          disabled,
          onChange: (event) => onToggle(option.id, event.target.checked),
        }),
        React.createElement("span", { className: "dsha-model-text" },
          React.createElement("span", { className: "dsha-model-name" }, option.name || option.id),
          React.createElement("span", { className: "dsha-model-sub" }, modelMeta(option, t) || option.id),
        ),
      );
    }

    function formatTokens(n) {
      const num = Number(n) || 0;
      if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
      if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
      return String(num);
    }

    function formatUsd(amount) {
      const val = Number(amount) || 0;
      if (val === 0) return "$0.00";
      if (val < 0.01) return `$${val.toFixed(6)}`;
      return `$${val.toFixed(4)}`;
    }

    async function copyToClipboard(text) {
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }
      const el = document.createElement("textarea");
      el.value = text;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }

    function OpenAiAccountCard({
      account,
      busy,
      copiedId,
      onCopy,
      onToggleEnabled,
      onRotateKey,
      onEditBudget,
      onResetUsage,
      onDelete,
      t,
    }) {
      const [showKey, setShowKey] = useState(false);
      const [showModels, setShowModels] = useState(false);
      const usage = account.usage || {};
      const byModelEntries = Object.entries(usage.byModel || {}).sort((a, b) => (b[1]?.costUsd || 0) - (a[1]?.costUsd || 0));
      const budgetText = account.budgetUsd === null || account.budgetUsd === undefined
        ? t("openAiBudgetUnlimited")
        : `$${Number(account.budgetUsd).toFixed(2)}`;
      const budgetRatio = account.budgetUsd && account.budgetUsd > 0
        ? Math.min(100, Math.round(((usage.costUsd || 0) / account.budgetUsd) * 100))
        : null;

      return React.createElement("div", { className: "dsha-oai-acct" },
        React.createElement("div", { className: "dsha-oai-acct-head" },
          React.createElement("div", { className: "dsha-oai-acct-title" },
            React.createElement("span", null, account.name),
            account.note && React.createElement("span", { className: "dsha-oai-acct-note" }, `· ${account.note}`),
          ),
          React.createElement("div", { className: "dsha-actions" },
            React.createElement("label", { className: "dsha-proxy-toggle", style: { marginTop: 0 } },
              React.createElement("input", {
                className: "dsha-check",
                type: "checkbox",
                checked: !!account.enabled,
                disabled: busy,
                onChange: (event) => onToggleEnabled(account.id, event.target.checked),
              }),
              React.createElement("span", null, t("openAiAccountEnabled")),
            ),
            React.createElement("button", {
              className: "dsha-mini-btn",
              disabled: busy,
              onClick: () => onEditBudget(account),
            }, t("openAiEditBudget")),
            React.createElement("button", {
              className: "dsha-mini-btn",
              disabled: busy,
              onClick: () => onRotateKey(account.id),
            }, t("openAiRotateKey")),
            React.createElement("button", {
              className: "dsha-mini-btn",
              disabled: busy,
              onClick: () => onResetUsage(account.id),
            }, t("openAiResetUsage")),
            React.createElement("button", {
              className: "dsha-mini-btn",
              style: { color: "#dc2626" },
              disabled: busy,
              onClick: () => onDelete(account),
            }, t("openAiDeleteAccount")),
          ),
        ),
        React.createElement("div", { className: "dsha-oai-key-row" },
          React.createElement("code", { className: "dsha-oai-key-code" }, showKey ? account.key : (account.keyMasked || account.key)),
          React.createElement("button", {
            className: "dsha-btn",
            onClick: () => setShowKey((v) => !v),
          }, showKey ? t("openAiHideKey") : t("openAiShowKey")),
          React.createElement("button", {
            className: "dsha-btn",
            onClick: () => onCopy(account.key, `key:${account.id}`),
          }, copiedId === `key:${account.id}` ? t("openAiCopied") : t("openAiCopy")),
        ),
        React.createElement("div", { className: "dsha-oai-usage-row" },
          React.createElement("span", null, t("openAiReqSummary", {
            total: usage.requests || 0,
            ok: usage.successes || 0,
            err: usage.errors || 0,
          })),
          React.createElement("span", { className: "dsha-oai-cost" },
            `${formatUsd(usage.costUsd || 0)} · ${t("openAiBudgetLabel")}: ${budgetText}${budgetRatio !== null ? ` (${budgetRatio}%)` : ""}`,
          ),
        ),
        React.createElement("div", { className: "dsha-oai-usage-row" },
          React.createElement("span", null, t("openAiTokenSummary", {
            inTok: formatTokens(usage.inputTokens || 0),
            cacheTok: formatTokens(usage.cacheReadTokens || 0),
            outTok: formatTokens(usage.outputTokens || 0),
            thinkTok: formatTokens(usage.reasoningTokens || 0),
          })),
          React.createElement("span", null, account.lastUsedAt
            ? t("openAiLastUsed", { time: new Date(account.lastUsedAt).toLocaleString() })
            : t("openAiNeverUsed")),
        ),
        byModelEntries.length > 0 && React.createElement("div", { style: { marginTop: 8 } },
          React.createElement("button", {
            className: "dsha-mini-btn",
            onClick: () => setShowModels((v) => !v),
          }, showModels ? t("openAiByModelHide") : t("openAiByModelShow", { count: byModelEntries.length })),
          showModels && React.createElement("div", { className: "dsha-oai-table-wrap" },
            React.createElement("table", { className: "dsha-oai-table" },
              React.createElement("thead", null,
                React.createElement("tr", null,
                  React.createElement("th", null, t("openAiModelCol")),
                  React.createElement("th", null, t("openAiReqCol")),
                  React.createElement("th", null, t("openAiInCol")),
                  React.createElement("th", null, t("openAiCacheCol")),
                  React.createElement("th", null, t("openAiOutCol")),
                  React.createElement("th", null, t("openAiThinkCol")),
                  React.createElement("th", null, t("openAiCostCol")),
                ),
              ),
              React.createElement("tbody", null,
                byModelEntries.map(([modelId, mUsage]) => React.createElement("tr", { key: modelId },
                  React.createElement("td", null, modelId),
                  React.createElement("td", null, String(mUsage.requests || 0)),
                  React.createElement("td", null, formatTokens(mUsage.inputTokens || 0)),
                  React.createElement("td", null, formatTokens(mUsage.cacheReadTokens || 0)),
                  React.createElement("td", null, formatTokens(mUsage.outputTokens || 0)),
                  React.createElement("td", null, formatTokens(mUsage.reasoningTokens || 0)),
                  React.createElement("td", { className: "dsha-oai-cost" }, formatUsd(mUsage.costUsd || 0)),
                )),
              ),
            ),
          ),
        ),
      );
    }

    function OpenAiGatewaySection({ openAiState, onRefresh, onUpdateState, t }) {
      const [busy, setBusy] = useState(false);
      const [msg, setMsg] = useState(undefined);
      const [copiedId, setCopiedId] = useState("");
      const [newName, setNewName] = useState("");
      const [newBudget, setNewBudget] = useState("");
      const [newNote, setNewNote] = useState("");
      const [showPricing, setShowPricing] = useState(false);
      const [pricingDraft, setPricingDraft] = useState({});

      useEffect(() => {
        if (openAiState && openAiState.pricing) {
          setPricingDraft(openAiState.pricing);
        }
      }, [openAiState]);

      const baseUrl = typeof window !== "undefined" && window.location && window.location.origin
        ? `${window.location.origin}/antigravity/v1`
        : "/antigravity/v1";

      const handleCopy = useCallback(async (text, id) => {
        try {
          await copyToClipboard(text);
          setCopiedId(id);
          window.setTimeout(() => setCopiedId((curr) => (curr === id ? "" : curr)), 1600);
        } catch (err) {
          setMsg({ ok: false, text: err instanceof Error ? err.message : String(err) });
        }
      }, []);

      const toggleGateway = useCallback(async (enabled) => {
        setBusy(true);
        setMsg(undefined);
        try {
          const value = await api("/openai/settings", {
            method: "POST",
            body: JSON.stringify({ enabled }),
          });
          onUpdateState(value);
        } catch (err) {
          setMsg({ ok: false, text: err instanceof Error ? err.message : String(err) });
        } finally {
          setBusy(false);
        }
      }, [onUpdateState]);

      const createAccount = useCallback(async () => {
        setBusy(true);
        setMsg(undefined);
        try {
          const budgetUsd = newBudget.trim() === "" ? null : Number(newBudget.trim());
          const value = await api("/openai/accounts", {
            method: "POST",
            body: JSON.stringify({
              name: newName.trim(),
              budgetUsd,
              note: newNote.trim(),
            }),
          });
          onUpdateState(value);
          setNewName("");
          setNewBudget("");
          setNewNote("");
        } catch (err) {
          setMsg({ ok: false, text: err instanceof Error ? err.message : String(err) });
        } finally {
          setBusy(false);
        }
      }, [newBudget, newName, newNote, onUpdateState]);

      const updateAccount = useCallback(async (payload) => {
        setBusy(true);
        setMsg(undefined);
        try {
          const value = await api("/openai/accounts/update", {
            method: "POST",
            body: JSON.stringify(payload),
          });
          onUpdateState(value);
        } catch (err) {
          setMsg({ ok: false, text: err instanceof Error ? err.message : String(err) });
        } finally {
          setBusy(false);
        }
      }, [onUpdateState]);

      const resetUsage = useCallback(async (id) => {
        setBusy(true);
        setMsg(undefined);
        try {
          const value = await api("/openai/accounts/reset-usage", {
            method: "POST",
            body: JSON.stringify(id ? { id } : {}),
          });
          onUpdateState(value);
        } catch (err) {
          setMsg({ ok: false, text: err instanceof Error ? err.message : String(err) });
        } finally {
          setBusy(false);
        }
      }, [onUpdateState]);

      const deleteAccount = useCallback(async (account) => {
        if (typeof window !== "undefined" && window.confirm && !window.confirm(t("openAiConfirmDelete", { name: account.name }))) {
          return;
        }
        setBusy(true);
        setMsg(undefined);
        try {
          const value = await api("/openai/accounts/delete", {
            method: "POST",
            body: JSON.stringify({ id: account.id }),
          });
          onUpdateState(value);
        } catch (err) {
          setMsg({ ok: false, text: err instanceof Error ? err.message : String(err) });
        } finally {
          setBusy(false);
        }
      }, [onUpdateState, t]);

      const editBudget = useCallback(async (account) => {
        const current = account.budgetUsd === null || account.budgetUsd === undefined ? "" : String(account.budgetUsd);
        const input = typeof window !== "undefined" && window.prompt ? window.prompt(`${t("openAiAccountBudget")} (${account.name})`, current) : null;
        if (input === null) return;
        const trimmed = input.trim();
        await updateAccount({
          id: account.id,
          budgetUsd: trimmed === "" ? null : Number(trimmed),
        });
      }, [t, updateAccount]);

      const savePricing = useCallback(async () => {
        setBusy(true);
        setMsg(undefined);
        try {
          const value = await api("/openai/settings", {
            method: "POST",
            body: JSON.stringify({ pricing: pricingDraft }),
          });
          onUpdateState(value);
          setMsg({ ok: true, text: t("openAiPricingSaved") });
        } catch (err) {
          setMsg({ ok: false, text: err instanceof Error ? err.message : String(err) });
        } finally {
          setBusy(false);
        }
      }, [onUpdateState, pricingDraft, t]);

      const resetPricing = useCallback(async () => {
        setBusy(true);
        setMsg(undefined);
        try {
          const value = await api("/openai/pricing/reset", { method: "POST", body: "{}" });
          onUpdateState(value);
          setMsg({ ok: true, text: t("openAiPricingSaved") });
        } catch (err) {
          setMsg({ ok: false, text: err instanceof Error ? err.message : String(err) });
        } finally {
          setBusy(false);
        }
      }, [onUpdateState, t]);

      const updateRateField = useCallback((modelId, field, rawValue) => {
        const num = Number(rawValue);
        setPricingDraft((prev) => ({
          ...prev,
          [modelId]: {
            ...(prev[modelId] || { input: 0, cachedInput: 0, output: 0, reasoning: 0 }),
            [field]: Number.isFinite(num) && num >= 0 ? num : 0,
          },
        }));
      }, []);

      const totals = (openAiState && openAiState.totals) || {};
      const accounts = (openAiState && Array.isArray(openAiState.accounts)) ? openAiState.accounts : [];
      const totalTokens = (totals.inputTokens || 0) + (totals.cacheReadTokens || 0) + (totals.outputTokens || 0) + (totals.reasoningTokens || 0);
      const pricingModelIds = useMemo(() => {
        const enabledIds = (openAiState && Array.isArray(openAiState.enabledModelIds)) ? openAiState.enabledModelIds : [];
        const allPricingIds = Object.keys(pricingDraft || {});
        const ordered = [...enabledIds];
        for (const id of allPricingIds) {
          if (!ordered.includes(id)) ordered.push(id);
        }
        return ordered;
      }, [openAiState, pricingDraft]);

      return React.createElement("section", { className: "dsha-card dsha-model-card" },
        React.createElement("div", { className: "dsha-model-head" },
          React.createElement("div", null,
            React.createElement("div", { className: "dsha-model-title" }, t("openAiTitle")),
            React.createElement("div", { className: "dsha-model-desc" }, t("openAiDesc")),
          ),
          React.createElement("div", { className: "dsha-mini-actions" },
            React.createElement("button", { className: "dsha-mini-btn", disabled: busy, onClick: onRefresh }, t("openAiRefreshStats")),
            accounts.length > 0 && React.createElement("button", { className: "dsha-mini-btn", disabled: busy, onClick: () => resetUsage(undefined) }, t("openAiResetAllUsage")),
          ),
        ),
        React.createElement("label", { className: "dsha-proxy-toggle", style: { marginTop: 4 } },
          React.createElement("input", {
            className: "dsha-check",
            type: "checkbox",
            checked: !!(openAiState && openAiState.enabled),
            disabled: busy,
            onChange: (event) => toggleGateway(event.target.checked),
          }),
          React.createElement("span", null, t("openAiEnabled")),
        ),
        React.createElement("div", { className: "dsha-oai-url-row" },
          React.createElement("span", { className: "dsha-field", style: { flexShrink: 0 } }, t("openAiBaseUrl")),
          React.createElement("code", { className: "dsha-oai-url-box" }, baseUrl),
          React.createElement("button", {
            className: "dsha-btn",
            onClick: () => handleCopy(baseUrl, "baseurl"),
          }, copiedId === "baseurl" ? t("openAiCopied") : t("openAiCopy")),
        ),
        React.createElement("div", { className: "dsha-oai-stats" },
          React.createElement("div", { className: "dsha-oai-stat" },
            React.createElement("div", { className: "dsha-oai-stat-label" }, t("openAiStatAccounts")),
            React.createElement("div", { className: "dsha-oai-stat-val" }, `${totals.activeAccounts || 0} / ${totals.accounts || 0}`),
          ),
          React.createElement("div", { className: "dsha-oai-stat" },
            React.createElement("div", { className: "dsha-oai-stat-label" }, t("openAiStatRequests")),
            React.createElement("div", { className: "dsha-oai-stat-val" }, String(totals.requests || 0)),
          ),
          React.createElement("div", { className: "dsha-oai-stat" },
            React.createElement("div", { className: "dsha-oai-stat-label" }, t("openAiStatTokens")),
            React.createElement("div", { className: "dsha-oai-stat-val" }, formatTokens(totalTokens)),
          ),
          React.createElement("div", { className: "dsha-oai-stat" },
            React.createElement("div", { className: "dsha-oai-stat-label" }, t("openAiStatCost")),
            React.createElement("div", { className: "dsha-oai-stat-val dsha-oai-cost" }, formatUsd(totals.costUsd || 0)),
          ),
        ),
        React.createElement("div", { className: "dsha-oai-create" },
          React.createElement("div", { className: "dsha-group-title" }, t("openAiCreateTitle")),
          React.createElement("div", { className: "dsha-oai-create-grid" },
            React.createElement("label", { className: "dsha-field" },
              React.createElement("span", null, t("openAiAccountName")),
              React.createElement("input", {
                className: "dsha-oai-input",
                type: "text",
                placeholder: t("openAiAccountNamePh"),
                value: newName,
                disabled: busy,
                onChange: (event) => setNewName(event.target.value),
              }),
            ),
            React.createElement("label", { className: "dsha-field" },
              React.createElement("span", null, t("openAiAccountBudget")),
              React.createElement("input", {
                className: "dsha-oai-input",
                type: "number",
                min: 0,
                step: "0.01",
                placeholder: t("openAiAccountBudgetPh"),
                value: newBudget,
                disabled: busy,
                onChange: (event) => setNewBudget(event.target.value),
              }),
            ),
            React.createElement("label", { className: "dsha-field" },
              React.createElement("span", null, t("openAiAccountNote")),
              React.createElement("input", {
                className: "dsha-oai-input",
                type: "text",
                placeholder: t("openAiAccountNotePh"),
                value: newNote,
                disabled: busy,
                onChange: (event) => setNewNote(event.target.value),
              }),
            ),
            React.createElement("button", {
              className: "dsha-btn dsha-btn-primary",
              disabled: busy,
              onClick: createAccount,
            }, busy ? t("openAiCreating") : t("openAiCreateBtn")),
          ),
        ),
        accounts.length === 0
          ? React.createElement("div", { className: "dsha-empty", style: { marginTop: 12 } }, t("openAiNoAccounts"))
          : React.createElement("div", { className: "dsha-oai-list" },
              accounts.map((account) => React.createElement(OpenAiAccountCard, {
                key: account.id,
                account,
                busy,
                copiedId,
                onCopy: handleCopy,
                onToggleEnabled: (id, enabled) => updateAccount({ id, enabled }),
                onRotateKey: (id) => updateAccount({ id, rotateKey: true }),
                onEditBudget: editBudget,
                onResetUsage: resetUsage,
                onDelete: deleteAccount,
                t,
              })),
            ),
        React.createElement("div", { style: { marginTop: 14 } },
          React.createElement("div", { className: "dsha-group-head", style: { marginBottom: 4 } },
            React.createElement("span", { className: "dsha-group-title" }, t("openAiPricingTitle")),
            React.createElement("div", { className: "dsha-mini-actions" },
              showPricing && React.createElement("button", { className: "dsha-mini-btn", disabled: busy, onClick: savePricing }, t("openAiPricingSave")),
              showPricing && React.createElement("button", { className: "dsha-mini-btn", disabled: busy, onClick: resetPricing }, t("openAiPricingReset")),
              React.createElement("button", { className: "dsha-mini-btn", onClick: () => setShowPricing((v) => !v) }, showPricing ? t("openAiPricingHide") : t("openAiPricingShow")),
            ),
          ),
          showPricing && React.createElement("div", { className: "dsha-oai-table-wrap" },
            React.createElement("table", { className: "dsha-oai-table" },
              React.createElement("thead", null,
                React.createElement("tr", null,
                  React.createElement("th", null, t("openAiModelCol")),
                  React.createElement("th", null, t("openAiInCol")),
                  React.createElement("th", null, t("openAiCacheCol")),
                  React.createElement("th", null, t("openAiOutCol")),
                  React.createElement("th", null, t("openAiThinkCol")),
                ),
              ),
              React.createElement("tbody", null,
                pricingModelIds.map((modelId) => {
                  const rate = pricingDraft[modelId] || { input: 0, cachedInput: 0, output: 0, reasoning: 0 };
                  return React.createElement("tr", { key: modelId },
                    React.createElement("td", null, modelId),
                    ["input", "cachedInput", "output", "reasoning"].map((field) =>
                      React.createElement("td", { key: field },
                        React.createElement("input", {
                          className: "dsha-oai-rate-input",
                          type: "number",
                          min: 0,
                          step: "0.01",
                          disabled: busy,
                          value: rate[field] ?? 0,
                          onChange: (event) => updateRateField(modelId, field, event.target.value),
                        }),
                      ),
                    ),
                  );
                }),
              ),
            ),
          ),
          React.createElement("div", { className: "dsha-note" }, t("openAiPricingNote")),
        ),
        msg && React.createElement("div", {
          className: `dsha-message ${msg.ok ? "dsha-message-ok" : "dsha-message-error"}`,
        }, msg.text),
      );
    }

    function AntigravitySettings({ ctx }) {
      const [, setLocaleRev] = useState(0);
      useEffect(() => {
        if (!ctx || !ctx.locale || typeof ctx.locale.subscribe !== "function") return;
        return ctx.locale.subscribe(() => {
          setLocaleRev((r) => r + 1);
        });
      }, [ctx]);

      const tr = useMemo(() => createTranslator(ctx), [ctx]);

      const [status, setStatus] = useState({ loading: true });
      const [quota, setQuota] = useState(undefined);
      const [modelConfig, setModelConfig] = useState(undefined);
      const [busy, setBusy] = useState(false);
      const [modelBusy, setModelBusy] = useState(false);
      const [proxyEnabled, setProxyEnabled] = useState(false);
      const [proxyPort, setProxyPort] = useState("7890");
      const [proxyBusy, setProxyBusy] = useState(false);
      const [proxyTesting, setProxyTesting] = useState(false);
      const [proxyMessage, setProxyMessage] = useState(undefined);
      const [error, setError] = useState("");
      const pollRef = useRef(undefined);
      // [local-patch] 远程登录（浏览器不在服务器本机）
      const [remoteOpen, setRemoteOpen] = useState(false);
      const [remoteUrl, setRemoteUrl] = useState("");
      const [remoteBusy, setRemoteBusy] = useState(false);
      const [remoteMessage, setRemoteMessage] = useState(undefined);
      const [openAiState, setOpenAiState] = useState(undefined);

      const refreshOpenAi = useCallback(async () => {
        const value = await api("/openai");
        setOpenAiState(value);
        return value;
      }, []);

      const refreshStatus = useCallback(async () => {
        const value = await api("/status");
        setStatus({ loading: false, ...value });
        if (value.quota) setQuota(value.quota);
        if (value.models) setModelConfig(value.models);
        return value;
      }, []);

      const refreshProxy = useCallback(async () => {
        const value = await api("/proxy");
        setProxyEnabled(!!value.enabled);
        setProxyPort(String(value.port || 7890));
        if (value.error) setProxyMessage({ ok: false, text: value.error });
        return value;
      }, []);

      const saveProxy = useCallback(async () => {
        setProxyBusy(true);
        setProxyMessage(undefined);
        try {
          const value = await api("/proxy", {
            method: "POST",
            body: JSON.stringify({ enabled: proxyEnabled, port: Number(proxyPort) }),
          });
          setProxyEnabled(!!value.enabled);
          setProxyPort(String(value.port));
          setProxyMessage({ ok: true, text: tr("proxySaved") });
        } catch (err) {
          setProxyMessage({ ok: false, text: err instanceof Error ? err.message : String(err) });
        } finally {
          setProxyBusy(false);
        }
      }, [proxyEnabled, proxyPort, tr]);

      const testProxy = useCallback(async () => {
        setProxyTesting(true);
        setProxyMessage(undefined);
        try {
          const value = await api("/proxy/test", {
            method: "POST",
            body: JSON.stringify({ port: Number(proxyPort) }),
          });
          setProxyMessage(value.ok
            ? { ok: true, text: tr("proxyTestOk", { status: value.status, ms: value.latencyMs }) }
            : { ok: false, text: tr("proxyTestFail", { message: value.error || "unknown error" }) });
        } catch (err) {
          setProxyMessage({ ok: false, text: tr("proxyTestFail", { message: err instanceof Error ? err.message : String(err) }) });
        } finally {
          setProxyTesting(false);
        }
      }, [proxyPort, tr]);

      const refreshQuota = useCallback(async () => {
        setBusy(true);
        setError("");
        try {
          const value = await api("/quota", { method: "POST" });
          setQuota(value);
          if (value.models) setModelConfig(value.models);
          await refreshStatus();
          void refreshOpenAi().catch(() => {});
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        } finally {
          setBusy(false);
        }
      }, [refreshOpenAi, refreshStatus]);

      useEffect(() => {
        installStyle();
        initNavObserver();
        patchNavIcon();
        let cancelled = false;
        void refreshOpenAi().catch(() => {});
        void refreshProxy().catch((err) => {
          if (!cancelled) setProxyMessage({ ok: false, text: err instanceof Error ? err.message : String(err) });
        });
        void refreshStatus()
          .then((value) => {
            if (!cancelled && value.authenticated) void refreshQuota();
          })
          .catch((err) => {
            if (!cancelled) {
              setStatus({ loading: false, authenticated: false });
              setError(err instanceof Error ? err.message : String(err));
            }
          });
        return () => {
          cancelled = true;
          if (pollRef.current !== undefined) window.clearInterval(pollRef.current);
        };
      }, [refreshOpenAi, refreshProxy, refreshQuota, refreshStatus]);

      const startLogin = useCallback(async () => {
        setBusy(true);
        setError("");
        try {
          const value = await api("/login", { method: "POST" });
          if (value.authUrl) window.open(value.authUrl, "_blank", "noopener,noreferrer");
          if (pollRef.current !== undefined) window.clearInterval(pollRef.current);
          pollRef.current = window.setInterval(async () => {
            try {
              const next = await refreshStatus();
              if (next.login && next.login.status === "complete") {
                window.clearInterval(pollRef.current);
                pollRef.current = undefined;
                await refreshQuota();
              }
              if (next.login && next.login.status === "error") {
                window.clearInterval(pollRef.current);
                pollRef.current = undefined;
                setError(next.login.error || tr("loginFailed"));
              }
            } catch (err) {
              setError(err instanceof Error ? err.message : String(err));
            }
          }, 2000);
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        } finally {
          setBusy(false);
        }
      }, [refreshQuota, refreshStatus, tr]);

      // [local-patch] 远程登录：不依赖服务器本机的回环回调，靠粘贴地址栏链接收尾。
      const startRemoteLogin = useCallback(async () => {
        setRemoteBusy(true);
        setRemoteMessage(undefined);
        setError("");
        try {
          const value = await api("/login", {
            method: "POST",
            body: JSON.stringify({ manual: true }),
          });
          setRemoteOpen(true);
          if (value.authUrl) window.open(value.authUrl, "_blank", "noopener,noreferrer");
          setRemoteMessage({ ok: true, text: tr("remoteOpened") });
          if (pollRef.current !== undefined) window.clearInterval(pollRef.current);
          pollRef.current = window.setInterval(async () => {
            try {
              const next = await refreshStatus();
              if (next.login && next.login.status === "complete") {
                window.clearInterval(pollRef.current);
                pollRef.current = undefined;
                await refreshQuota();
              }
            } catch {
              // 轮询失败不打扰用户，下一次再来
            }
          }, 3000);
        } catch (err) {
          setRemoteMessage({ ok: false, text: err instanceof Error ? err.message : String(err) });
        } finally {
          setRemoteBusy(false);
        }
      }, [refreshQuota, refreshStatus, tr]);

      const submitRemoteCallback = useCallback(async () => {
        const raw = remoteUrl.trim();
        if (!raw) {
          setRemoteMessage({ ok: false, text: tr("remoteNeedUrl") });
          return;
        }
        setRemoteBusy(true);
        setRemoteMessage(undefined);
        setError("");
        try {
          const done = await api("/complete", {
            method: "POST",
            body: JSON.stringify({ callbackUrl: raw }),
          });
          if (pollRef.current !== undefined) {
            window.clearInterval(pollRef.current);
            pollRef.current = undefined;
          }
          await refreshStatus();
          await refreshQuota();
          setRemoteUrl("");
          setRemoteMessage({ ok: true, text: tr("remoteOk", { email: (done && done.email) || "" }) });
        } catch (err) {
          setRemoteMessage({ ok: false, text: err instanceof Error ? err.message : String(err) });
        } finally {
          setRemoteBusy(false);
        }
      }, [refreshQuota, refreshStatus, remoteUrl, tr]);

      const logout = useCallback(async () => {
        setBusy(true);
        setError("");
        try {
          const value = await api("/logout", { method: "POST" });
          setStatus({ loading: false, ...value });
          setQuota(undefined);
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        } finally {
          setBusy(false);
        }
      }, []);

      const saveModels = useCallback(async (enabledModelIds) => {
        setModelBusy(true);
        setError("");
        try {
          const value = await api("/models", {
            method: "POST",
            body: JSON.stringify({ enabledModelIds }),
          });
          setModelConfig(value);
          void refreshOpenAi().catch(() => {});
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        } finally {
          setModelBusy(false);
        }
      }, [refreshOpenAi]);

      const toggleModel = useCallback((modelId, enabled) => {
        const current = new Set(modelConfig && Array.isArray(modelConfig.enabledModelIds) ? modelConfig.enabledModelIds : []);
        if (enabled) current.add(modelId);
        else current.delete(modelId);
        void saveModels([...current]);
      }, [modelConfig, saveModels]);

      const setAllModels = useCallback((enabled) => {
        const ids = enabled && modelConfig && Array.isArray(modelConfig.options)
          ? modelConfig.options.map((option) => option.id)
          : [];
        void saveModels(ids);
      }, [modelConfig, saveModels]);

      const quotaGroups = useMemo(() => {
        if (!quota) return [];
        if (Array.isArray(quota.groups) && quota.groups.length > 0) {
          return quota.groups;
        }
        if (Array.isArray(quota.bucketRows) && quota.bucketRows.length > 0) {
          const map = new Map();
          for (const b of quota.bucketRows) {
            const grp = b.group || "Quota";
            if (!map.has(grp)) map.set(grp, []);
            map.get(grp).push(b);
          }
          return [...map.entries()].map(([displayName, buckets]) => ({ displayName, buckets }));
        }
        return [];
      }, [quota]);

      const fallbackModelRows = useMemo(() => {
        if (quotaGroups.length > 0) return [];
        if (!quota || !Array.isArray(quota.modelRows)) return [];
        return quota.modelRows.filter((row) => typeof row.remainingFraction === "number");
      }, [quota, quotaGroups]);

      const modelOptions = useMemo(() => {
        const options = modelConfig && Array.isArray(modelConfig.options) ? modelConfig.options : [];
        return [...options].sort(compareAntigravityModelOptions);
      }, [modelConfig]);
      const plan = quota && quota.planLabel ? quota.planLabel : "";
      const isUltra = /ultra/i.test(plan);
      const isPro = isUltra || /pro|paid|plus/i.test(plan);
      const planBadge = isUltra ? "ULTRA" : "PRO";
      const email = status.email || (status.loading ? tr("loading") : tr("notSignedIn"));

      return React.createElement("div", { className: "dsha-wrap" },
        React.createElement("div", { className: "dsha-page-head" },
          React.createElement(AntigravityIcon, { size: 24, className: "dsha-brand-icon" }),
          React.createElement("h2", { className: "dsha-page-title" }, "Antigravity"),
        ),
        React.createElement("p", { className: "dsha-page-desc" }, tr("pageDesc")),
        React.createElement("section", { className: "dsha-card" },
          React.createElement("div", { className: "dsha-head" },
            React.createElement("div", { className: "dsha-title" },
              React.createElement(AntigravityIcon, { size: 18, className: "dsha-brand-icon" }),
              React.createElement("span", null, tr("currentAccount")),
            ),
            React.createElement("div", { className: "dsha-actions" },
              !status.authenticated && React.createElement("button", { className: "dsha-btn dsha-btn-primary", disabled: busy, onClick: startLogin }, busy ? tr("loggingIn") : tr("login")),
              status.authenticated && React.createElement("button", { className: "dsha-btn dsha-btn-primary", disabled: busy, onClick: refreshQuota }, busy ? tr("refreshing") : tr("refresh")),
              status.authenticated && React.createElement("button", { className: "dsha-btn", disabled: busy, onClick: logout }, tr("logout")),
            ),
          ),
          React.createElement("div", { className: "dsha-account" },
            React.createElement("div", { className: "dsha-email" },
              React.createElement("span", { className: "dsha-email-mark", "aria-hidden": "true" }),
              React.createElement("span", { className: "dsha-email-text" }, email),
            ),
            isPro && React.createElement("span", { className: "dsha-badge" },
              React.createElement("span", { className: "dsha-diamond", "aria-hidden": "true" }),
              planBadge,
            ),
          ),
          !status.authenticated && React.createElement("div", { className: "dsha-empty" }, tr("notSignedInDesc")),
          status.authenticated && !quota && React.createElement("div", { className: "dsha-empty" }, busy ? tr("fetchingQuota") : tr("noQuotaDesc")),
          status.authenticated && (quotaGroups.length > 0 || fallbackModelRows.length > 0) && React.createElement("div", { className: "dsha-quota-title" }, tr("quota")),
          status.authenticated && quotaGroups.map((group, index) => {
            const isCyan = /claude|gpt|3p|openai|anthropic/i.test(`${group.displayName || ""} ${group.description || ""}`);
            return React.createElement(QuotaGroup, {
              key: group.displayName || index,
              group,
              accent: isCyan ? "cyan" : "green",
              t: tr,
            });
          }),
          status.authenticated && quotaGroups.length === 0 && fallbackModelRows.map((row, index) => {
            const isCyan = /claude|gpt|3p|openai|anthropic/i.test(`${row.id || ""} ${row.label || ""}`);
            return React.createElement(QuotaRow, {
              key: row.id || row.label || index,
              row,
              accent: isCyan ? "cyan" : "green",
              t: tr,
            });
          }),
          error && React.createElement("div", { className: "dsha-error" }, error),
          quota && React.createElement("div", { className: "dsha-note" },
            tr("updatedAt", { time: new Date(quota.fetchedAt).toLocaleString() }),
          ),
        ),
        !status.authenticated && React.createElement("section", { className: "dsha-card dsha-model-card" },
          React.createElement("div", { className: "dsha-model-head" },
            React.createElement("div", null,
              React.createElement("div", { className: "dsha-model-title" }, tr("remoteTitle")),
              React.createElement("div", { className: "dsha-model-desc" }, tr("remoteDesc")),
            ),
            React.createElement("div", { className: "dsha-mini-actions" },
              React.createElement("button", {
                className: "dsha-btn",
                disabled: remoteBusy,
                onClick: startRemoteLogin,
              }, remoteBusy ? tr("remoteStarting") : tr("remoteStart")),
            ),
          ),
          (remoteOpen || remoteMessage) && React.createElement("div", { style: { marginTop: 12 } },
            React.createElement("input", {
              className: "dsha-remote-input",
              type: "text",
              spellCheck: false,
              autoComplete: "off",
              placeholder: tr("remotePlaceholder"),
              value: remoteUrl,
              disabled: remoteBusy,
              onChange: (event) => setRemoteUrl(event.target.value),
            }),
            React.createElement("div", { className: "dsha-remote-actions" },
              React.createElement("button", {
                className: "dsha-btn dsha-btn-primary",
                disabled: remoteBusy || !remoteUrl.trim(),
                onClick: submitRemoteCallback,
              }, remoteBusy ? tr("remoteSubmitting") : tr("remoteSubmit")),
            ),
          ),
          remoteMessage && React.createElement("div", {
            className: `dsha-message ${remoteMessage.ok ? "dsha-message-ok" : "dsha-message-error"}`,
          }, remoteMessage.text),
        ),
        React.createElement("section", { className: "dsha-card dsha-model-card" },
          React.createElement("div", { className: "dsha-proxy-row" },
            React.createElement("div", { className: "dsha-proxy-main" },
              React.createElement("div", { className: "dsha-model-title" }, tr("proxyTitle")),
              React.createElement("div", { className: "dsha-model-desc" }, tr("proxyDesc")),
              React.createElement("label", { className: "dsha-proxy-toggle" },
                React.createElement("input", {
                  className: "dsha-check",
                  type: "checkbox",
                  checked: proxyEnabled,
                  disabled: proxyBusy,
                  onChange: (event) => setProxyEnabled(event.target.checked),
                }),
                React.createElement("span", null, tr("proxyEnabled")),
              ),
            ),
            React.createElement("div", { className: "dsha-proxy-controls" },
              React.createElement("label", { className: "dsha-field" },
                React.createElement("span", null, tr("proxyPort")),
                React.createElement("input", {
                  className: "dsha-input",
                  type: "number",
                  min: 1,
                  max: 65535,
                  step: 1,
                  value: proxyPort,
                  disabled: proxyBusy || proxyTesting,
                  onChange: (event) => setProxyPort(event.target.value),
                }),
              ),
              React.createElement("button", {
                className: "dsha-btn",
                disabled: proxyBusy || proxyTesting,
                onClick: testProxy,
              }, proxyTesting ? tr("proxyTesting") : tr("proxyTest")),
              React.createElement("button", {
                className: "dsha-btn dsha-btn-primary",
                disabled: proxyBusy || proxyTesting,
                onClick: saveProxy,
              }, proxyBusy ? tr("proxySaving") : tr("proxySave")),
            ),
          ),
          React.createElement("div", { className: "dsha-note" }, tr("proxyPortHint", { port: proxyPort || "7890" })),
          proxyMessage && React.createElement("div", {
            className: `dsha-message ${proxyMessage.ok ? "dsha-message-ok" : "dsha-message-error"}`,
          }, proxyMessage.text),
        ),
        status.authenticated && React.createElement("section", { className: "dsha-card dsha-model-card" },
          React.createElement("div", { className: "dsha-model-head" },
            React.createElement("div", null,
              React.createElement("div", { className: "dsha-model-title" }, tr("modelSelector")),
              React.createElement("div", { className: "dsha-model-desc" }, tr("modelSelectorDesc")),
            ),
            React.createElement("div", { className: "dsha-mini-actions" },
              React.createElement("button", { className: "dsha-mini-btn", disabled: modelBusy, onClick: () => setAllModels(true) }, tr("selectAll")),
              React.createElement("button", { className: "dsha-mini-btn", disabled: modelBusy, onClick: () => setAllModels(false) }, tr("unselectAll")),
            ),
          ),
          modelOptions.length === 0
            ? React.createElement("div", { className: "dsha-empty" }, tr("loadingModels"))
            : React.createElement("div", { className: "dsha-model-list" },
                modelOptions.map((option) => React.createElement(ModelOptionRow, {
                  key: option.id,
                  option,
                  disabled: modelBusy,
                  onToggle: toggleModel,
                  t: tr,
                })),
              ),
          React.createElement("div", { className: "dsha-note" }, tr("modelSelectorNote")),
        ),
        status.authenticated && React.createElement(OpenAiGatewaySection, {
          openAiState,
          onRefresh: () => void refreshOpenAi().catch(() => {}),
          onUpdateState: setOpenAiState,
          t: tr,
        }),
      );
    }

    return {
      inject: ["slots", "locale"],
      apply(ctx) {
        installStyle();
        initNavObserver();
        if (ctx.locale && typeof ctx.locale.register === "function") {
          ctx.locale.register(NS, { zh, en });
        }
        ctx.slots.inject("settings.section", () => ctx.slots.register({
          name: "settings.section",
          id: "antigravity",
          order: 12,
          label: () => "Antigravity",
        }, (props) => React.createElement(AntigravitySettings, { ...props, ctx })));
        try {
          ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
            name: "settings.section.icon",
            id: "antigravity",
          }, ({ size = 16 } = {}) => React.createElement(AntigravityIcon, { size })));
        } catch {
          // Older DSH builds without settings.section.icon fall back to initNavObserver.
        }
      },
    };
  },
});
