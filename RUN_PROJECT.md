# 🚀 HƯỚNG DẪN CHẠY DỰ ÁN - Chi Tiết Từng Bước

## ⚠️ Hiện Tại Thiếu: PostgreSQL

### **Lựa Chọn 1: Dùng Docker (NHANH NHẤT - Khuyến Nghị) ⭐**

**Bước 1: Cài Docker Desktop**
- Windows: https://www.docker.com/products/docker-desktop
- macOS: `brew install docker`
- Linux: `sudo apt-get install docker.io`

**Bước 2: Chạy PostgreSQL trong Docker**
```bash
# Chạy PostgreSQL container
docker run --name delivery-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password123 \
  -e POSTGRES_DB=delivery_optimization \
  -p 5432:5432 \
  -d postgres:15

# Kiểm tra container chạy
docker ps
```

**Bước 3: Verify kết nối**
```bash
# Install pgAdmin (UI để quản lý DB)
docker run --name pgadmin \
  -e PGADMIN_DEFAULT_EMAIL=admin@example.com \
  -e PGADMIN_DEFAULT_PASSWORD=admin \
  -p 5050:80 \
  -d dpage/pgadmin4

# Truy cập: http://localhost:5050
# Email: admin@example.com, Password: admin
```

---

### **Lựa Chọn 2: Cài PostgreSQL Trực Tiếp (PHƯƠNG ÁN DỰ PHÒNG)**

**Windows:**
```
1. Download từ: https://www.postgresql.org/download/windows/
2. Chạy installer
3. Set password (ghi nhớ: password123)
4. Port: 5432 (default)
5. Launch pgAdmin sau khi cài
```

**macOS:**
```bash
brew install postgresql@15
brew services start postgresql@15
createdb delivery_optimization
psql postgres  # test kết nối
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo -u postgres psql
CREATE DATABASE delivery_optimization;
\q
```

---

## ✅ SAU KHI CÓ PostgreSQL

### **Bước 1: Setup Backend**

```bash
cd e:\NCKH2026\backend\main

# 1. Cài npm dependencies
npm install

# 2. Tạo file .env
# Windows (PowerShell):
@"
DATABASE_URL=postgresql://postgres:password123@localhost:5432/delivery_optimization
DATABASE_URL_UNPOOLED=postgresql://postgres:password123@localhost:5432/delivery_optimization
PORT=8000
JWT_SECRET=your_jwt_secret_key_2026
NODE_ENV=development
"@ | Out-File -Encoding UTF8 .env

# 3. Khởi tạo database schema
npx prisma migrate dev --name init

# 4. (Optional) Seed database với data mẫu
npx prisma db seed

# 5. Chạy backend
npm run dev
# ✓ Server chạy tại: http://localhost:8000
```

### **Bước 2: Setup Frontend (Admin Dashboard)**

```bash
# Mở PowerShell mới
cd e:\NCKH2026\frontend

# 1. Cài dependencies
npm install

# 2. Tạo .env.local
@"
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_LOCATION_SERVICE_URL=http://localhost:3001
"@ | Out-File -Encoding UTF8 .env.local

# 3. Chạy frontend
npm run dev
# ✓ Truy cập: http://localhost:3000
```

### **Bước 3: Setup Location Tracking Service**

```bash
# Mở PowerShell mới
cd e:\NCKH2026\backend\live_location_tracking

# 1. Cài dependencies
npm install

# 2. Tạo .env (nếu có)
# (Thường không cần, mặc định port 3001)

# 3. Chạy service
npm run dev
# ✓ Socket.io server tại: http://localhost:3001
```

### **Bước 4: Setup Mobile App (React Native)**

```bash
# Mở PowerShell mới
cd e:\NCKH2026\driver_frontend

# 1. Cài dependencies
npm install

# 2. Tạo .env
@"
EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_IP:8000
EXPO_PUBLIC_LOCATION_SERVICE_URL=http://YOUR_COMPUTER_IP:3001
"@ | Out-File -Encoding UTF8 .env

# QUAN TRỌNG: Thay YOUR_COMPUTER_IP
# Tìm IP của máy: ipconfig
# VD: EXPO_PUBLIC_API_URL=http://192.168.1.100:8000

# 3. Chạy Expo
npm install -g expo-cli
expo start

# 4. Quét QR code với Expo app trên điện thoại
#    hoặc chạy emulator
```

### **Bước 5: Setup Python Services (Optional - Tối Ưu Hóa)**

```bash
# Mở PowerShell mới (ở thư mục gốc)
cd e:\NCKH2026

# 1. Tạo virtual environment
python -m venv venv

# 2. Activate venv
venv\Scripts\activate

# 3. Cài Python dependencies
pip install -r requirements.txt

# 4. (Optional) Download road network (OSMnx)
# Chỉ cần lần đầu, sau đó sẽ cache
python -c "from utils.map_utils import get_road_network; get_road_network('Udupi, Karnataka, India')"

# 5. (Optional) Train RL model
python main.py --train --timesteps 50000
# Hoặc đánh giá:
python main.py --evaluate --episodes 5
```

---

## 🎯 TÓMT ẮT - CHẠY TẤT CẢ CÙNG LÚC

Mở **5 PowerShell Windows** cùng lúc:

### **Terminal 1: Backend API (Port 8000)**
```bash
cd e:\NCKH2026\backend\main
npm run dev
```
✓ Khi thấy: `Server is listening at port 8000`

### **Terminal 2: Location Tracking (Port 3001)**
```bash
cd e:\NCKH2026\backend\live_location_tracking
npm run dev
```
✓ Khi thấy: `Server running on port 3001`

### **Terminal 3: Frontend Admin (Port 3000)**
```bash
cd e:\NCKH2026\frontend
npm run dev
```
✓ Truy cập: http://localhost:3000

### **Terminal 4: Mobile App**
```bash
cd e:\NCKH2026\driver_frontend
expo start
```
✓ Quét QR code hoặc nhấn `a` (Android emulator) / `i` (iOS simulator)

### **Terminal 5: Python Optimizer (Optional)**
```bash
cd e:\NCKH2026
venv\Scripts\activate
# (Chạy training nếu cần)
python main.py --train
```

---

## 🧪 TEST CONNECTIONS

### **1. Test Backend API**
```bash
# Mở PowerShell mới
curl http://localhost:8000
# Kỳ vọng: { "msg": "Server is up and running" }
```

### **2. Test Frontend**
```
Mở browser: http://localhost:3000
Nên thấy login page
```

### **3. Test Database**
```bash
# Từ Terminal Backend
npx prisma studio
# Mở browser: http://localhost:5555
# Có thể xem/edit database visually
```

### **4. Test WebSocket**
```bash
# Trong console browser (F12 → Console)
const socket = io('http://localhost:3001');
socket.on('connect', () => console.log('Connected!'));
```

---

## 📱 FIRST LOGIN (CẦN SETUP)

### **Tạo Tài Khoản Admin**
```bash
# Từ terminal backend, chạy:
npx ts-node scripts/create-admin.ts
# hoặc POST request:
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"admin@example.com",
    "password":"Admin@123",
    "first_name":"Admin",
    "role":"admin"
  }'
```

### **Đăng Nhập Frontend**
```
Email: admin@example.com
Password: Admin@123
```

---

## 🆘 TROUBLESHOOTING

### **Error: "Port already in use"**
```bash
# Tìm process dùng port
netstat -ano | findstr :8000

# Kill process
taskkill /PID 12345 /F
```

### **Error: "Cannot find module..."**
```bash
cd backend/main
npm ci  # Clean install
npm run dev
```

### **Error: "Database connection refused"**
```bash
# Kiểm tra PostgreSQL chạy
docker ps  # Nếu dùng Docker
# Hoặc kiểm tra services
```

### **Error: "Prisma migration failed"**
```bash
npx prisma migrate reset
npx prisma db push
npx prisma generate
```

---

## 📊 DATABASE RELATIONSHIPS

Sau khi backend chạy, schema tự động tạo:

```
Drivers ──┐
          ├─→ DeliveryQueue ──→ Deliveries ──→ Customers
Vehicles ─┤
          ├─→ Routes
          └─→ DriverLocation (tracking history)
```

---

## 🎮 WORKFLOW DEMO

1. **Admin Dashboard** (http://localhost:3000)
   - Login
   - Create customer
   - Create delivery
   - Assign to driver

2. **Driver Mobile App**
   - Login
   - See assigned deliveries
   - Start tracking location
   - Update status

3. **Admin Dashboard**
   - See driver location real-time
   - View delivery status
   - Check metrics

4. **Python Optimizer** (Optional)
   - Train RL model: `python main.py --train`
   - Evaluate: `python main.py --evaluate`

---

## ✨ Lưu Ý Quan Trọng

✅ Hãy chạy lần lượt theo thứ tự: Database → Backend → Frontend/Mobile
✅ Kiểm tra mỗi terminal xem có error không
✅ Nếu stuck, xem logs và Google error message
✅ Backup `.env` files để dùng lại
✅ Mỗi lần restart máy, cần restart Docker container (nếu dùng Docker)

---

## 🚀 Khi Mọi Thứ Chạy Tốt

```
✓ Backend: http://localhost:8000
✓ Frontend: http://localhost:3000  
✓ Mobile: Quét QR code
✓ Database: Tất cả data lưu trữ
✓ Real-time: Location tracking hoạt động
```

**Bạn đã có một hệ thống delivery management hoàn chỉnh! 🎉**

---

## 📚 Tài Liệu Chi Tiết

- Công nghệ: `TECHNICAL_GUIDE.md`
- Kiến trúc: `PROJECT_ANALYSIS.md`
- Tóm tắt: `QUICK_SUMMARY.md`
