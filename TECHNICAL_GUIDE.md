# 🚀 Hướng Dẫn Chạy & Giải Thích Công Nghệ Chi Tiết

## 1. 📋 Yêu Cầu Hệ Thống

```
Hardware:
- CPU: Intel i5/i7 hoặc tương đương
- RAM: 8GB minimum (16GB recommended)
- Storage: 10GB free space
- OS: Windows 10+, macOS 10.14+, hoặc Linux

Software:
- Node.js: v18.0.0 hoặc mới hơn
- Python: 3.9 hoặc 3.10, 3.11
- PostgreSQL: 13+
- Git

Mobile:
- Android: 7.0+ hoặc iOS 12.0+
- Expo CLI installed
```

---

## 2. 🔧 Hướng Dẫn Cài Đặt & Chạy

### **Bước 1: Clone & Setup Database**

```bash
# Clone project
git clone <repo-url>
cd NCKH2026

# Cài đặt PostgreSQL & tạo database
# Windows: download từ https://www.postgresql.org/download/windows/
# macOS: brew install postgresql
# Linux: sudo apt-get install postgresql

# Tạo database
createdb delivery_optimization

# Set environment variable
# Windows PowerShell:
$env:DATABASE_URL = "postgresql://user:password@localhost:5432/delivery_optimization"
```

### **Bước 2: Setup Backend**

```bash
cd backend/main

# Install dependencies
npm install

# Setup Prisma (migrate database schema)
npx prisma migrate dev --name init

# (Optional) Seed database với test data
npx prisma db seed

# Start backend server
npm run dev
# Server chạy tại http://localhost:8000
```

### **Bước 3: Setup Frontend (Admin Dashboard)**

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Start development server
npm run dev
# Frontend chạy tại http://localhost:3000
```

### **Bước 4: Setup Driver Mobile App**

```bash
cd driver_frontend

# Install dependencies
npm install

# Start Expo
expo start

# Scan QR code với Expo app trên điện thoại
# hoặc chạy emulator:
# iOS: i
# Android: a
```

### **Bước 5: Setup Live Location Tracking Service**

```bash
cd backend/live_location_tracking

# Install dependencies
npm install

# Start Socket.io server
npm run dev
# Service chạy tại http://localhost:3001
```

### **Bước 6: Setup Python Services (Optimization)**

```bash
# Tại root directory
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# (Optional) Train RL Model
python main.py --train --timesteps 50000

# (Optional) Evaluate Model
python main.py --evaluate --episodes 5
```

### **Tất cả cùng một lúc:**

```bash
# Windows: run_all.bat
./run_all.bat

# macOS/Linux: 
# Chạy mỗi command trong terminal riêng
# Terminal 1: Backend API
cd backend/main && npm run dev

# Terminal 2: Location tracking
cd backend/live_location_tracking && npm run dev

# Terminal 3: Frontend
cd frontend && npm run dev

# Terminal 4: Mobile app
cd driver_frontend && expo start

# Terminal 5: Python optimizer
source venv/bin/activate && python -m flask run
```

---

## 3. 📦 Chi Tiết Công Nghệ - Backend

### **Express.js Server Structure**

```typescript
// backend/main/src/index.ts
import express from "express";

const app = express();

// Middleware stack
app.use(json());                  // Parse JSON
app.use(cors());                  // CORS headers
app.use(cookieParser());          // Parse cookies
app.use(authMiddleware);          // Verify JWT

// Routes registration
app.use("/api/auth", authRouter);        // Authentication
app.use("/api/drivers", driverRouter);   // Driver management
app.use("/api/delivery", deliveryRouter); // Delivery management
app.use("/api/routes", routeRouter);     // Route optimization
app.use("/api/dashboard", dashboardRouter); // Analytics

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

app.listen(8000, () => console.log("Server running"));
```

### **Request Flow Chi Tiết**

```
1. HTTP Request arrives
   └─> Express receives request
       ├─ URL Path: /api/drivers/123/deliveries
       ├─ Method: GET
       ├─ Headers: Authorization: Bearer <token>

2. Middleware chain executes
   ├─ json() - parses body
   ├─ cors() - checks origin
   ├─ authMiddleware:
   │   ├─ Extract token from header
   │   ├─ Verify JWT signature
   │   ├─ If valid: attach user info to req.user
   │   ├─ If invalid: return 401 Unauthorized
   │
   └─ Route matching
       └─ Found: GET /api/drivers/:id/deliveries
           └─ routes/drivers.routes.ts
               └─ driverRouter.get("/:id/deliveries", ...)

3. Controller executes
   └─ drivers.controller.ts
       ├─ function getDriverDeliveries(req, res)
       │   ├─ Extract req.params.id
       │   ├─ Validate ID format
       │   ├─ Call service layer
       │   │   └─ deliveryService.getDeliveriesByDriver(id)
       │   ├─ Handle errors
       │   └─ Send response

4. Service layer (Business logic)
   └─ services/delivery.service.ts
       ├─ Query database via Prisma
       │   └─ prisma.delivery.findMany({
       │       where: { deliveryQueue: { driver_id: id } },
       │       include: { customer: true, timeSlot: true }
       │     })
       ├─ Transform data if needed
       └─ Return to controller

5. Database query
   └─ Prisma ORM
       ├─ Generate SQL query
       ├─ Execute on PostgreSQL
       │   └─ SELECT * FROM Delivery WHERE ...
       └─ Return results

6. Response sent back
   └─ res.status(200).json({
       success: true,
       data: deliveries,
       message: "Deliveries retrieved"
     })
```

### **Example: Create Delivery API**

```typescript
// Route definition
router.post("/create", authMiddleware, async (req, res) => {
  try {
    // 1. Validate input using Zod
    const schema = z.object({
      customer_id: z.string().uuid(),
      weight: z.number().positive(),
      dropoff_location: z.string(),
      time_slot_id: z.string().uuid().optional(),
      priority: z.enum(["0", "1", "2"])
    });
    
    const validatedData = schema.parse(req.body);
    
    // 2. Call service
    const delivery = await deliveryService.createDelivery({
      customer_id: validatedData.customer_id,
      weight: validatedData.weight,
      dropoff_location: validatedData.dropoff_location,
      time_slot_id: validatedData.time_slot_id,
      priority: validatedData.priority
    });
    
    // 3. Return response
    res.status(201).json({
      success: true,
      data: delivery,
      message: "Delivery created successfully"
    });
    
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Service layer
async function createDelivery(data) {
  // Geocode address to lat/lng (if not provided)
  const { lat, lng } = await geocodeAddress(data.dropoff_location);
  
  // Create delivery in database
  const delivery = await prisma.delivery.create({
    data: {
      customer_id: data.customer_id,
      weight: data.weight,
      dropoff_location: data.dropoff_location,
      latitude: lat,
      longitude: lng,
      priority: parseInt(data.priority),
      time_slot_id: data.time_slot_id,
      delivery_date: new Date()
    },
    include: { customer: true, timeSlot: true }
  });
  
  // Add to delivery queue
  await prisma.deliveryQueue.create({
    data: {
      delivery_id: delivery.delivery_id,
      driver_id: null, // Not assigned yet
      status: "pending",
      date: new Date(),
      position: 0
    }
  });
  
  return delivery;
}
```

---

## 4. 🗄️ Chi Tiết Prisma ORM

### **Prisma Schema (database/models)**

```prisma
// Database connection
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ORM client generator
generator client {
  provider = "prisma-client-js"
}

// Example model: Delivery
model Delivery {
  // Columns
  delivery_id    String  @id @default(uuid())
  customer_id    String  @db.Uuid
  weight         Float
  size           String
  dropoff_location String
  latitude       Float?
  longitude      Float?
  priority       Int     @default(0)
  delivery_date  DateTime @default(now())
  
  // Timestamps
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  
  // Relations
  customer       Customer @relation(fields: [customer_id], references: [customer_id])
  time_slot      TimeSlot? @relation(fields: [time_slot_id], references: [time_slot_id])
  deliveryQueue  DeliveryQueue[]
  routes         Route[]
  
  // Indexes for performance
  @@index([customer_id], name: "idx_delivery_customer_id")
  @@index([delivery_date], name: "idx_delivery_date")
}
```

### **Common Prisma Queries**

```typescript
// Create
const delivery = await prisma.delivery.create({
  data: {
    customer_id: "...",
    weight: 2.5,
    dropoff_location: "Diana Circle, Udupi"
  }
});

// Read (find one)
const delivery = await prisma.delivery.findUnique({
  where: { delivery_id: "..." },
  include: { customer: true, timeSlot: true }
});

// Read (find many)
const deliveries = await prisma.delivery.findMany({
  where: { priority: 2 }, // urgent only
  orderBy: { delivery_date: "asc" },
  take: 10,
  skip: 0
});

// Update
await prisma.delivery.update({
  where: { delivery_id: "..." },
  data: { priority: 1 }
});

// Delete
await prisma.delivery.delete({
  where: { delivery_id: "..." }
});

// Transaction (multiple operations atomically)
await prisma.$transaction(async (tx) => {
  const delivery = await tx.delivery.create({...});
  await tx.deliveryQueue.create({...});
  await tx.route.create({...});
});
```

---

## 5. 🗺️ Chi Tiết OSMnx & NetworkX

### **Graph-Based Route Calculation**

```python
import osmnx as ox
import networkx as nx

# 1. Download road network for a city
G = ox.graph_from_place("Udupi, Karnataka, India", network_type="drive")

# G = NetworkX DiGraph object
# Nodes = intersections (latitude, longitude)
# Edges = roads with attributes (length, speed_limit, name, etc.)

print(f"Nodes: {G.number_of_nodes()}")      # e.g., 10,523
print(f"Edges: {G.number_of_edges()}")      # e.g., 23,451

# 2. Find shortest path between two points
start_node = ox.nearest_nodes(G, 13.3409, 74.7421)  # Lat, Lng
end_node = ox.nearest_nodes(G, 13.3356, 74.7477)

route = nx.shortest_path(
  G, 
  start_node, 
  end_node,
  weight="length"  # Use road length as weight
)

# route = [node1, node2, ..., nodeN]
# Each node is (lat, lng)

# 3. Calculate distance
distance = sum(
  G[route[i]][route[i+1]][0]['length']
  for i in range(len(route)-1)
)  # in meters

distance_km = distance / 1000

# 4. Get coordinates for visualization
coords = [(G.nodes[node]['y'], G.nodes[node]['x']) for node in route]
# Now can plot on map

# 5. Save/load graph
ox.save_graphml(G, "udupi.graphml")
G = ox.load_graphml("udupi.graphml")
```

### **Creating Distance Matrix for OR-Tools**

```python
import numpy as np
from itertools import combinations

def create_distance_matrix(locations, G):
    """
    locations: list of (lat, lng) tuples
    G: NetworkX graph
    returns: distance_matrix[i][j] = distance from location i to j
    """
    n = len(locations)
    distance_matrix = np.zeros((n, n))
    
    for i, j in combinations(range(n), 2):
        start_node = ox.nearest_nodes(G, locations[i][0], locations[i][1])
        end_node = ox.nearest_nodes(G, locations[j][0], locations[j][1])
        
        # Shortest path
        try:
            route = nx.shortest_path(
              G, start_node, end_node, weight="length"
            )
            distance = sum(
              G[route[k]][route[k+1]][0]['length']
              for k in range(len(route)-1)
            )
        except nx.NetworkXNoPath:
            distance = float('inf')
        
        distance_matrix[i][j] = distance
        distance_matrix[j][i] = distance
    
    return distance_matrix
```

---

## 6. 🤖 Chi Tiết DQN Training

### **Training Loop**

```python
from stable_baselines3 import DQN
from RL_gym_environment.udupi_delivery_env import UdupiDeliveryEnv

# 1. Create environment
env = UdupiDeliveryEnv(
  graph_path="data/udupi.graphml",
  delivery_file="data/deliveries.csv"
)

# 2. Initialize DQN agent
model = DQN(
  policy="MlpPolicy",        # Multi-layer perceptron
  env=env,
  learning_rate=0.0001,      # How fast to update weights
  buffer_size=50000,         # Memory for experience replay
  batch_size=32,             # Samples per update
  exploration_fraction=0.1,  # When to stop random exploration
  exploration_initial_eps=1.0,    # Start: 100% random
  exploration_final_eps=0.05,     # End: 5% random, 95% learned
  verbose=1,
  tensorboard_log="logs/udupi"
)

# 3. Train for N timesteps
model.learn(
  total_timesteps=50000,
  callback=RewardCallback(),
  log_interval=10
)

# 4. Save model
model.save("models/udupi_dqn_model")

# 5. Load and test
loaded_model = DQN.load("models/udupi_dqn_model", env=env)
obs, info = env.reset()
for _ in range(1000):
  action, _states = loaded_model.predict(obs, deterministic=True)
  obs, rewards, terminated, truncated, info = env.step(action)
  env.render()
```

### **How DQN Works (Simplified)**

```
Episode starts:
└─ Initialize environment
   ├─ Set agent at depot
   ├─ Set 10 deliveries to complete
   └─ Current time = 8:00 AM

Loop for each timestep:
  1. Agent observes state (35D vector)
  2. Neural network predicts Q-values
     ├─ Q(s, a1) = expected future reward for action 1
     ├─ Q(s, a2) = expected future reward for action 2
     └─ ... for all deliveries
  3. Choose action with highest Q-value
     └─ (or random with probability epsilon for exploration)
  4. Execute action
     ├─ Travel to delivery location
     ├─ Update time
     └─ Check if on-time or late
  5. Receive reward
     ├─ +100 if on-time
     ├─ -50 if late
     └─ -20 for long distance
  6. Update neural network
     └─ Loss = (predicted Q-value - actual Q-value)²
     └─ Backpropagation updates weights

Episode ends:
  ├─ All deliveries completed ✓
  ├─ Or time reaches 8:00 PM (end of day)
  └─ Calculate total reward & metrics

After many episodes:
  └─ Agent learns optimal policy
     └─ For any state, predicts best action
```

---

## 7. 🗺️ Google OR-Tools VRP Solver

### **Setting up a VRP Problem**

```python
from ortools.linear_solver import pywraplp
from ortools.routing import routing_enums_pb2

def solve_vrp(locations, deliveries, vehicles):
    """
    locations: list of (lat, lng) tuples
    deliveries: list of delivery objects with time windows
    vehicles: list of vehicle objects
    """
    
    # 1. Create routing index manager
    manager = routing_lib.RoutingIndexManager(
      num_locations=len(locations),
      num_vehicles=len(vehicles),
      depot=0  # Starting point (depot)
    )
    
    # 2. Create routing model
    routing = routing_lib.RoutingModel(manager)
    
    # 3. Define distance callback
    def distance_callback(from_idx, to_idx):
        # Convert indices to locations
        from_node = manager.IndexToNode(from_idx)
        to_node = manager.IndexToNode(to_idx)
        # Calculate distance (use OSMnx graph)
        return get_distance(
          locations[from_node],
          locations[to_node]
        )
    
    distance_callback_index = routing.SetArcCostEvaluatorOfAllVehicles(
      distance_callback
    )
    
    # 4. Add time dimension (for time windows)
    def time_callback(from_idx, to_idx):
        from_node = manager.IndexToNode(from_idx)
        to_node = manager.IndexToNode(to_idx)
        return get_travel_time(
          locations[from_node],
          locations[to_node]
        )
    
    transit_callback_index = routing.SetTransitCallbacks(
      time_callback
    )
    
    time_dimension = routing.GetDimensionOrCreate(
      "Time",
      slack_max=30*60,  # 30 min slack
      capacity=20*60,   # 20 hour capacity
      fix_start_cumul_to_zero=True
    )
    
    # 5. Add time window constraints
    for i, delivery in enumerate(deliveries):
        time_window = delivery['time_window']
        start_time = int(time_window['start'])
        end_time = int(time_window['end'])
        
        dimension.CumulVar(manager.NodeToIndex(i+1)).SetRange(
          start_time, end_time
        )
    
    # 6. Add vehicle capacity constraint
    def demand_callback(from_idx):
        node = manager.IndexToNode(from_idx)
        return deliveries[node]['weight']
    
    capacity_dimension = routing.GetDimensionOrCreate(
      "Capacity",
      slack_max=0,
      vehicle_capacities=[v['capacity'] for v in vehicles]
    )
    
    # 7. Set first solution strategy
    search_parameters = routing_enums_pb2.RoutingSearchParameters()
    search_parameters.first_solution_strategy = (
      routing_enums_pb2.FirstSolutionStrategy.PATH_CHEAPEST_ARC
    )
    search_parameters.time_limit.FromSeconds(60)
    
    # 8. Solve
    solution = routing.SolveFromAssignmentWithParameters(
      initial_solution, search_parameters
    )
    
    # 9. Extract solution
    routes = []
    for vehicle_id in range(len(vehicles)):
        route = []
        index = routing.Start(vehicle_id)
        while not routing.IsEnd(index):
            route.append(manager.IndexToNode(index))
            index = solution.Value(routing.NextVar(index))
        routes.append(route)
    
    return routes, solution
```

---

## 8. 🔌 WebSocket & Real-time Updates

### **Socket.io Location Tracking**

```typescript
// Server side (backend/live_location_tracking)
import { Server } from "socket.io";

const io = new Server(3001, {
  cors: { origin: "*" }
});

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);
  
  // Driver sends location
  socket.on("driver_location_update", async (data) => {
    const { driver_id, latitude, longitude, timestamp } = data;
    
    // Store in database
    await prisma.driverLocation.create({
      data: {
        driver_id,
        latitude,
        longitude,
        timestamp: new Date(timestamp),
        accuracy: data.accuracy
      }
    });
    
    // Broadcast to all connected admins
    io.emit("location_updated", {
      driver_id,
      latitude,
      longitude,
      timestamp,
      updated_at: new Date()
    });
  });
  
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

io.listen(3001, () => {
  console.log("Socket.io server running on port 3001");
});

// Client side (driver_frontend)
import io from "socket.io-client";

const socket = io("http://localhost:3001");

async function trackLocation() {
  const location = await Location.getCurrentPositionAsync({});
  
  socket.emit("driver_location_update", {
    driver_id: currentDriver.id,
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
    accuracy: location.coords.accuracy,
    timestamp: new Date().getTime()
  });
}

// Update every 10 seconds
setInterval(trackLocation, 10000);

// Client side (frontend - admin dashboard)
const socket = io("http://localhost:3001");

socket.on("location_updated", (data) => {
  // Update map with new location
  updateDriverMarker(data.driver_id, data.latitude, data.longitude);
  
  // Update driver info in UI
  setDrivers(prev => prev.map(d => 
    d.id === data.driver_id 
      ? { ...d, latitude: data.latitude, longitude: data.longitude }
      : d
  ));
});
```

---

## 9. 📱 React Native Mobile App Architecture

### **Navigation Structure**

```typescript
// driver_frontend/app/_layout.tsx
import { Stack, Tabs } from "expo-router";

export default function RootLayout() {
  return (
    <RootLayoutNav>
      <Stack>
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </RootLayoutNav>
  );
}

// Tab navigation
function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen 
        name="index"  // Home
        options={{ title: "Home", tabBarIcon: HomeIcon }}
      />
      <Tabs.Screen 
        name="deliveries"  // My Deliveries
        options={{ title: "Deliveries", tabBarIcon: PackageIcon }}
      />
      <Tabs.Screen 
        name="tracking"  // Route tracking
        options={{ title: "Route", tabBarIcon: MapIcon }}
      />
      <Tabs.Screen 
        name="profile"  // Profile
        options={{ title: "Profile", tabBarIcon: UserIcon }}
      />
    </Tabs>
  );
}
```

### **Geolocation Tracking**

```typescript
import * as Location from "expo-location";
import { useEffect, useState } from "react";

export function useLocationTracking(driverId: string) {
  const [location, setLocation] = useState(null);
  const socket = useSocket(); // Custom hook
  
  useEffect(() => {
    // Request location permission
    const requestPermission = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.error('Location permission not granted');
        return;
      }
    };
    
    requestPermission();
    
    // Start tracking
    const subscription = Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 10000,  // Update every 10 seconds
        distanceInterval: 50  // Or if moved 50 meters
      },
      (newLocation) => {
        setLocation(newLocation);
        
        // Send to backend
        socket.emit("driver_location_update", {
          driver_id: driverId,
          latitude: newLocation.coords.latitude,
          longitude: newLocation.coords.longitude,
          accuracy: newLocation.coords.accuracy,
          timestamp: new Date().getTime()
        });
      }
    );
    
    return () => subscription.remove();
  }, [driverId]);
  
  return location;
}
```

---

## 10. 🎨 Frontend (Next.js) Page Structure

### **Pages & Routes**

```
frontend/src/app/
├── layout.tsx                     # Root layout
├── page.tsx                       # Dashboard home
├── login/
│   └── page.tsx                   # Login page
├── register/
│   └── page.tsx                   # Registration
├── dashboard/
│   ├── page.tsx                   # Dashboard overview
│   ├── drivers/                   # Driver management
│   ├── customers/                 # Customer management
│   └── orders/                    # Order management
├── assign/
│   ├── page.tsx                   # Delivery assignment
│   └── [id]/                      # Individual assignment
├── optimize/
│   └── page.tsx                   # Route optimization
├── tracking/
│   └── page.tsx                   # Live tracking map
└── settings/
    └── page.tsx                   # Settings
```

### **Example Page Component**

```typescript
// frontend/src/app/dashboard/page.tsx
"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Card from "@/components/ui/Card";
import Chart from "@/components/Chart";

export default function Dashboard() {
  const [dateRange, setDateRange] = useState("today");
  
  // Fetch dashboard metrics
  const { data: metrics, isLoading } = useQuery({
    queryKey: ["dashboard-metrics", dateRange],
    queryFn: async () => {
      const res = await fetch(
        `/api/dashboard/metrics?range=${dateRange}`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`
          }
        }
      );
      return res.json();
    }
  });
  
  if (isLoading) return <LoadingSkeleton />;
  
  return (
    <div className="space-y-4 p-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* KPI Cards */}
        <Card title="Total Deliveries" value={metrics.total} />
        <Card title="Completed" value={metrics.completed} />
        <Card title="On-Time" value={metrics.onTime} />
        <Card title="Success Rate" value={`${metrics.rate}%`} />
      </div>
      
      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Chart
          title="Deliveries Trend"
          data={metrics.deliveriesTrend}
          type="line"
        />
        <Chart
          title="Status Distribution"
          data={metrics.statusDistribution}
          type="pie"
        />
      </div>
    </div>
  );
}
```

---

## 11. 📊 Database Relationships Diagram

```
┌──────────────┐         ┌──────────────┐
│   Customer   │◄───────►│   Delivery   │
│              │ 1    *  │              │
│ - id         │         │ - id         │
│ - name       │         │ - weight     │
│ - email      │         │ - size       │
│ - lat/lng    │         │ - lat/lng    │
└──────────────┘         └──────┬───────┘
                                │
                                │ 1..* 
                                │
        ┌───────────────────────┼───────────────────┐
        │                       │                   │
        ▼                       ▼                   ▼
┌──────────────────┐   ┌──────────────┐   ┌──────────────┐
│  DeliveryQueue   │   │    Route     │   │  TimeSlot    │
│                  │   │              │   │              │
│ - id             │   │ - id         │   │ - id         │
│ - driver_id (FK) │   │ - driver_id  │   │ - start_time │
│ - delivery_id    │   │ - delivery_id│   │ - end_time   │
│ - status         │   │ - route_json │   └──────────────┘
│ - position       │   │              │
└────────┬─────────┘   └──────────────┘
         │
         │ many
         │
    ┌────▼──────────────┐
    │    Driver         │
    │                   │
    │ - id              │
    │ - name            │
    │ - email           │
    │ - lat/lng         │
    │ - status          │
    └────┬──────────────┘
         │ 1
         │
         ▼ many
    ┌─────────────────┐
    │   Vehicle       │
    │                 │
    │ - id            │
    │ - license_plate │
    │ - type          │
    │ - capacity      │
    └─────────────────┘
```

---

## 12. 🔐 Environment Variables Required

### **Backend (.env)**
```
DATABASE_URL=postgresql://user:password@localhost:5432/delivery_db
PORT=8000
JWT_SECRET=your_jwt_secret_key_here
FRONTEND_URL=http://localhost:3000
LOCATION_SERVICE_URL=http://localhost:3001
FLASK_API_URL=http://localhost:5000
```

### **Frontend (.env.local)**
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_LOCATION_SERVICE_URL=http://localhost:3001
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_key
```

### **Mobile App (.env)**
```
EXPO_PUBLIC_API_URL=http://localhost:8000
EXPO_PUBLIC_LOCATION_SERVICE_URL=http://localhost:3001
```

### **Python (.env)**
```
DATABASE_URL=postgresql://user:password@localhost:5432/delivery_db
FLASK_ENV=development
FLASK_PORT=5000
```

---

## 13. 🚨 Common Issues & Troubleshooting

```
Issue: "Connection refused" on http://localhost:8000
Fix: 
  ├─ Check if backend is running: npm run dev in backend/main
  ├─ Check port: netstat -ano | findstr :8000 (Windows)
  └─ Change port in .env if 8000 is in use

Issue: PostgreSQL connection error
Fix:
  ├─ Check DATABASE_URL in .env
  ├─ Ensure PostgreSQL is running
  ├─ Verify credentials: psql -U postgres
  └─ Create database if not exists

Issue: Socket.io connection fails
Fix:
  ├─ Check location tracking service is running
  ├─ Verify CORS settings
  └─ Check WebSocket port (3001)

Issue: Expo app can't reach backend
Fix:
  ├─ Replace localhost with computer IP
  ├─ EXPO_PUBLIC_API_URL=http://192.168.1.x:8000
  └─ Ensure phone & computer on same network

Issue: DQN training is slow
Fix:
  ├─ Reduce num_deliveries in environment
  ├─ Reduce timesteps (50000 → 10000)
  ├─ Use GPU (requires CUDA)
  └─ Increase batch_size in DQN config
```

---

## 14. 📈 Performance Tips

```
Backend:
├─ Use database indexes (Prisma @index)
├─ Cache frequently accessed data (Redis)
├─ Use pagination for large queries
└─ Enable compression (gzip middleware)

Frontend:
├─ Code splitting with Next.js dynamic imports
├─ Image optimization (next/image)
├─ React Query caching
└─ Lazy load heavy components

Database:
├─ Regular vacuum & analyze
├─ Archive old location tracking data
├─ Use connection pooling
└─ Index frequently queried columns

Python:
├─ Use GPU for training (CUDA)
├─ Batch process deliveries
├─ Cache graph lookups
└─ Use multiprocessing for optimization
```

---

## 15. 🎓 Learning Resources

```
Backend:
├─ Express.js: https://expressjs.com
├─ Prisma: https://www.prisma.io
├─ TypeScript: https://www.typescriptlang.org
└─ Socket.io: https://socket.io

Frontend:
├─ Next.js: https://nextjs.org
├─ React: https://react.dev
├─ Tailwind CSS: https://tailwindcss.com
└─ React Query: https://tanstack.com/query

Mobile:
├─ React Native: https://reactnative.dev
├─ Expo: https://expo.dev
└─ NativeWind: https://www.nativewind.dev

ML/Optimization:
├─ Stable Baselines3: https://stable-baselines3.readthedocs.io
├─ OR-Tools: https://developers.google.com/optimization
├─ OSMnx: https://osmnx.readthedocs.io
└─ Gym: https://gymnasium.farama.org
```

---

Xong! Đây là hướng dẫn chi tiết để chạy và hiểu dự án. 🎉
