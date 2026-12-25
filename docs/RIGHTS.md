# sky-swatch 素材與授權

起始架構、共用離線打包、Service Worker 雙快取隔離、歷史版本封存與通用外殼翻譯來自本機 `webapp-kit`（MIT 授權，保留完整聲明）。所有視覺圖示、天空色票演算法、PNG 卡片匯出、URL `#card=` 編解碼與介面設計皆為原創程式。使用系統字型，無外部字型、圖片、音訊或第三方執行期 CDN。TaiOne 僅作個人純文字筆名，沿用既有查核紀錄，不重複查核。

| 內容與來源 | 權利人與授權 | 修改與散布條件 | 聲明位置及查核日期 |
| --- | --- | --- | --- |
| `index.html`, `style.css`, `app.js`, `locales.js`, `sw.js`, `download.js`, `versions.js`, `site.js`（基於 `webapp-kit` 範本改寫與原創） | TaiOne，MIT License | 保留著作權與 MIT 全文 | `LICENSE`、`offline.html`（2026-12-25） |
| `icons/app-180.png`, `icons/app-192.png`, `icons/app-512.png`（由 `tools/icons.mjs` 原創繪製） | TaiOne，MIT License | 自由散布，保留聲明 | `tools/icons.mjs`（2026-12-25） |
| 行內 SVG 線條圖示（翻轉、下載、分享、重設、編輯） | TaiOne，MIT License（原創幾何路徑） | 自由散布，保留聲明 | `index.html`（2026-12-25） |

## 歷史版本

每次封存核對原版 `LICENSE` 與再散布條件，保留原始署名及完整授權。歷史檔不載入統計，排除重大風險版時同步撤下檔案。

## 瀏覽統計（2026-12-25）

正式站以 [GoatCounter 計數端點](https://www.goatcounter.com/help/pixel) 統計連線瀏覽，未散布第三方統計程式。僅送固定路徑 `/sky-swatch/`、固定標題 `sky-swatch` 與隨機防快取值，嚴格排除查詢參數、`#card=` 片段、城市、近況與任何操作內容。見 [隱私說明](https://www.goatcounter.com/help/privacy) 與 [使用條款](https://www.goatcounter.com/help/terms)。本機預覽、離線啟動與下載版不啟用。
