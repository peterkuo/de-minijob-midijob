# de-minijob-midijob 專案知識庫

> 最後壓縮日期：2026-12-26
> 本檔為 `de-minijob-midijob` 專案專屬知識。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓德國兼職與打工族在 1 秒內算清楚「多做幾小時會不會跨過 Minijob 門檻、進入 Midijob 後實領怎麼變、安全月工時上限是多少」，100% 本機離線計算、零上傳。

### 🏛️ 不可動憲法原則
- 歸屬 **(A) 類硬法規地區限定**（`data-region="DE"`），試算結果與「？」頁必須誠實標明僅供本機參考、非正式稅務或法律意見，並區分 `SV-Netto`（不含所得稅 Lohnsteuer）。
- 嚴守 `TASTE.md`：無印式低彩度實體工具質感、零廉價 emoji 按鈕、等寬數字防抖動。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-26`：「Calculates German Minijob (556 EUR threshold) vs Midijob Übergangsbereich sliding social contributions, net pay, and safe monthly hours for part-time workers.」
- `2026-12-26`：「產品內文 UI 只做目標國母語（de）＋英文（en），其餘語系安全回退至 en 或 de；tools/directory-names.json 仍須填齊 18 語系簡短名稱。」

## 💡 第二層：給人看的技術真相與決策依據

- **2025 vs. 2026 法定門檻差異**：德國法定最低工資自 2026-01-01 由 12,82 €/h 調升至 13,90 €/h，連動 Minijob 門檻由 **556 €** 調升至 **603 €**（Faktor F 由 0,6683 變為 0,6619，平均健保 Zusatzbeitrag 由 2,5% 變為 2,9%）。本工具預設 2026（603 €）並內建一鍵切換 2025（556 €），同時滿足兩種對帳需求。
- **為何沒有「懸崖效應」**：依 § 20 Abs. 2a SGB IV，員工貢獻基礎 `BE_AN = (2000 / (2000 - G)) * (AE - G)` 在剛超過 Minijob 門檻時接近 0 €，因此不存在「多賺 1 歐反而實領大跌」的舊式懸崖。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-26`｜結果採 `SV-Netto`（社保後、所得稅前）｜因 Lohnsteuer 依賴 Steuerklasse I–VI 與免稅額，未強迫使用者填報個資級稅務設定，改於畫面明示 `SV-Netto` 並於 Brutto ≥ 1.300 € 顯示提示。
- `2026-12-26`｜分享參數置於 URL `#` 片段｜不經過 query string 與 GoatCounter 統計，守住零上傳隱私底線。

## 📥 第四層：近期討論收件區（待壓縮）

- `2026-12-26`：建立 `de-minijob-midijob` `v001 · Beta`，完成核心引擎、SVG 曲線與自動化驗收。
- `2027-01-01`：完成 `calculator-kit` A 軌同位取代（`v003`）：以純 L1 JSON DAG（`tools/calculator-kit/descriptor.json`）與 `BigInt` 引擎取代手寫浮點運算，雙年度（2025/2026）改採半開區間 `ruleSets` 隔離並導出 `LAW_META`／`reviewDue: 2027-01-01`（不順延）。2,500 組三方對拍修正舊版 IEEE-754 浮點誤差 201 筆（如 `5,812.50 × 0.018 = 104.625` 舊版錯捨 `104.62 €` → 新版精確 **`104.63 €`**），並補齊統一 `OutputSnapshot` 無效撤回（含隱藏 SVG 標記點）、`hashchange` 監聽與 `v1 ↔ v2` 無損鏡像遷移。
