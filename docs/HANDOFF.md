# plug-voltage 專案交接

## 狀態總覽

- **狀態：本機已驗收提交，待 GH 發布員單線建倉與 Pages 發布**
- **專案路徑**：`C:\projects\webApp\plug-voltage`（獨立 Git，分支 `main`）
- **目前版號**：`v001 · Beta`（`version.js`: `const RELEASE = 'v001';`）
- **預計 GitHub 儲存庫**：`peterkuo/plug-voltage`（公開）
- **預計 Pages 網址**：`https://peterkuo.github.io/plug-voltage/`（分支 `main` 根目錄，純靜態免建置）
- **目錄分類**：(C) 可泛化工具（不標記 `data-region`）
- **英文 About 建議**：`Compare world plug diagrams (Types A-O), voltages, frequencies, and hair dryer compatibility across multiple destinations — offline and ad-free.`

## 目標與使用情境

- 對標 PlugMap / Travel Adapter（Top 100 #088），以 80/20 極簡介面提供：
  - 選取「出發地」與最多 **8 個旅遊目的地並排比較**（開箱預設依語系載入 3 個典型比較國家，如繁中 `TW → JP, GB, DE`）。
  - 內建 **15 種世界插頭規格（A–O）精密 SVG 插孔圖解** 與圖鑑彈窗。
  - **手機／筆電（100–240 V）** vs **吹風機／其他電器（100–127 V / 220–240 V / 100–240 V）** 變壓與頻率差異判斷，含高壓 A 型插座（菲律賓、中國、泰國、越南、祕魯等）及混合電壓國（巴西、古巴、貝里斯、蘇利南）安全警示。
  - 底部自動彙整「出發前攜帶建議」（去重整理必帶轉接頭與免轉接國）。
  - 分享比較清單（R053/R102）、移除目的地 4.5 秒 Undo Toast（R098/R099）、離線單檔下載（`Ctrl+S`/`⌘S`）、`localStorage` 容錯與網址片段深連結。

## 施工前查核與適用條件

- 查核日期：2026-12-26
- 已閱讀並對齊：`webapp-kit/AGENTS.md`、`START.md`、`publishing.md`、`design.md`、`languages.md`、`legal.md`、`docs/TASTE.md`。
- 裝置優先順序：一般全裝置工具（RWD `1280×800` 與 `390×844`）。
- 捷徑與啟動：支援 `#home=TW&dest=JP,GB,DE&dev=dryer&dv=110` 深連結，暫不提供 Siri `.shortcut`（非高頻語音啟動情境）。
- 分享按鈕歸類（R053）：帶參數設定型工具 → 主頁 `#shareBtn` 輸出可讀文字摘要與連結。
- 語言：`en` + `zh-TW` 完整原生翻譯，其餘 16 語系涵蓋共用殼層與主要介面字串（國家名稱採原生 `Intl.DisplayNames`）；`tools/directory-names.json` 18 語系已填妥並通過驗證。

## 檔案分工、資料保存與離線機制

- `index.html` / `style.css` / `app.js`：主介面、RWD 樣式與狀態／相容性邏輯。
- `data.js`：15 種 `PLUG_SPECS`、5 組熱門行程預設、`HOME_BY_LOCALE` 與 153 個國家／地區電壓頻率與插座資料。
- `plugs.js`：純向量 SVG 繪製 15 種世界插座正面圖解（零外部圖片）。
- `locales.js`：18 語系殼層與 App 翻譯字典。
- `site.js` / `sw.js` / `download.js` / `versions.js` / `version.js`：更新隔離（瀏覽器自動／安裝版手動）、離線快取、歷史版本按需載入、GoatCounter 統計（限定 `/plug-voltage/`）。
- `offline.html`：由 `node tools/prepare-preview.mjs` 自動打包的單檔離線版。
- `icons/app-{180,192,512}.png`：由 `tools/icons.mjs` 繪製的自製深鼠尾草綠插座圖示。
- 資料保存：`localStorage` 鍵 `plug-voltage.state`（含 `schemaVersion: 1`）與 `plug-voltage.language`，全部包 `try/catch`。

## 正式站瀏覽統計與意見箱

- GoatCounter：`https://taione.goatcounter.com/count`，僅於 `https://peterkuo.github.io/plug-voltage/`（與 `index.html`）頂層可見連線時送出一次固定路徑 `/plug-voltage/` 與標題 `plug-voltage`，不帶查詢參數、片段或偏好。
- 意見箱（`#feedback`）：`https://peterkuo.github.io/webApps/feedback/?app=plug-voltage&v=v001&lang=<lang>`，離線單檔保留並列入 `tools/verify.mjs` 白名單。
- 公開目錄（`#moreApps`）：`https://peterkuo.github.io/webApps/`（R042），離線單檔保留並列入白名單。

## 共用測試清單與 GH 發布狀態

- **Local 清單（`webApps.html`）**：收尾前以 `node tools/catalog.mjs --add plug-voltage` 與 `--refresh` 登記。
- **GitHub 遠端與公開目錄**：**尚未建倉與推送（待 GH 發布員單線處理）**。依規範未執行 `gh repo create`、未修改 `webApps`。

## 預覽、測試與驗收指令

```sh
node tools/prepare-preview.mjs
node tools/preview.mjs
node --test tools/verify.mjs
```

## Wave 2 修繕紀錄（`v002`）
- 補全域 `[hidden] { display: none !important; }` 修復 `#clearSearchBtn` `LIVE_HIDDEN_BUG`（R105）；`.chip-remove` 桌機（原 34px）與手機（原 30px）及 `#toast button` 觸控熱區全面擴大至 ≥44×44px（維持 `.dest-chip` 44px 緊湊外型）；`app.js` `t(key)` 改用空字串安全 fallback 避免暴露原始 i18n key（R095）。

## 已測項目與結果、待辦與限制

- 已於本機執行（全數通過）：
  - `node tools/icons.mjs` & `node tools/prepare-preview.mjs`（`Preview v001`，重建 `offline.html`）
  - `node --test tools/verify.mjs`（**18/18 PASS**：含 153 國資料／15 種插頭、18 語系與目錄名稱、單檔離線與精確白名單、SW 快取隔離、GoatCounter 隱私隔離、安全區留白與無孤兒控件）
  - `node ../webapp-kit/tools/stability-lint.mjs plug-voltage`（**0 error / 0 warn**）
  - `node ../webapp-kit/tools/stability-smoke.mjs plug-voltage`（**5/5 gates PASS**）
  - 無頭 Edge CDP 端對端驗證（`1280×800` 與 `390×844`）：0 重複 `id`、0 寫死根路徑、0 `console.error` / `pageerror`、無水平溢位與右側邊界溢出（`panelR: 376, shareR: 363`）、吹風機高壓警示（PH 220V A 型＋GB 230V）、搜尋新增／移除與 Undo Toast、15 種插頭圖鑑彈窗、`#feedback`／`#moreApps` 連結、`localStorage` 重整還原、`de`／`ar` RTL 無溢位、`file://` 開啟 `offline.html` 互動正常。暫存驗證腳本與截圖已刪除。
- 實機待測（上線後）：iPhone Safari / Android Chrome 加入主畫面、獨立視窗手動更新、分享選單與線上 GoatCounter 入帳。
- 轉正（移除 `Beta`）前待辦：補齊其餘 16 語系細部副標／說明翻譯、通過 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T18:08:08.771Z
- **GitHub 儲存庫**：https://github.com/peterkuo/plug-voltage（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/plug-voltage/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs plug-voltage --sync --queue` 投遞至 `webApps` 待合批收錄。
