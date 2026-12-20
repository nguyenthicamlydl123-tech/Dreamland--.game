# DREAMLAND – Hướng Dẫn Chạy Máy Chủ Multiplayer & Mobile PWA

## 1. Chạy thử trên máy tính (PC)
1. Cài **Node.js** (bản 18+ trở lên).
2. Mở Terminal trong thư mục `dreamland-server`:
   ```bash
   npm install
   npm start
   ```
3. Mở trình duyệt vào `http://localhost:3000`.
4. Trong game bấm **Cài đặt ⚙️** → nhập `ws://localhost:3000` → bấm **Kết nối máy chủ**.

## 2. Chơi trên điện thoại cùng Wi-Fi
1. Xem IP máy tính (Windows: `ipconfig`, Mac/Linux: `ifconfig`), ví dụ `192.168.1.15`.
2. Trên điện thoại mở Chrome/Safari truy cập `http://192.168.1.15:3000`.
3. Trong game bấm **Cài đặt ⚙️** → nhập `ws://192.168.1.15:3000` → **Kết nối**.

## 3. Đưa lên mạng miễn phí (Render / Railway)
1. Đẩy thư mục `dreamland-server` lên GitHub.
2. Tạo Web Service mới trên **Render.com** hoặc **Railway.app** (Build: `npm install`, Start: `npm start`).
3. Khi có link HTTPS (ví dụ `https://dreamland.onrender.com`), người chơi trên cả PC và Mobile mở link đó và nhập địa chỉ WebSocket **`wss://dreamland.onrender.com`** trong Cài đặt để thấy nhau đi lại, chat và đua bảng xếp hạng trực tuyến.

## 4. Cài như App trên Android/iOS (PWA)
- Mở link HTTPS trên Chrome (Android) → menu ⋮ → **Thêm vào màn hình chính**.
- Nếu muốn xuất file `.apk` riêng, dùng **Capacitor**: `npx cap init && npx cap add android` rồi trỏ thư mục web vào `public/`.
