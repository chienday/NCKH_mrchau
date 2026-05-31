# 📦 Phân Tích Chi Tiết Dự Án Tối Ưu Hóa Giao Hàng

## 1. 🎯 Mục Đích Dự Án

Dự án này là một **hệ thống tối ưu hóa giao hàng thông minh** cho lĩnh vực logistics. Nó sử dụng công nghệ AI, Machine Learning, và các thuật toán tối ưu hóa để:

- 📍 **Tối ưu hóa tuyến đường giao hàng** cho một hoặc nhiều tài xế
- ⏰ **Tuân thủ khung giờ giao hàng** của khách hàng (Time Windows)
- 🚗 **Quản lý đội tài xế** và phương tiện giao hàng
- 📱 **Theo dõi vị trí thực tế** của tài xế trên bản đồ
- 📊 **Cấp phát và quản lý đơn hàng** cho tài xế
- 🎓 **Huấn luyện mô hình AI** để học từ dữ liệu giao hàng thực tế

---

## 2. 🏗️ Kiến Trúc Tổng Quan

```
┌─────────────────────────────────────────────────────────────────────┐
│                      ADMIN DASHBOARD (Frontend)                      │
│                  Next.js + React + TypeScript                        │
│  • Quản lý tài xế, khách hàng, đơn hàng                             │
│  • Tối ưu hóa tuyến đường (gọi backend)                            │
│  • Theo dõi vị trí tài xế trực tiếp trên bản đồ                    │
│  • Xem báo cáo và thống kê                                          │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
                    HTTP APIs + WebSocket
                               │
        ┌──────────────────────┼──────────────────────┐
        │                      │                      │
        ▼                      ▼                      ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│  Backend API     │  │ Location Tracking│  │ Route Optimization
│  (Node.js/TS)    │  │ Service (Socket) │  │ Services (Python)
│  Express.js      │  │                  │  │
│ • Auth           │  │ • Broadcast      │  │ • OR-Tools (VRP)
│ • CRUD ops       │  │ • Real-time      │  │ • RL Agent (DQN)
│ • Route mgmt     │  │ • Location       │  │ • ML Travel Time
└────┬─────────────┘  │ • Updates        │  │
     │                │                  │  │
     │                └──────────────────┘  └──────────────────┘
     │                                              │
     ▼                                              │
┌─────────────────────────────────┐        ┌───────────────────┐
│    PostgreSQL Database          │        │ Python Services   │
│ (Prisma ORM)                    │        │ • Gym Environment │
│ • Drivers                       │        │ • DQN Training    │
│ • Deliveries                    │        │ • Optimization    │
│ • Routes                        │        │                   │
│ • Customers                     │        └───────────────────┘
│ • Location History              │
└─────────────────────────────────┘

        ▼

┌─────────────────────────────────────────────────────────────────────┐
│          DRIVER MOBILE APP (React Native + Expo)                    │
│  • Xem danh sách đơn hàng được giao                                 │
│  • Xem tuyến đường trên bản đồ                                      │
│  • Điều hướng đến vị trí giao hàng                                  │
│  • Cập nhật trạng thái giao hàng (hoàn thành/thất bại)             │
│  • Gửi vị trí thực tế tới backend                                   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 3. 🔧 Công Nghệ Sử Dụng Chi Tiết

### **Backend (Máy chủ API chính)**
```
Framework:     Node.js + Express.js v5.1.0
Ngôn ngữ:      TypeScript
Database:      PostgreSQL + Prisma ORM v6.8.2
Auth:          JWT (JSON Web Tokens) + bcryptjs
Real-time:     Socket.io v4.8.1 (WebSocket)
HTTP Client:   Axios
Email:         Nodemailer (gửi email thông báo)
Environment:   dotenv, nodemon, ts-node
```

### **Frontend - Admin Dashboard**
```
Framework:     Next.js v15.3.0
UI Library:    React v18.3.1
TypeScript:    ✓
Components:    Radix UI (accessible components)
Styling:       Tailwind CSS v4 + PostCSS
State Mgmt:    React Query (@tanstack/react-query)
Forms:         React Hook Form + Zod validation
Maps:          Google Maps (@vis.gl/react-google-maps)
Charts:        Recharts (visualization)
Utilities:     date-fns, axios, socket.io-client, next-themes
```

### **Frontend - Driver Mobile App**
```
Framework:     React Native v0.79.5 + Expo
Navigation:    Expo Router + React Navigation v7.1.6
Maps:          React Native Maps + Mapbox
Styling:       NativeWind (Tailwind for React Native)
Location:      expo-location v18.1.5
Storage:       AsyncStorage
Real-time:    socket.io-client
Animations:    React Native Reanimated
```

### **Optimization & ML Services (Python)**
```
Route Optimization:
  - Google OR-Tools (VRP & VRPTW solvers)
  - Stable Baselines3 (RL framework)
  
Machine Learning:
  - TensorFlow / PyTorch (neural networks)
  - Scikit-learn (preprocessing, models)
  
Geospatial:
  - OSMnx v1.9.4 (OpenStreetMap data)
  - NetworkX v3.1 (graph algorithms)
  - GeoPandas, Shapely, Geopy
  
Data Processing:
  - Pandas, NumPy
  
Web Framework:
  - Flask + Flask-CORS (API cho optimization)
  - Django (auxiliary services)
  
Visualization:
  - Matplotlib, Folium (interactive maps)
  - Pygame (visualization)
```

---

## 4. 📂 Cấu Trúc Thư Mục Chi Tiết

```
NCKH2026/
├── main.py                      # Entry point chính (CLI)
├── requirements.txt             # Dependencies Python
├── run_all.bat                  # Script chạy tất cả services
│
├── backend/                     # Máy chủ backend
│   ├── manage.py               # Django management (legacy)
│   ├── main/                   # Core API
│   │   ├── src/
│   │   │   ├── index.ts        # Express app entry
│   │   │   ├── routes/         # API endpoints
│   │   │   │   ├── auth.routes.ts        (Auth)
│   │   │   │   ├── drivers.routes.ts     (Tài xế)
│   │   │   │   ├── delivery.routes.ts    (Đơn hàng)
│   │   │   │   ├── customer.routes.ts    (Khách hàng)
│   │   │   │   ├── route.routes.ts       (Tuyến đường)
│   │   │   │   ├── dashboard.routes.ts   (Dashboard)
│   │   │   │   └── admin.routes.ts       (Admin)
│   │   │   ├── controllers/    # Business logic
│   │   │   ├── services/       # Database operations
│   │   │   ├── Types/          # TypeScript interfaces
│   │   │   └── validation/     # Input validation
│   │   └── prisma/
│   │       └── schema.prisma   # Database schema
│   │
│   └── live_location_tracking/ # Socket.io service
│       └── src/                # Real-time location updates
│
├── frontend/                    # Admin Dashboard (Next.js)
│   ├── src/
│   │   ├── app/               # App structure
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── login/         # Login page
│   │   │   ├── register/      # Registration
│   │   │   ├── dashboard/     # Main dashboard
│   │   │   ├── assign/        # Delivery assignment
│   │   │   ├── optimize/      # Route optimization
│   │   │   ├── tracking/      # Live tracking
│   │   │   └── orders/        # Order management
│   │   ├── components/        # React components
│   │   ├── context/           # React context
│   │   └── hooks/             # Custom hooks
│   └── public/                # Static files
│
├── driver_frontend/            # Driver Mobile App (React Native)
│   ├── app/                   # Expo Router pages
│   │   ├── auth/              # Authentication
│   │   └── (tabs)/            # Tab-based UI
│   ├── components/
│   │   ├── Screens/           # Screen components
│   │   └── ui/                # UI components
│   ├── context/
│   │   └── AuthContext.tsx    # Auth context
│   └── Lib/
│       ├── fetchDataServices.ts  # API calls
│       └── location/             # Location services
│
├── google_or_tools/           # Optimization algorithms
│   ├── main_run.py            # Main optimizer
│   ├── api/                   # REST API
│   └── multi_vehicle_VRPTW/   # Multi-vehicle solver
│
├── RL_gym_environment/        # RL training environment
│   └── udupi_delivery_env.py  # Custom Gym environment
│
├── scripts/                   # Training & evaluation
│   ├── train.py               # Train DQN agent
│   └── evaluate.py            # Evaluate agent
│
├── data/                      # Data files
│   ├── udupi.graphml         # Road network
│   ├── deliveries.csv        # Delivery data
│   └── ...
│
├── utils/                     # Utility functions
│   ├── map_utils.py           # Map/network utilities
│   └── delivery_utils.py      # Delivery helpers
│
└── notebooks/                 # Jupyter notebooks
    ├── ml_layer_3.ipynb       # ML models
    └── ML_model.ipynb         # Model experiments
```

---

## 5. 🔄 Luồng Hoạt Động Chi Tiết

### **5.1 Luồng Quản Lý Đơn Hàng (Thêm mới)**

```
1. Admin Dashboard
   └─> [POST] /api/delivery/create
       │ Input: customer_id, weight, size, dropoff_location, time_slot_id
       │
2. Backend (API)
   ├─> Validate input (Zod)
   ├─> Create Delivery record in PostgreSQL
   ├─> Add to DeliveryQueue (trạng thái: pending)
   │
3. Database (Prisma)
   └─> INSERT into Delivery, DeliveryQueue tables
       
4. Admin Dashboard
   └─> Nhận response thành công
       └─> Hiển thị danh sách đơn hàng mới
```

### **5.2 Luồng Tối Ưu Hóa Tuyến Đường**

```
1. Admin Dashboard
   └─> Click "Optimize Routes"
       │ Input: list drivers + their deliveries
       │
2. Frontend
   └─> [POST] /api/routes/optimize
       │ Gửi: driver IDs, delivery IDs, time windows
       │
3. Backend API
   ├─> Fetch driver & delivery data
   ├─> Call Python OR-Tools service
   │   └─> /api/optimize/multi_vehicle_vrptw
   │       (hoặc Google OR-Tools API)
   │
4. Python Optimizer (google_or_tools/main_run.py)
   ├─> Input: drivers, deliveries, road network (OSMnx)
   ├─> Build VRP problem:
   │   ├─> Nodes: delivery locations
   │   ├─> Constraints: time windows, vehicle capacity
   │   └─> Objective: minimize distance/time
   ├─> Solve using OR-Tools solver
   └─> Output: optimized routes (JSON)
       ├─> Route sequences for each driver
       ├─> Expected arrival times
       └─> Total distance/time
   
5. Backend API
   ├─> Store routes in PostgreSQL
   │   ├─> Route table (route_details as JSON)
   │   └─> Assignment table (delivery sequence)
   ├─> Return to frontend
   │
6. Admin Dashboard
   └─> Display optimized routes on map
       ├─> Show each driver's route
       ├─> Show delivery order
       └─> Show estimated times
```

### **5.3 Luồng Phân Công Đơn Hàng**

```
1. Admin Dashboard
   └─> Select deliveries → Assign to Driver
       │
2. Frontend
   └─> [POST] /api/assign/assign_deliveries
       │
3. Backend
   ├─> Create Assignment records
   ├─> Update DeliveryQueue (status: assigned)
   ├─> Create Route record (if not exists)
   ├─> Notify driver via email/push
   │
4. Driver Mobile App
   ├─> Receives notification
   ├─> Fetches new deliveries via [GET] /api/drivers/{id}/deliveries
   └─> Shows list of assigned deliveries
       ├─> Customer info
       ├─> Delivery address
       ├─> Time window
       └─> Delivery sequence on map
```

### **5.4 Luồng Theo Dõi Vị Trí Thực Tế**

```
1. Driver Mobile App
   ├─> Starts delivery shift
   ├─> Requests location permission
   └─> Begins tracking with expo-location
       
2. Driver Mobile App (every 10-30 seconds)
   └─> Get current GPS coordinates
       └─> Emit via Socket.io
           └─> Event: "driver_location_update"
               ├─> driver_id
               ├─> latitude
               ├─> longitude
               └─> timestamp
               
3. Backend (live_location_tracking service)
   └─> Receive location update via Socket.io
       ├─> Store in DriverLocation table
       ├─> Broadcast to all connected clients
       │   └─> Event: "location_updated"
       │
4. Admin Dashboard
   └─> Receive location update via Socket.io
       ├─> Update map with new position
       ├─> Show driver location marker
       └─> Display estimated arrival time (ETA)
       
5. Database
   └─> DriverLocation logs saved for analytics
       ├─> Daily reports
       ├─> Performance metrics
       └─> Route verification
```

### **5.5 Luồng Cập Nhật Trạng Thái Giao Hàng**

```
1. Driver Mobile App
   └─> Arrives at delivery location
       ├─> Clicks "Hoàn thành" hoặc "Không hoàn thành"
       ├─> Takes photo (optional)
       │
2. Driver Mobile App
   └─> [POST] /api/deliveries/{id}/update_status
       │ status: "completed" | "failed"
       │ notes: (optional)
       │
3. Backend
   ├─> Update Delivery record
   ├─> Update DeliveryQueue (completed/failed)
   ├─> Update OrderHistory:
   │   ├─> Calculate delivery_duration
   │   ├─> Calculate delivery_distance
   │   ├─> Check if on_time/late/early
   │   │
   ├─> Send confirmation email to customer
   │
4. Admin Dashboard
   └─> See updated status in real-time
       ├─> Dashboard metrics updated
       ├─> Delivery map marker changes
       └─> Performance stats recalculated
```

### **5.6 Luồng Huấn Luyện Mô Hình RL**

```
1. Command line (main.py)
   └─> python main.py --train --timesteps 50000
       │
2. Main Script (main.py)
   ├─> Load road network (OSMnx)
   │   └─> data/udupi.graphml (nếu chưa tải)
   │
   ├─> Generate deliveries
   │   └─> data/deliveries.csv (nếu chưa có)
   │
   └─> Call train_dqn() (scripts/train.py)
       │
3. Training Script (scripts/train.py)
   ├─> Initialize Gym Environment
   │   └─> UdupiDeliveryEnv (RL_gym_environment/udupi_delivery_env.py)
   │       ├─> Load road graph (NetworkX)
   │       ├─> Load deliveries (Pandas)
   │       ├─> Set delivery sequences
   │
   ├─> Initialize DQN Agent (Stable Baselines3)
   │   ├─> Observation space: 35D (location, time, delivery info)
   │   ├─> Action space: discrete (which delivery to do next)
   │   │
   │
   ├─> Train agent for 50,000 timesteps
   │   ├─> Each step:
   │   │   ├─> Agent chooses action (next delivery)
   │   │   ├─> Environment updates:
   │   │   │   ├─> Travel to location
   │   │   │   ├─> Update time
   │   │   │   ├─> Check time windows
   │   │   │   └─> Calculate reward
   │   │   ├─> Agent learns from reward
   │   │   │
   │   └─> Callback saves metrics every 10 episodes
   │
   └─> Save trained model
       └─> models/udupi_dqn_model.zip
       
4. Outputs
   ├─> RL_logs/udupi.monitor.csv (episode metrics)
   ├─> Logs/udupi/ (training logs)
   └─> RL_plots/ (visualization charts)
```

### **5.7 Luồng Đánh Giá Mô Hình**

```
1. Command line
   └─> python main.py --evaluate --episodes 5
       │
2. Evaluation Script (scripts/evaluate.py)
   ├─> Load trained model
   │   └─> models/udupi_dqn_model
   │
   ├─> Run agent for 5 episodes
   │   ├─> Episode 1:
   │   │   ├─> Initialize environment
   │   │   ├─> Agent takes actions
   │   │   ├─> Calculate metrics:
   │   │   │   ├─> Total distance traveled
   │   │   │   ├─> On-time deliveries
   │   │   │   ├─> Off-time deliveries
   │   │   │   ├─> Undelivered count
   │   │   │   └─> Total reward
   │   │   │
   │   └─> Episodes 2-5...
   │
   └─> Aggregate statistics
       ├─> Success rate
       ├─> Average distance
       ├─> Average time
       └─> Performance comparison
```

### **5.8 Luồng Đăng Nhập Tài Xế**

```
1. Driver Mobile App
   └─> [POST] /api/auth/driver_login
       │ email, password
       │
2. Backend (auth.controller.ts)
   ├─> Find driver by email
   ├─> Verify password (bcryptjs)
   ├─> Generate JWT token
   │   ├─> access_token (15 min)
   │   └─> refresh_token (7 days)
   ├─> Save refresh_token in database
   │
3. Driver Mobile App
   └─> Store tokens in AsyncStorage
       ├─> Use access_token for subsequent requests
       │   └─> Authorization: Bearer {access_token}
       │
       └─> Emit Socket.io "driver_online" event
           └─> Backend registers as online
```

---

## 6. 💾 Mô Hình Dữ Liệu (Database Schema)

### **Core Entities**

```typescript
// Tài Xế
Driver {
  driver_id: UUID (PK)
  first_name: String
  email: String (UNIQUE)
  hashed_password: String
  phone_number: String
  start_location: String
  start_location_latitude: Float
  start_location_longitude: Float
  status: ACTIVE | INACTIVE | BUSY
  refresh_token: String
  
  Relations:
  - vehicles: Vehicle[] (1 -> many)
  - deliveryQueue: DeliveryQueue[]
  - routes: Route[]
  - driverLocation: DriverLocation[] (location history)
}

// Khách Hàng
Customer {
  customer_id: UUID (PK)
  first_name: String
  email: String (UNIQUE)
  phone_number: String
  address: String
  latitude: Float
  longitude: Float
  
  Relations:
  - deliveries: Delivery[]
}

// Đơn Hàng/Giao Hàng
Delivery {
  delivery_id: UUID (PK)
  customer_id: UUID (FK)
  weight: Float
  size: String
  delivery_instructions: String
  dropoff_location: String
  latitude: Float
  longitude: Float
  priority: 0|1|2 (normal|high|urgent)
  time_slot_id: UUID (FK)
  delivery_date: DateTime
  
  Relations:
  - customer: Customer
  - timeSlot: TimeSlot
  - deliveryQueue: DeliveryQueue[]
  - routes: Route[]
}

// Thời Gian Giao Hàng
TimeSlot {
  time_slot_id: UUID (PK)
  start_time: DateTime
  end_time: DateTime
  
  Relations:
  - deliveries: Delivery[]
}

// Hàng Đợi Giao Hàng
DeliveryQueue {
  queue_id: UUID (PK)
  driver_id: UUID (FK)
  delivery_id: UUID (FK)
  status: pending|in_progress|completed|cancelled
  position: Int
  date: DateTime
  
  Constraints:
  - UNIQUE(driver_id, delivery_id)
}

// Tuyến Đường
Route {
  route_id: UUID (PK)
  driver_id: UUID (FK)
  delivery_id: UUID (FK)
  route_details: JSON
  {
    "sequence": [delivery1, delivery2, ...],
    "distance_km": 15.5,
    "duration_minutes": 45,
    "waypoints": [{lat, lng}, ...]
  }
  
  Relations:
  - driver: Driver
  - delivery: Delivery
  - assignments: Assignment[]
}

// Phân Công Giao Hàng
Assignment {
  assignment_id: UUID (PK)
  driver_id: UUID (FK)
  delivery_id: UUID (FK)
  route_id: UUID (FK)
  sequence_order: Int
  assigned_at: DateTime
  expected_arrival_time: DateTime
}

// Lịch Sử Đơn Hàng
OrderHistory {
  order_id: UUID (PK)
  customer_id: UUID (FK)
  driver_id: UUID (FK)
  delivery_id: UUID (FK)
  status: on_time|late|early|not_delivered
  completed_at: DateTime
  delivery_duration: Int (minutes)
  delivery_distance: Float (km)
}

// Vị Trí Tài Xế (Theo Dõi Thực Tế)
DriverLocation {
  location_id: UUID (PK)
  driver_id: UUID (FK)
  latitude: Float
  longitude: Float
  timestamp: DateTime
  accuracy: Float
}

// Phương Tiện
Vehicle {
  vehicle_id: UUID (PK)
  driver_id: UUID (FK)
  type: motorcycle|sedan|suv|van|truck
  company: String
  model: String
  year: Int
  license_plate: String (UNIQUE)
}

// Phản Hồi/Đánh Giá
Feedback {
  feedback_id: UUID (PK)
  customer_id: UUID (FK)
  driver_id: UUID (FK)
  rating: Int (1-5)
  comment: String
  created_at: DateTime
}
```

---

## 7. 📡 API Endpoints Chính

### **Authentication**
```
POST   /api/auth/register          - Đăng ký tài xế
POST   /api/auth/driver_login      - Đăng nhập tài xế
POST   /api/auth/admin_login       - Đăng nhập admin
POST   /api/auth/refresh_token     - Làm mới token
```

### **Drivers (Tài Xế)**
```
GET    /api/drivers                - Danh sách tài xế
GET    /api/drivers/{id}           - Chi tiết tài xế
POST   /api/drivers                - Tạo tài xế mới
PUT    /api/drivers/{id}           - Cập nhật thông tin tài xế
DELETE /api/drivers/{id}           - Xóa tài xế
GET    /api/drivers/{id}/deliveries - Danh sách đơn hàng của tài xế
```

### **Deliveries (Đơn Hàng)**
```
GET    /api/delivery               - Danh sách đơn hàng
POST   /api/delivery/create        - Tạo đơn hàng mới
PUT    /api/delivery/{id}          - Cập nhật đơn hàng
DELETE /api/delivery/{id}          - Xóa đơn hàng
POST   /api/deliveries/{id}/update_status - Cập nhật trạng thái
```

### **Routes (Tuyến Đường)**
```
GET    /api/routes/{id}            - Chi tiết tuyến đường
POST   /api/routes/optimize        - Tối ưu hóa tuyến đường
GET    /api/routes/driver/{id}     - Tuyến đường của tài xế
```

### **Customers (Khách Hàng)**
```
GET    /api/customer               - Danh sách khách hàng
POST   /api/customer/create        - Tạo khách hàng mới
PUT    /api/customer/{id}          - Cập nhật khách hàng
DELETE /api/customer/{id}          - Xóa khách hàng
```

### **Dashboard**
```
GET    /api/dashboard/metrics      - Thống kê chính
GET    /api/dashboard/performance  - Hiệu suất tài xế
GET    /api/dashboard/deliveries   - Trạng thái giao hàng
```

### **Assignment (Phân Công)**
```
POST   /api/assign/assign_deliveries    - Phân công đơn hàng cho tài xế
GET    /api/assign/driver/{id}          - Danh sách được phân công
```

### **Time Slots**
```
GET    /api/time-slot              - Danh sách khung giờ
POST   /api/time-slot/create       - Tạo khung giờ mới
```

---

## 8. 🤖 Mô Hình Machine Learning & Reinforcement Learning

### **8.1 RL Environment (Gym)**

```python
class UdupiDeliveryEnv(gym.Env):
    """
    Môi trường huấn luyện cho tác vụ giao hàng
    """
    
    Observation Space (35D):
    ├─ Current location (node embedding)
    ├─ Current time (hour)
    ├─ Remaining time (hours until 8 PM)
    ├─ Number of undelivered packages
    └─ For each delivery:
       ├─ Delivery node embedding
       ├─ Time window start
       ├─ Time window end
       ├─ Priority
       └─ Distance from current location
    
    Action Space:
    ├─ Discrete(num_deliveries)
    └─ Agent chọn delivery tiếp theo để giao
    
    Reward Function:
    ├─ +100: Giao hàng đúng giờ
    ├─ -50: Giao hàng muộn
    ├─ -20: Đi quá xa
    ├─ -5: Mỗi bước thời gian
    └─ +200: Hoàn thành tất cả
    
    Dynamics:
    ├─ Travel from current → next delivery location
    ├─ Update current time
    ├─ Check time window constraints
    ├─ Calculate travel distance (using road network)
    └─ Remove completed delivery from list
```

### **8.2 DQN Agent (Deep Q-Network)**

```python
model = DQN(
    policy="MlpPolicy",
    env=env,
    learning_rate=0.0001,
    buffer_size=50000,
    batch_size=32,
    exploration_fraction=0.1,
    exploration_initial_eps=1.0,
    exploration_final_eps=0.05,
    verbose=1,
    tensorboard_log="logs"
)

model.learn(total_timesteps=50000, callback=RewardCallback())
model.save("models/udupi_dqn_model")
```

**Cách hoạt động:**
1. Agent nhận observation (tình trạng hiện tại)
2. Neural network dự đoán Q-values cho mỗi action
3. Chọn action có Q-value cao nhất (hoặc random để explore)
4. Thực hiện action → nhận reward
5. Cập nhật neural network weights dựa trên reward
6. Qua nhiều episodes, agent học chính sách tối ưu

---

## 9. 🛣️ Google OR-Tools (Vehicle Routing Problem)

### **Cách hoạt động:**

```python
# Define VRP problem
from ortools.linear_solver import pywraplp

def create_vrp_problem(deliveries, drivers, distance_matrix, time_matrix):
    """
    deliveries: [
        {
            "id": "PKG001",
            "location": (lat, lng),
            "time_window": (start_hour, end_hour),
            "duration": 5  # minutes to deliver
        }
    ]
    
    drivers: [
        {
            "id": "DRV001",
            "start_location": (lat, lng),
            "capacity": 100  # kg
        }
    ]
    """
    
    # Distance/Time matrix: tính chi phí giữa các điểm
    # distance_matrix[i][j] = khoảng cách từ điểm i → j
    
    # Constraints:
    # 1. Time Windows: phải giao hàng trong khung giờ định sẵn
    # 2. Vehicle Capacity: tổng trọng lượng không vượt quá dung tích
    # 3. Duration: mỗi giao hàng mất 5-10 phút
    # 4. Single Vehicle: mỗi đơn hàng chỉ được giao 1 lần
    
    # Objective: minimize total distance/time
    
    # Solution:
    # - Driver 1: [Depot -> PKG001 (9:00) -> PKG002 (10:00) -> Depot]
    # - Driver 2: [Depot -> PKG003 (9:30) -> PKG004 (11:00) -> Depot]
```

---

## 10. 📊 Luồng Dữ Liệu Chi Tiết

### **Từ Admin Dashboard → Backend → Database:**

```
Frontend Input
    │
    ├─> HTTP Request (JSON)
    │   ├─ Headers: Authorization, Content-Type
    │   ├─ Body: form data
    │
    └─> Express Middleware
        ├─ Parse JSON/URL-encoded
        ├─ CORS check
        ├─ Auth middleware (verify JWT)
        │
        └─> Route Handler
            ├─ Input Validation (Zod)
            ├─ Business Logic (Service)
            │   └─ Database Operations (Prisma)
            │       ├─ Query
            │       ├─ Insert/Update
            │       └─ Delete
            │
            └─> Response
                ├─ Status code
                ├─ JSON data
                └─ Back to Frontend
```

### **Real-time Updates (WebSocket):**

```
Driver App
    │ Location update (every 10s)
    │
    └─> Socket.io emit ("driver_location_update")
        │ {driver_id, lat, lng, timestamp}
        │
        └─> Live Location Tracking Service
            ├─ Save to database
            │
            └─> Broadcast to all admins
                └─> Socket.io emit ("location_updated")
                    │
                    └─> Admin Dashboard
                        └─> Map updates in real-time
```

---

## 11. 🚀 Công Nghệ Mới & Tiên Tiến

| Công Nghệ | Mục Đích | Tại Sao Dùng |
|-----------|---------|-----------|
| **Graph Algorithms (OSMnx)** | Tính toán đường đi trên bản đồ thực | Đường thực, không phải đường chim bay |
| **Reinforcement Learning** | Tìm chính sách giao hàng tối ưu | Học từ kinh nghiệm, cải thiện theo thời gian |
| **Deep Q-Network (DQN)** | Neural network cho RL | Xử lý không gian trạng thái lớn |
| **Vehicle Routing Problem (OR-Tools)** | Giải quyết bài toán TSP/VRP | Thuật toán tối ưu có chứng minh toán học |
| **WebSocket (Socket.io)** | Giao tiếp 2 chiều thời gian thực | Cập nhật vị trí ngay lập tức, không delay |
| **PostgreSQL + Prisma** | CSDL & ORM type-safe | Dữ liệu bền vững, type-safe queries |
| **React Query** | State management cho data server | Caching, synchronization, real-time updates |
| **Tailwind CSS** | Styling utility-first | Phát triển nhanh, responsive design |
| **Expo** | Development framework React Native | Cross-platform (iOS/Android), hot reload |

---

## 12. 🎯 Tóm Tắt Luồng Hoạt Động Tổng Thể

```
┌─────────────────────────────────────────────────────────────────┐
│  1. ADMIN TẠO ĐƠN HÀNG & PHÂN CÔNG                             │
│     Admin → Create Delivery → Backend → Database                │
│                                                                   │
│  2. HỆ THỐNG TỐI ƯU HÓA TUYẾN ĐƯỜNG                           │
│     Admin → Optimize → Python Optimizer (OR-Tools/RL)           │
│     → Calculate best routes → Save to Database                  │
│                                                                   │
│  3. PHÂN CÔNG CỤ THỂ CHO TÀI XẾ                               │
│     Admin → Assign Deliveries to Drivers                        │
│     → Drivers receive notifications                             │
│                                                                   │
│  4. TÀI XẾ THỰC HIỆN GIAO HÀNG                                │
│     Driver App → View assigned deliveries                       │
│     → Navigate to locations                                      │
│     → Update status (completed/failed)                          │
│                                                                   │
│  5. THEO DÕI THỰC TÍNH TRONG SUỐT QUÁN TRÌNH                  │
│     Driver location → Socket.io broadcast                       │
│     → Admin Dashboard map updates real-time                     │
│                                                                   │
│  6. HỆ THỐNG LƯU TRỮ & PHÂN TÍCH                              │
│     All actions → Database logs → Reports & Analytics           │
│     → Performance metrics → Insights for optimization           │
│                                                                   │
│  7. CONTINUOUS LEARNING (RL Model)                              │
│     Historical data → Train DQN agent                           │
│     → Predict better routes in future                           │
└─────────────────────────────────────────────────────────────────┘
```

---

## 13. 🔐 Bảo Mật & Authentication

```
┌─ Driver/Admin Login
│
├─> Verify email & password
│   └─> Hash password với bcryptjs
│
├─> Generate JWT tokens
│   ├─ Access Token (15 minutes)
│   │  └─ Used for API requests
│   └─ Refresh Token (7 days)
│      └─ Used to get new access token
│
├─> Store refresh token in database
│
├─> Send tokens to client
│   └─ AccessToken in memory
│   └─ RefreshToken in httpOnly cookie
│
└─> Subsequent requests
    └─> Send AccessToken in Authorization header
        └─ "Authorization: Bearer <token>"
        └─ Middleware verifies & decodes token
        └─ Extract user info from token payload
```

---

## 📝 Kết Luận

Đây là một **hệ thống phức tạp, sử dụng công nghệ tân tiến** kết hợp:
- ✅ **Web & Mobile Frontend** cho giao diện người dùng
- ✅ **Backend API** mạnh mẽ với database
- ✅ **Real-time Communication** (WebSocket)
- ✅ **AI/ML** (RL + OR-Tools) cho tối ưu hóa
- ✅ **Geospatial Computing** (OSMnx, NetworkX)

Tất cả các thành phần này **làm việc cùng nhau** để tạo ra một nền tảng **quản lý giao hàng hiệu quả, thông minh và có khả năng học tập**.
