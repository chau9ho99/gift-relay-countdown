# 贈りもの · Gift Relay — COUNTDOWN 2026

日系跨年交換禮物遊戲，適合用手機或投影幕主持派對。

## 玩法

1. 設定禮物數量（預設 10 份）。
2. 撳「開始倒數」，等 3、2、1 動畫完成。
3. 音樂開始，大家傳遞禮物。每輪隨機起播，約 10–30 秒後自動停止。
4. 音樂停低時，拎住禮物嘅人就係得主。撳下一份繼續。
5. 「揀歌單」可選擇多首本機 MP3 或 M4A；檔案留喺裝置，唔會上傳。重新整理會回到內置歌曲。

## 本地運行

無需安裝套件或 API key。從 repository 根目錄運行：

```bash
python3 -m http.server 8000 --directory dist
```

開啟 http://localhost:8000 。需由 HTTP 伺服器提供檔案，避免直接開啟 HTML 時瀏覽器阻擋音樂載入。

## 檔案

- `dist/index.html` — 遊戲頁面與基礎樣式
- `dist/night.css` — 日系跨年配色、煙花及倒數動畫
- `dist/game.js` — 遊戲狀態、Web Audio、隨機起播及停播
- `dist/party.mp3` — 為本遊戲生成嘅原創內置音樂
- `.openai/hosting.json` — 原 Sites 靜態部署設定（獨立運行無需使用）

所有運行資源均已包含。YouTube 播放未有實裝。音樂播放需要使用者按下開始，支援 Web Audio 嘅現代瀏覽器。手機或平板使用時，建議先試播一輪。

## 原版

由 Sites 最新版本 2 匯出，原始碼 commit `05279bca936b13dacdc5280f66a0714db48b253f`。除新增此 README 外，保留原始檔案。
