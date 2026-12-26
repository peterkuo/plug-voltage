# plug-voltage 專案規範

- 本專案為 **各國插頭電壓查 PlugVoltage**，資料夾、儲存庫與未來 Pages 路徑一律為 `plug-voltage`（獨立 Git 儲存庫，分支 `main`）。
- 適用 `../webapp-kit/AGENTS.md`、`design.md`、`languages.md`、`legal.md`、`publishing.md` 與 `docs/TASTE.md`。無法存取共用庫時，以 `docs/WEBAPP-RULES.md` 快照為備援。
- **地區分類**：依 `languages.md` 屬 **(C) 可泛化工具**（不標記 `data-region`），依瀏覽器語系自動預設出發地（如 `zh-TW` → `TW`、`en` → `US`、`ja` → `JP` 等）。
- **目前發表階段**：`v001 · Beta`（`version.js` 維持 `const RELEASE = 'v001';`，僅於頁首版號旁顯示低調 `v001 · Beta` 與不可點擊純文字 `by TaiOne`）。轉正移除 `Beta` 標記前，須完成完整 18 語系 UI 潤飾並通過 `../webapp-kit/docs/PERSONA-QA.md` 黑盒假人驗貨。
- **分享歸類（R053）**：屬「帶參數設定型工具」，主頁提供 `#shareBtn` 輸出可讀比較摘要與 `#home=...&dest=...` 深連結（R102）。
- **離線外部連結白名單**：僅放行 `https://peterkuo.github.io/webApps/feedback/` 與 `https://peterkuo.github.io/webApps/`（R042），不得預載、不夾帶私人參數。
- **GH 發布**：新 App 首發遵守單線發布解耦規範，本機開發對話不執行 `gh repo create` 或推送，統一由 GH 發布員排隊建倉與啟用 Pages。
