# sky-swatch 專案規則

此為獨立的 GitHub Pages 純靜態 Web App「此刻窗外色票」（Sky Swatch），採 MIT 授權、零後端、零外部執行期 CDN。先讀相鄰 `../webapp-kit/AGENTS.md` 與共用章節（`design.md`、`languages.md`、`legal.md`、`publishing.md`、`docs/TASTE.md`）；無法存取時讀 [docs/WEBAPP-RULES.md](docs/WEBAPP-RULES.md)。

- 每次開工依序讀本檔、`README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（先讀完第一層願景／憲法／真人原話與第二層技術真相）、`docs/RIGHTS.md` 與 Git 狀態；預設專案嚴格隔離，不主動讀其他專案。
- 溝通與內部交接用繁體中文（台灣）；網頁預設原文、公開 `README.md`、GitHub About 用英文。
- 版號 `version.js` 嚴格保持 `const RELEASE = 'v001';` 格式（三位數以上補零）；試作期間頁首僅以純文字不可點擊顯示 `v001 · Beta by TaiOne`。
- 禁止寫入外部 CDN、禁止 `style.css` 使用 `url()` 或 `@import`、禁止將使用者城市或近況寫進 `innerHTML` 或送進統計／伺服器。
- `offline.html` 僅保留精確白名單連結（`#feedback` 指向 `https://peterkuo.github.io/webApps/feedback/?...` 與 `#moreApps` 指向 `https://peterkuo.github.io/webApps/`）。
- 修改交付內容後先跑 `node tools/prepare-preview.mjs`、`node --test tools/verify.mjs`、`node ../webapp-kit/tools/stability-lint.mjs sky-swatch` 與 `node ../webapp-kit/tools/stability-smoke.mjs sky-swatch`。

## 本專案特有設計決策

- **主要裝置定位**：全裝置工具，行動裝置單手直握優先（主按鈕 ≥ 44×44px），桌面滑鼠／滑桿／鍵盤亦完整可用。
- **R053 分享歸類**：屬於**帶參數／成果型卡片生成器**，分享連結與匯出 PNG 皆常駐於主畫面底部操作列（與接收端翻面卡片）。
- **捷徑與多份安裝**：不適用 Siri `.shortcut` 與多份獨立紀錄（資料封裝於 `#card=` 連結，本身無本機筆記庫）；保留一般加入主畫面 manifest 與安裝教學。
- **隱私模型**：城市與短近況僅編碼於 URL `#card=` 片段（base64url UTF-8 JSON），不經過伺服器、不進 GoatCounter；`localStorage` 僅存語言偏好與兩項 PNG 匯出開關（`schemaVersion: 1`）。
- **Beta 標記**：`app.js` 內 `BETA_TAG = true` 控制頁首顯示 `v001 · Beta`。日後轉正須先通過 5 角色黑盒假人驗貨（Persona QA）再移除 `Beta` 並升下一版。
