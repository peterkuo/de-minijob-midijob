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

## v003 本機候選

phase6 wave2 DE-MINIJOB-MIDIJOB-P1-001 超過第二門檻時提示仍指向 Midijob local_candidate、DE-MINIJOB-MIDIJOB-P3-001 說明缺少作品目錄入口 local_candidate。Chrome 與離線版原例、邊界及恢復紀錄見 _codex-review/lifecycle-20261229/phase6/wave2/T4/de-minijob-midijob.json。未提交、發布或獨立驗收。

## 本機交接

phase9 T4 v003 本機靜態增量。0 錯誤、11 警告 → 0 錯誤、2 警告。LAW_META、複核期限缺完整適用起訖、原始複核日及官方依據，兩項保留待查。 Chrome 桌機與手機尺寸、網頁與離線證據見 _codex-review/lifecycle-20261229/phase9/T4/de-minijob-midijob.json。未提交、發布或獨立驗收。

## v003 `calculator-kit` A 軌同位取代完成（2027-01-01）

- **架構換代**：已以純 L1 JSON 描述檔（`tools/calculator-kit/descriptor.json`，零 `eval`／零 L3 自訂外掛）與獨立 BigInt Oracle（`tools/oracles/index.json`，13 案例含 `docs/LAW-SPEC.md` 全部 5 筆 R0 算例）編譯出單庫自足產物（`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/*`、`tools/batch-profile.json`、`tools/batch-probes.mjs`），`app.js` 改為單引擎轉接（保留 `YEAR_PARAMS`、`calculateJobPay` 與 `safeHoursOver {zone}`、`copyWithSelection`、`#moreApps`、`data-region="DE"` 等全部既有功能與 v003 本機修補）。
- **Parity Matrix**：
  - `preserved`：2026（603 € / 13.90 €/h / F=0.6619）與 2025（556 € / 12.82 €/h / F=0.6683）雙年度切換（以半開區間 `ruleSets` 隔離）、SV-Netto 分項對照表、0–2,200 € 滑動費率 SVG 曲線、DE/EN 語系切換與 18 語 `directory-names.json`、R053 `#fragment` 分享、R110 `#moreApps`、Reset/Undo Toast、離線單檔 `offline.html` 與 `sw.js` 預快取。
  - `improved`：導出完整 `LAW_META` 與 `checkReviewDue()`（`reviewDue: 2027-01-01`，未擅自順延）、新增低調跨年度黃條 `#lawReviewBanner`、新增 `hashchange` 監聽、新增統一 `OutputSnapshot` 無效輸入撤回（含隱藏 SVG `#curveDot`/`#curveMarkerLine` 與停用分享鈕）、`v1 ↔ v2` 無損遷移並保留 `v1` 鏡像供無損回退、說明頁補官方純文字來源與查核日。
  - `corrected`：2,500 組三方對拍抓出並修正舊版 IEEE-754 浮點捨入誤差 201 筆（代表例：`5,812.50 €` 健保/長照封頂 `5812.50 × 0.018 = 104.625` 舊版錯捨 `104.62 €` → 新版精確 HALF_UP **`104.63 €`**，總員工 SV `1,508.91` → **`1,508.92 €`**；以及 1 筆 `safeHoursFloor` 浮點誤差）。
- **驗收結果**：
  - `check-law-spec.mjs de-minijob-midijob --require-r0-verified`：`R0-VERIFIED` PASS。
  - `verify-calc-app.mjs de-minijob-midijob --require-law-spec --smoke`：PASS（13/13 Oracle、21/21 `tools/verify.mjs`、9/9 R230、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates**）。
  - 三方對拍與突變：2,500 組新版 vs 獨立精確公式 **0 誤差**、10,000/10,000 性質不變量 PASS、6/6 故意破壞 Mutation 全攔截、雙向遷移回退演練 PASS。
  - 雙端實測截圖自評（無頭 Chromium `1280×800` / `390×844` / `file://offline.html`）：頂列雙端皆 `51px`、桌機 `shRatio=1.09`、手機按鈕最小 `44px`、0 溢位 / 0 console error、Super-slider（`5000` 不被 `2500` 拉回）PASS、撤回與恢復 PASS；自評 **94/100**（0 P0 / 0 P1）。
- **待辦**：`tools/oracles/index.json` 之 2025 年份歷史參數未更動（維持與 v001–v003 相同）；明日（2027-01-02）過 `reviewDue` 後 `#lawReviewBanner` 會自動亮起低調黃條提醒複核 2027 年新法規，計算功能照常開放。
