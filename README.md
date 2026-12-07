# KinoRoom Live

## Sabse aasaan tarika
- **Windows:** `start.bat` pe double-click
- **Mac:** `start.command` pe double-click (pehli baar: right-click → Open)
- **Linux:** `./start.sh`

Ye khud install karke browser me http://localhost:8787 khol deta hai.
Manual: `npm install` phir `npm start`.

Agar YouTube phir bhi na chale: video par **"Open on YouTube & share that tab"** button dabao —
ye YouTube ko naye tab me kholta hai aur wo tab sabko live stream karta hai.

Browser me http://localhost:8787 kholo. **index.html ko double-click karke (file://) mat kholo** —
tab YouTube "error 153" deta hai aur doosre devices wale friends join nahi kar paate.

## Friends ko (doosre device / internet se) bulana
Friends ko `localhost` nahi dikhta. Do options:
1. Tunnel (sabse aasaan, https bhi milta hai jo camera/mic ke liye zaroori hai):
   `npx cloudflared tunnel --url http://localhost:8787`  (ya `ngrok http 8787`)
   Jo https link mile usse host bhi kholo, aur room ka invite link friends ko bhejo.
2. Kisi bhi Node hosting par deploy karo (Render, Railway, Fly.io). `npm start` hi start command hai.

Same Wi-Fi par bina https ke join ho jayega, lekin browser camera/mic block kar dega (https chahiye).

## Kaunsa video kaise chalta hai
| Source | Kaise | Sync |
|---|---|---|
| Local file (mp4/webm) | Host se WebRTC stream | Live, host ke saath |
| YouTube link | Official YouTube player | Time-sync (play/pause/seek/±10s) |
| Direct link (.mp4 .webm .m3u8) | Stream ya synced link | Time-sync |
| Koi bhi website (Vimeo, Dailymotion, anime/sports sites…) | "Share a browser tab / window" | Live stream, hamesha sync |
| Netflix / Prime / Hotstar / Disney+ | DRM — screen capture me black aata hai | Support nahi |

Tab share me Chrome me **tab** chuno aur **"Share tab audio"** tick karo, warna awaaz nahi jayegi.
Share kiye hue tab ka play/pause usi tab me karna hota hai.

## Limits
- Video/voice/camera peer-to-peer (mesh) hain, isliye 4-5 log tak theek rehta hai.
- Bahut strict office/mobile networks me TURN server chahiye ho sakta hai (abhi sirf STUN hai).
