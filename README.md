# Fantasy Wedding — Cánh Cổng Hỷ

Starter gồm hai project độc lập:
- `client/`: React + Vite + Three.js. Cổng hai cánh được dựng bằng geometry 3D, có ánh sáng, sương, bụi vàng và animation mở cổng.
- `server/`: Node.js + Express + MongoDB. API quản lý khách mời và lời chúc.

## 1. Chạy backend
```bash
cd server
npm install
cp .env.example .env
```
Sửa `MONGODB_URI` trong `.env` theo MongoDB local hoặc MongoDB Atlas, sau đó:
```bash
npm run dev
```
API mặc định: `http://localhost:5000/api`

## 2. Chạy frontend
Mở terminal khác:
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
Mở `http://localhost:5173`.

## API hiện có
- `GET /api/health`
- `GET /api/guests`
- `POST /api/guests` — body `{ "name": "Bạn Quyết và người thương" }`
- `DELETE /api/guests/:id`
- `GET /api/wishes`
- `POST /api/wishes` — body `{ "guestName": "Bạn Quyết", "message": "Chúc mừng hạnh phúc!" }`
- `DELETE /api/wishes/:id`

## Tuỳ chỉnh
- Đổi tên cô dâu/chú rể, ngày cưới trong `client/src/App.tsx`.
- Màu sắc, font, layout trong `client/src/style.css`.
- Cấu trúc cổng, hoa văn, sương, ánh sáng và animation trong `client/src/App.tsx`, component `GateScene`.
- Khi deploy, đặt `VITE_API_URL` ở frontend và `MONGODB_URI`, `CLIENT_URL` ở backend.

Lưu ý: cổng hiện tại là mô hình procedural dựng trực tiếp bằng Three.js, chưa dùng model GLB bên ngoài. Đây là nền tảng để tiếp tục nâng cấp thành cổng chạm khắc chi tiết, shader mây, bloom và hiệu ứng camera.
