# 介紹影片製作原始檔

`parking-app-intro-60s.mp4` 的產生程式。畫面為程式逐格算圖，手機內容是以模擬時鐘錄製的真實 `index.html`（即時停車資料與車牌為示範用假資料）。

1. `prep.py`：由 `parking.geojson` 與簡報（節點、路段、QR code）產生 `work/world.json`
2. `tex.js`：由 B2 SVG 產生地板貼圖
   B1 樓層：`route-b1.js`（由 App 取得跨樓層路線）→ `prep-b1.py`（`work/b1.json`）→ `tex-b1.js`（地板貼圖）
3. `capture.js`：錄製 App 操作（`FPS=60 DPR=3`）
4. `audio.py`：合成配樂與音效（原創，無外部素材）
5. `render.js video 60 4`：算出 `stage.html` / `stage.js` 的影格，再以 ffmpeg 合併

執行前需在同一資料夾備妥 `dl/`（以 `npm pack` 解開的 leaflet、three、@fontsource/noto-sans-tc、@fontsource/barlow-semi-condensed）、
`lib/`（three.module.js、icon.png、EV.svg），以及簡報解出的 `pics/`；路徑可參考各檔開頭。
