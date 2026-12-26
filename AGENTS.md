# de-minijob-midijob 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 本專案特有需求與地區定位

- **地區類別與代碼**：依 `webapp-kit/languages.md`，本工具為 **(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`DE`**（公開清單標記 `data-region="DE"`）。
- **介面語系豁免條款（Beta 期）**：依 `webapp-kit/languages.md` 與啟動授權，本產品內文 UI **僅提供目標國母語（`de`）與英文（`en`）**，其餘瀏覽器語系一律安全回退至 `en`；公開清單 `tools/directory-names.json` 仍維持完整 18 語系簡短名稱並標示適用地區（DE / Germany / 德國）。日後轉正前可再評估是否補齊 18 語系 UI。
- **核心功能**：依德國 § 8 & § 20 Abs. 2a SGB IV（支援 2026 年 603 € / 13.90 €/h / F=0.6619 與 2025 年 556 € / 12.82 €/h / F=0.6683）即時試算 Minijob vs. Midijob Übergangsbereich 漸進式社保減免、SV-Netto 實領與安全每月最高工時。
- **免責聲明**：於主結果區與「？」說明頁清楚標註「僅供本機試算參考，非正式稅務或法律意見」，並列出所依據之法條與年份參數來源。
- **版本狀態**：目前為 `v001 · Beta`（頁首顯示 `v001 · Beta` + 純文字 `by TaiOne`）。

## 通用作業流程

- 每次施工先依共用開工流程檢查規範更新與鎖。
- App 交付內容修改後執行 `node tools/prepare-preview.mjs` 編版並重建 `offline.html`，再跑 `node --test tools/verify.mjs`、共用庫 `stability-lint.mjs de-minijob-midijob` 與 `stability-smoke.mjs de-minijob-midijob`。
- 公開同步採 `node ../webapp-kit/tools/publish-app.mjs de-minijob-midijob --publish --queue` 投遞至 `webApps` 佇列。
