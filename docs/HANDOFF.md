# sky-swatch 接手紀錄

## 施工前查核與適用條件

- 查核日期：2026-12-25（由總控對話全權授權自主建立與發布 `v001 · Beta`）。
- 已讀規範：`C:\projects\AGENTS.md`、`C:\projects\webApp\AGENTS.md`、`webapp-kit/AGENTS.md`、`START.md`、`docs/TASTE.md`、`design.md`、`languages.md`、`legal.md`、`publishing.md`。
- 裝置定位：全裝置工具，行動裝置單手直握優先（主按鈕 ≥ 44×44px），桌面滑鼠／滑桿／鍵盤亦完整可用。
- 分享歸類（R053）：帶參數／成果型卡片生成器，分享連結與匯出 PNG 置於主畫面底部操作列與接收端翻面卡片。
- 不適用項目：無實物擬真參考、無 Siri `.shortcut` 需求、無多份獨立紀錄需求（本身無本機筆記庫，卡片封裝於 `#card=` 連結）。
- 預覽／發布版號：`v001`（頁首顯示 `v001 · Beta by TaiOne`，`version.js` 嚴格保持 `const RELEASE = 'v001';`）。

## 檔案分工、資料保存、版本與快取機制

- `index.html` / `style.css` / `app.js`：核心介面、6 組本機時辰天光色票、單指色相與明度拖曳微調、3D 翻面明信片、URL `#card=` base64url 編解碼、1080×1350 Canvas PNG 匯出、自適應 WCAG 對比色、全域錯誤自救橫幅。
- `locales.js`：18 語系完整介面與說明／分享／安裝／歷史版本外殼。
- `site.js` / `download.js` / `versions.js` / `sw.js`：雙快取隔離（`manual` vs `browser`）、手動更新守門（`window.skySwatchHasWork()` 保護草稿與接收中卡片）、Ctrl/⌘+S 下載固定版本 `offline.html`、按需讀取歷史版本、正式站限定 GoatCounter。
- `localStorage`：僅保存 `sky-swatch.language` 與 `sky-swatch.prefs`（`schemaVersion: 1`，含 `includeText` / `includeHex` 兩項 PNG 匯出偏好），全程 `try/catch` 安全降級。
- 單檔離線版：`offline.html` 由 `node tools/offline.mjs` 產生，完整嵌入 CSS、JS、`LICENSE` 與精確白名單外部連結（`#feedback`、`#moreApps`）。

## 歷史版本與正式站瀏覽統計

- 首版 `v001`，`history/index.json` 為 `[]`。
- 統計：taione 的 GoatCounter，僅在 `https://peterkuo.github.io/sky-swatch/`（及 `index.html`）頂層可見連線載入時計一次固定路徑 `/sky-swatch/` 與標題 `sky-swatch`，完全排除 `?lang` 與 `#card=` 片段。

## 本機預覽、測試、建置及發布指令

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
node ../webapp-kit/tools/stability-lint.mjs sky-swatch
node ../webapp-kit/tools/stability-smoke.mjs sky-swatch
```

## GitHub 儲存庫、分支、Pages 來源、正式網址

- 儲存庫：`https://github.com/peterkuo/sky-swatch`（public，`main` 分支根目錄）
- 交付版 commit：`98f5f825513acbafad72bca877882fbafe1d4e76`（`v001 · Beta`）
- 正式網址：`https://peterkuo.github.io/sky-swatch/`（Pages API：`status: "built"`、`https_enforced: true`；deployment `8842984214` 狀態：`success`，建置完成時間 `2026-12-25T12:12:21Z`）
- 備註：因目前本機 `gh` OAuth token 未含 `workflow` scope，首版移除 `.github/workflows/verify.yml` 後推送（不影響 Pages 部署或本機自動化驗證）；日後若需要雲端 CI，補授 `workflow` scope 後可重新加入。

## 驗收與清單同步狀態

- `node --test tools/verify.mjs`：19/19 PASS（含 18 語系、單檔離線與精確連結白名單、GoatCounter 隱私隔離、歷史封存檢核、色票演算法與 `#card=` 編解碼邊界測試）。
- `node ../webapp-kit/tools/stability-lint.mjs sky-swatch`：PASS（0 error, 0 warn）。
- `node ../webapp-kit/tools/stability-smoke.mjs sky-swatch`：PASS（5/5 gates）。
- 無頭 Edge 端對端驗證：通過（手機 `390×844` 零溢位、全部互動控件 ≥ 44×44px、分享 `#card=` 連結往返、接收端翻面讀字、`de` / `ar` RTL 零溢位、`file://` 直開 `offline.html` 互動正常）。
- 線上直連核對：本機網路對 `peterkuo.github.io`（含既有的 `webApps/`）直連 HTTPS 逾時，未能取得 HTTP 回應本文；已改由 GitHub API 核實 Pages build `built` 與 deployment `8842984214` `success`。建議從手機／外網實機開啟正式網址再複核一次。
- GitHub 公開目錄投遞箱：已透過 `publish-app.mjs sky-swatch --sync --queue` 送入（`directory_queue` **`id: 52`**，`version: v001`，`sha: 98f5f825513acbafad72bca877882fbafe1d4e76`，狀態 `pending`，待 `webApps` 專屬窗口批次 `flush`）。
- Local 測試清單：已透過 `catalog.mjs --add sky-swatch "此刻窗外色票"` 登記於 `catalog.local`；因本機 4417 清單服務未啟動，`catalog.mjs --refresh` 回報 `fetch failed`，啟動後刷新即可。
- 實機待測項目：iOS Safari 主畫面獨立安裝與頂端安全區清晰度、Android Chrome 安裝與 PNG 下載、實機單指拖曳色票手感與 3D 翻面順暢度。

## 已知限制與下一步

- Beta 期首版：待真實使用者回饋與後續轉正式版前執行 5 角色黑盒假人驗貨（Persona QA），再移除 `BETA_TAG` 並編下一版 `v002`。
