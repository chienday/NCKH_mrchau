const { io } = require("socket.io-client");

/**
 * MÔ PHỎNG DI CHUYỂN TÀI XẾ
 * 
 * Script này giả lập một tài xế gửi tọa độ GPS về máy chủ mỗi 2 giây.
 * Cách dùng:
 * 1. Mở terminal tại thư mục gốc dự án.
 * 2. Cài đặt thư viện: npm install socket.io-client
 * 3. Chạy lệnh: node simulate_driver.js [DRIVER_ID]
 */

// Lấy Driver ID từ tham số dòng lệnh hoặc mặc định
let driverId = process.argv[2]; 

const socket = io("http://localhost:4000");

// Tọa độ khởi đầu
let currentLat = 13.340881;
let currentLng = 74.742142;

socket.on("connect", async () => {
    console.log(`✅ Đã kết nối tới Live Tracking Server (ID: ${socket.id})`);
    
    if (!driverId) {
        console.log("⏳ Đang lấy Driver ID từ database...");
        try {
            const res = await fetch("http://localhost:8000/api/drivers");
            const data = await res.json();
            if (data && data.data && data.data.length > 0) {
                driverId = data.data[0].driver_id;
                // lấy tọa độ của driver nếu có
                if (data.data[0].start_location_latitude) {
                    currentLat = data.data[0].start_location_latitude;
                    currentLng = data.data[0].start_location_longitude;
                }
                console.log(`✅ Đã chọn tự động tài xế: ${data.data[0].first_name} (${driverId})`);
            } else {
                console.error("❌ Không tìm thấy tài xế nào trong DB!");
                process.exit(1);
            }
        } catch (e) {
            console.error("❌ Lỗi khi lấy danh sách tài xế từ API chính:", e.message);
            console.log("   Vui lòng đảm bảo backend main (port 8000) đang chạy.");
            process.exit(1);
        }
    }

    console.log(`🚀 Bắt đầu giả lập tài xế: ${driverId}`);
    
    // Gửi vị trí mỗi 2 giây
    setInterval(() => {
        // Tạo biến động nhỏ để mô phỏng sự di chuyển
        currentLat += (Math.random() - 0.5) * 0.001;
        currentLng += (Math.random() - 0.5) * 0.001;

        const locationData = {
            driverId: driverId,
            latitude: currentLat,
            longitude: currentLng,
            timestamp: new Date().toISOString()
        };

        socket.emit("driver_location", locationData);
        console.log(`📍 Sent: Lat ${currentLat.toFixed(6)}, Lng ${currentLng.toFixed(6)}`);
    }, 2000);
});

socket.on("disconnect", () => {
    console.log("❌ Đã ngắt kết nối khỏi server.");
});

socket.on("connect_error", (err) => {
    console.error("⚠️ Lỗi kết nối Socket.IO:", err.message);
});
