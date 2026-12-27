# de-minijob-midijob 接手紀錄

## 目標與使用情境

- 專案名稱：`de-minijob-midijob`（`Minijob & Midijob Rechner` / `Minijob & Midijob Net Calc`）
- 地區分類：**`(A)` 類硬法規／硬格式地區限定**，地區代碼 **`DE`**（公開清單標記 `data-region="DE"`）。
- 使用情境：德國兼職／打工族於手機或電腦端即時試算每月總薪資屬於 Minijob（2026 年 603 € / 2025 年 556 €）或 Midijob Übergangsbereich（上限 2,000 €），計算漸進式社保扣款（KV/RV/AV/PV）、預估實領（SV-Netto）與安全不超標月工時。

## 使用者已確認的偏好、專案例外及原因

- 介面語系依 `webapp-kit/languages.md` (A) 類硬地區限定 App 條款，Beta 期內文 UI 僅實作德語（`de`）＋英語（`en`），其餘語系回退 `en`；`tools/directory-names.json` 已填齊完整 18 語系簡短名稱並標明德國／DE 適用範圍。
- 版本標記為 **`v001 · Beta`**（頂部純文字顯示 `v001 · Beta by TaiOne`）。
- 分享按鈕（R053）依「互動／帶參數試算工具」置於主頁頂列，將參數編入 `#y=...&g=...&w=...` 片段以便分享試算情境，不透過 URL query 或統計外洩。

## 檔案分工、資料保存、版本與快取機制

- `index.html`、`style.css`、`app.js`、`locales.js`、`site.js`、`download.js`、`versions.js`、`version.js`、`sw.js`、`manifest.webmanifest`。
- 資料保存：僅於 `localStorage` 保存 `de-minijob-midijob.language` 與 `de-minijob-midijob.state`（含 `schemaVersion: 1`，皆包於 `try/catch`），並僅使用 `getItem`/`setItem`/`removeItem` 以相容 `tools/history.mjs` 版本隔離。
- 單檔離線版：`offline.html` 由 `node tools/offline.mjs` / `prepare-preview.mjs` 產製，含完整 MIT 授權與離線白名單 feedback 連結。

## 單檔離線版產生與驗收、授權和素材來源

- 自行繪製幾何 PNG 圖示（`tools/icons.mjs`），無外部字型、無執行期 CDN。
- `tools/verify.mjs` 驗證離線單檔一致性、CSP 隔離、`GoatCounter` 隱私隔離及 2025/2026 法定計算公式。

## 本機預覽、測試、建置及發布指令

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs de-minijob-midijob
node ../webapp-kit/tools/stability-smoke.mjs de-minijob-midijob
node tools/preview.mjs
```

發布流程：

```sh
node ../webapp-kit/tools/publish-app.mjs de-minijob-midijob --publish --queue
```

## GitHub 儲存庫、分支、Pages 來源、正式網址

- 儲存庫：`peterkuo/de-minijob-midijob`（公開，`main` 分支，GitHub Pages 來源 `main` `/`）
- 正式網址：`https://peterkuo.github.io/de-minijob-midijob/`
- GitHub Pages 部署：Deployment ID `8856889721` 狀態 `success`（`v001 · Beta`，程式首次提交 `1d71f1d7acc3f83fa66baedb854f61c2e5256d22`）。
- 公開清單投遞：已透過 `publish-app.mjs de-minijob-midijob --publish --queue` 投遞至 `webApps` 佇列（`directory_queue` `#200`，標註 `(A)` 類地區代碼 `DE`、`data-region="DE"`）。
- 本機測試清單：已透過 `catalog.mjs --add` 登錄並刷新 Local 清單。

## 已測項目與結果、實機待測項目

- `node --test tools/verify.mjs`：20/20 PASS（含 2025 556 € / 2026 603 € Minijob、Midijob § 20 Abs. 2a SGB IV 漸進公式、BBG 上限、DE/EN 語系與英文回退、18 語系 `directory-names.json`、單檔 `offline.html` 一致性、GoatCounter 隱私隔離與無孤兒控件）。
- `node ../webapp-kit/tools/stability-lint.mjs de-minijob-midijob --strict`：PASS（0 error, 0 warn）。
- `node ../webapp-kit/tools/stability-smoke.mjs de-minijob-midijob`：5/5 gates PASS。
- 無頭 Edge CDP 實測（`1280×800` 與 `390×844` + `file://offline.html`）：0 `console.error`/`pageerror`、0 水平溢位、全可見互動控件 `elementFromPoint` 通過、手機按鈕全達 `≥ 44×44px`、`localStorage` 重整保留、Reset/Undo 正常。
- 待測項目：本機網路對 `peterkuo.github.io:443` 連線逾時，尚未在本機以 HTTP 直接取回正式站網頁內容，待實機或外網環境確認。

## 已知限制與下一步

- Beta 期僅提供 `de` / `en` UI；轉正前需通過 5 角色黑盒假人驗貨（Persona QA）並評估是否補齊 18 語系 UI。
- 公開清單 `webApps` 佇列 `#200` 待 `webApps` 窗口執行 `directory-queue.mjs flush` 合併發布並加上 `data-region="DE"` 與 `Beta` 標籤。
- Lohnsteuer（所得稅）因涉及 Steuerklasse I–VI、教會稅與個人免稅額未納入扣除，結果已明確標註為 `SV-Netto` 並附上免責聲明。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
