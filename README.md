# 🌍 Tripla — Travel Planning Workspace

> **"Trip is the center, booking is the result."**
> 
> Tripla là một không gian làm việc (workspace) lập kế hoạch du lịch hiện đại, giúp chuyển hóa những nguồn cảm hứng du lịch tản mạn thành các lịch trình hoàn chỉnh và tối ưu. Khám phá điểm đến qua các video ngắn dạng Reels, lưu trữ địa điểm yêu thích, tổ chức ý tưởng theo bộ sưu tập, xây dựng lịch trình chi tiết theo từng ngày bằng tính năng kéo thả thông minh, trực quan hóa lộ trình trên bản đồ tương tác, và quản lý chi phí chuyến đi trong thời gian thực — tất cả hội tụ trong một nền tảng duy nhất.

---

## 📋 Yêu cầu Hệ thống (System Requirements)

### 1. Yêu cầu Chức năng (Functional Requirements)
*   **Xác thực & Phân quyền Người dùng (Authentication & Role Management):**
    *   Hỗ trợ đăng ký và đăng nhập bảo mật bằng JWT (JSON Web Token), duy trì phiên làm việc an toàn.
    *   Phân chia vai trò rõ ràng:
        *   `Traveler` (Khách du lịch): Đồng thời đóng vai trò là `Content Creator` có quyền đăng tải video Reels, tạo chuyến đi, lưu địa điểm và thực hiện đặt vé/phòng.
        *   `Admin` (Quản trị viên): Quản lý cơ sở người dùng, phê duyệt hoặc cấm tài khoản, theo dõi số liệu phân tích hệ thống qua dashboard chuyên biệt.
*   **Khám phá bằng Video ngắn (Explore Reels):**
    *   Trình phát Reels dạng dọc cuộn mượt mà (tương tự TikTok) hiển thị các video chia sẻ trải nghiệm thực tế.
    *   Tương tác trực tiếp: Thả tim (Like) và Lưu địa điểm (Save Location) được gắn thẻ trong Reels trực tiếp từ màn hình xem.
    *   **Creator Studio**: Cho phép người dùng đăng tải Reels mới, tải lên video và liên kết thẻ địa điểm du lịch tương ứng.
*   **Khám phá Địa điểm & Lưu trữ (Destinations & Saved Places):**
    *   Tra cứu thông tin chi tiết các điểm đến nổi tiếng kèm hình ảnh sắc nét, định vị bản đồ, các đánh giá thực tế và danh sách vé tham quan (Attractions).
    *   Đánh giá địa điểm (Review & Rating) dựa trên thang điểm và bình luận của cộng đồng.
    *   Lưu trữ địa điểm yêu thích vào thư mục cá nhân (Saved Places).
*   **Không gian Lập kế hoạch Chuyến đi (Trip Workspace):**
    *   Khởi tạo chuyến đi linh hoạt với thông tin tiêu điểm: Ngày đi/về, ảnh bìa, và tổng ngân sách mục tiêu.
    *   Giao diện Workspace 3 cột đột phá:
        *   **Cột trái (Saved Places)**: Danh sách các địa điểm đã lưu của người dùng hoặc các gợi ý điểm đến phổ biến.
        *   **Cột giữa (Daily Timeline)**: Lịch trình hoạt động chi tiết chia theo buổi (Sáng, Chiều, Tối).
            *   *Kéo thả (Drag & Drop)*: Di chuyển vị trí các hoạt động giữa các ngày và các khung giờ.
            *   *Kéo dãn thay đổi thời lượng (Drag-to-Resize)*: Hover vào cạnh dưới của thẻ hoạt động để kéo lên/xuống chỉnh sửa thời gian (bước nhảy 15 phút) thay vì nhập thủ công.
        *   **Bảng Dịch vụ Đã đặt (Booked Services - Fixed)**: Nằm cố định ở đầu trang Timeline, gom các dịch vụ lưu trú (Stays) và xe khách (Buses) đã thanh toán để người dùng tham khảo mốc thời gian di chuyển/lưu trú cố định.
        *   **Cột phải (Interactive Map)**: Bản đồ tương tác sử dụng Leaflet hiển thị trực quan các điểm đến.
            *   Các hoạt động vui chơi liên kết bằng các đường nối trình tự di chuyển.
            *   Các điểm lưu trú (Stays) hiển thị bằng pin màu xanh lá và xe khách (Buses) hiển thị bằng pin màu tím độc lập, tĩnh lặng trên bản đồ để tránh làm rối mắt lộ trình.
    *   **Quản lý tài chính (Expense Manager)**: Theo dõi ngân sách chuyến đi, cập nhật biểu đồ tiến trình chi tiêu thực tế, ghi chép các khoản chi tiêu và chia sẻ chi phí tự động giữa các cộng tác viên (`collaborators`).
    *   **Lập kế hoạch nhóm (Collaborative Planning)**: Mời bạn bè tham gia chỉnh sửa lịch trình chung theo thời gian thực qua email.
*   **Mô phỏng Thanh toán & Đặt dịch vụ (Booking & Payment Simulation):**
    *   Tích hợp đặt phòng khách sạn (Stay booking), đặt vé xe khách (Bus booking) và đặt vé tham quan (Attraction booking).
    *   **Tripla Rewards**: Hệ thống điểm thưởng cho phép tích lũy và quy đổi điểm để trừ trực tiếp vào hóa đơn thanh toán (100 điểm = $1).
    *   **Mã giảm giá (Promo Codes)**: Áp dụng các coupon ưu đãi (ví dụ: `TRIPLAHE30`, `DANANGHOT`) để được chiết khấu trực tiếp.
    *   **Giao diện mô phỏng Agoda Security**: Hỗ trợ 3 hình thức giả lập thanh toán:
        *   *Chuyển khoản ngân hàng VietQR*: Tự động sinh mã QR VietQR động kèm nội dung chuyển khoản mã hóa chuẩn xác.
        *   *Ví điện tử MoMo*: Sinh mã QR thanh toán nhanh qua ứng dụng MoMo.
        *   *Thẻ tín dụng (Credit Card)*: Nhập thông tin thẻ quốc tế bảo mật.
    *   *Tự động Đồng bộ lịch trình*: Sau khi đặt thành công, dịch vụ đó sẽ tự động được thêm vào Itinerary ngày được chọn trong chuyến đi của bạn.

### 2. Yêu cầu Phi chức năng (Non-functional Requirements)
*   **Hiệu năng & Phản hồi nhanh (Performance & Responsiveness):**
    *   Backend sử dụng Express.js tối ưu và nạp dữ liệu đệm tốt, đảm bảo thời gian phản hồi API < 200ms.
    *   Frontend Next.js 15 App Router hỗ trợ Server-Side Rendering (SSR) nâng cao điểm số Core Web Vitals (LCP, FID, CLS).
*   **Khả năng tương thích & Responsive (Mobile-First & Responsiveness):**
    *   Giao diện responsive toàn diện từ thiết bị di động đến màn hình desktop siêu rộng.
    *   Các tương tác kéo thả và kéo dãn (Resize) hỗ trợ mượt mà cả chuột lẫn cảm ứng di động.
*   **Bảo mật dữ liệu (Security):**
    *   Mã hóa JWT Token lưu ở Client để xác thực người dùng.
    *   Middleware xác thực đầu cuối chặt chẽ (`authenticate`, `requireRole`).
    *   **ObjectID Validation Middleware**: Kiểm tra định dạng đầu vào của tất cả các route parameter có đuôi `id` để ngăn chặn lỗi `CastError` Mongoose làm sập server (trả về lỗi `400 Bad Request` thay vì `500 Internal Server Error`).
*   **Tính ổn định (Stability):**
    *   MongoDB chạy tham số loại bỏ FTDC crash (`diagnosticDataCollectionEnabled=false`) giúp dịch vụ hoạt động bền bỉ, không bị xung đột bộ nhớ hệ thống Windows.

---

## 🗺️ Sitemap Hệ thống (Platform Sitemap)

Dưới đây là sơ đồ định tuyến các trang trên Tripla:

```mermaid
graph TD
    Home["/ (Trang chủ & Giới thiệu)"] --> Login["/(auth)/login (Đăng nhập)"]
    Home --> Register["/(auth)/register (Đăng ký)"]
    
    Home --> Community["/community (Bảng tin Reels cộng đồng)"]
    Community --> Creator["/creator (Studio đăng Reels & Tag Địa điểm)"]
    
    Home --> Explore["/explore (Khám phá Địa điểm)")
    Explore --> DetailLoc["/explore/[id] (Chi tiết Địa điểm & Đặt vé tham quan)"]
    DetailLoc --> CheckoutAttraction["/checkout/attraction (Thanh toán Vé tham quan)"]
    
    Explore --> DetailHotel["/explore/hotels/[id] (Chi tiết Khách sạn & Chọn hạng phòng)"]
    DetailHotel --> CheckoutStay["/checkout/stay (Thanh toán Đặt phòng Khách sạn)"]
    
    Home --> Buses["/buses (Đặt vé xe khách giường nằm)"]
    Buses --> CheckoutBus["/buses/checkout (Thanh toán Vé xe khách)"]
    
    Home --> Trips["/trips (Danh sách chuyến đi cá nhân)"]
    Trips --> TripWorkspace["/trips/[id] (Không gian lập kế hoạch 3 cột)"]
    
    Home --> Profile["/profile (Trang cá nhân & Quản lý vé E-Voucher)"]
    Home --> Admin["/admin (Bảng điều khiển quản trị viên - Phân quyền/Analytics)"]
```

---

## 📁 Cấu trúc Thư mục Dự án (Project File Structure)

Dự án được cấu trúc dưới dạng **Monorepo** quản lý bởi npm workspaces:

```
tripla/
├── package.json                   # Quản lý Workspaces & lệnh script chạy toàn bộ dự án
├── frontend/                      # 💻 Ứng dụng Client (Next.js 15 App Router)
│   ├── src/
│   │   ├── app/                   # Các trang định tuyến (App Router)
│   │   │   ├── (auth)/            # Đăng nhập & Đăng ký
│   │   │   ├── admin/             # Dashboard Admin
│   │   │   ├── booking/           # Danh sách đặt chỗ
│   │   │   ├── buses/             # Tìm kiếm & Checkout xe khách
│   │   │   ├── checkout/          # Giao diện thanh toán Stay/Attraction
│   │   │   ├── community/         # Bản tin Reels
│   │   │   ├── creator/           # Trang đăng Reels
│   │   │   ├── explore/           # Tìm kiếm khách sạn, địa điểm
│   │   │   ├── trips/             # Planner Workspace chi tiết
│   │   │   ├── profile/           # Thông tin cá nhân & Vé E-Voucher
│   │   │   └── layout.tsx         # Layout gốc & Navigation Bar
│   │   ├── components/            # Các UI components tái sử dụng
│   │   │   ├── map/               # Bản đồ tương tác LeafletMap
│   │   │   ├── ui/                # Các UI nền tảng (button, dialog...)
│   │   │   └── ...
│   │   ├── store/                 # Quản lý State bằng Zustand (useAuthStore, useTripStore)
│   │   └── lib/                   # Hàm tiện ích chung (utils.ts)
│   ├── package.json
│   ├── next.config.js
│   └── tailwind.config.ts
├── backend/                       # 🚀 API Server (Express.js + TypeScript)
│   ├── src/
│   │   ├── app.ts                 # File khởi động API Express Server & Mongoose
│   │   ├── controllers/           # Điều phối logic nghiệp vụ API
│   │   │   ├── authController.ts
│   │   │   ├── tripController.ts  # Xử lý cập nhật Itinerary & làm sạch dữ liệu
│   │   │   ├── bookingController.ts
│   │   │   └── ...
│   │   ├── models/                # Thực thể Mongoose Schemas (MongoDB)
│   │   │   ├── User.ts
│   │   │   ├── Trip.ts
│   │   │   ├── Booking.ts
│   │   │   └── ...
│   │   ├── routes/                # Định tuyến chi tiết API (/api)
│   │   ├── middleware/            # Middleware bảo mật & kiểm tra dữ liệu
│   │   │   ├── auth.ts            # Xác thực JWT & phân quyền vai trò
│   │   │   └── validate.ts        # Validate định dạng tham số ObjectId tránh CastError
│   │   └── seeds/                 # Kịch bản nạp dữ liệu mẫu database
│   ├── package.json
│   └── tsconfig.json
└── README.md                      # Tài liệu hướng dẫn sử dụng dự án
```

---

## 🛠️ Kế hoạch Phát triển & Khởi chạy (Build & Development Plan)

### Môi trường Yêu cầu (Prerequisites)
*   **Node.js**: Phiên bản 18+ (khuyên dùng v20 LTS).
*   **MongoDB**: Chạy cục bộ trên cổng `27017` hoặc kết nối MongoDB Atlas cloud.

### Các bước Cài đặt & Khởi chạy Nhanh

1.  **Cài đặt các gói phụ thuộc (Dependencies):**
    Chạy lệnh sau tại thư mục gốc của dự án để tự động cài đặt dependencies cho cả `frontend` và `backend` nhờ cơ chế npm workspaces:
    ```bash
    npm install
    ```

2.  **Khởi động Cơ sở dữ liệu MongoDB (Local):**
    Đảm bảo MongoDB đã được bật. Nhằm tránh lỗi sập dịch vụ do xung đột tiến trình FTDC của MongoDB trên Windows, khởi động mongodb với cấu hình vô hiệu hóa FTDC:
    ```bash
    mongod --dbpath mongodb-data --port 27017 --setParameter diagnosticDataCollectionEnabled=false
    ```

3.  **Khởi tạo dữ liệu mẫu (Seeding Database):**
    Nạp dữ liệu mẫu phong phú bao gồm các địa điểm tại Hà Nội, Đà Nẵng, Sa Pa, hệ thống khách sạn, xe khách, danh sách Reels mẫu, và thiết lập tài khoản khách dùng thử:
    ```bash
    npm run seed:backend
    ```

4.  **Khởi chạy dự án ở chế độ phát triển (Development Mode):**
    Mở các terminal độc lập để chạy đồng thời API Server và Next.js Client thông qua các script monorepo:
    
    *   **Khởi chạy API Server (Backend - http://localhost:5000):**
        ```bash
        npm run dev:backend
        ```
    *   **Khởi chạy Next.js Client (Frontend - http://localhost:3000):**
        ```bash
        npm run dev:frontend
        ```

5.  **Tài khoản thử nghiệm mặc định:**
    *   **Email**: `user@tripla.com`
    *   **Mật khẩu**: `user123`
    *   *(Tài khoản đã có sẵn chuyến đi mẫu Đà Nẵng kết hợp đặt phòng Haian Beach Hotel và xe limousine để kiểm thử nhanh)*.

### Quy trình Đóng gói Sản phẩm (Production Build)

Khi đóng gói dự án để triển khai thực tế (Production):

*   **Build dự án Backend (TypeScript compiled):**
    ```bash
    npm run build:backend
    ```
    Lệnh này sẽ chuyển đổi toàn bộ mã nguồn TypeScript từ thư mục `backend/src/` sang mã nguồn JavaScript sạch trong thư mục `backend/dist/`.

*   **Build dự án Frontend (Next.js Optimization):**
    ```bash
    npm run build:frontend
    ```
    Next.js sẽ tối ưu hóa mã nguồn, thực hiện SSR tĩnh trước khi tạo ra bản build sẵn sàng để serve tại thư mục `frontend/.next/`.

---

## 📝 Bản quyền (License)

Dự án được phân phối dưới giấy phép **MIT**. Vui lòng tham khảo mã nguồn để biết thêm chi tiết.

# DEVWEB
