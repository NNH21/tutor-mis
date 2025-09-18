# Hướng dẫn Hệ thống Phân quyền TutorMis

## 📖 Tổng quan

Hệ thống TutorMis hiện đã được cấu hình với hệ thống phân quyền hoàn chỉnh bao gồm 4 vai trò chính:

- **👑 Admin (Quản trị viên)**: Quản lý toàn bộ hệ thống
- **👨‍🏫 Tutor (Gia sư)**: Cung cấp dịch vụ giảng dạy
- **👨‍🎓 Student (Học sinh)**: Tìm kiếm và đặt lịch học với gia sư
- **👨‍👩‍👧‍👦 Parent (Phụ huynh)**: Quản lý việc học của con em

## 🚀 Cách chạy và test hệ thống

### 1. Khởi động Backend

```bash
cd backend
npm install
npm run dev
```

### 2. Tạo dữ liệu mẫu

```bash
cd backend
npm run seed
```

Lệnh này sẽ tạo ra các tài khoản mẫu:

- **Admin**: `admin@tutormis.com` / `admin123456`
- **Tutor 1**: `tutor1@example.com` / `password123`
- **Tutor 2**: `tutor2@example.com` / `password123`
- **Student 1**: `student1@example.com` / `password123`
- **Student 2**: `student2@example.com` / `password123`
- **Parent 1**: `parent1@example.com` / `password123`
- **Parent 2**: `parent2@example.com` / `password123`

### 3. Khởi động Frontend

Mở file `frontend/index.html` trong trình duyệt hoặc sử dụng Live Server.

## 🔐 Hệ thống Phân quyền

### Cấu trúc Phân quyền

#### 1. User Model (`backend/src/models/User.js`)

```javascript
// Roles được định nghĩa trong enum
role: {
  type: String,
  enum: ['student', 'parent', 'tutor', 'admin'],
  default: 'student'
}

// Các phương thức kiểm tra role
user.hasRole('admin')        // Kiểm tra role cụ thể
user.hasAnyRole(['admin', 'tutor']) // Kiểm tra nhiều roles
user.isAdmin()               // Kiểm tra admin
user.isTutor()               // Kiểm tra tutor
user.canManageUsers()        // Kiểm tra quyền quản lý users
```

#### 2. Middleware Phân quyền (`backend/src/middleware/auth.js`)

```javascript
// Middleware cơ bản
protect                      // Yêu cầu đăng nhập
authorize('admin', 'tutor')  // Yêu cầu role cụ thể
requireAdmin                 // Chỉ admin
requireTutor                 // Chỉ tutor
requireTutorOrAdmin         // Tutor hoặc admin
authorizeOwnerOrAdmin       // Chủ sở hữu hoặc admin
```

### API Routes được bảo vệ

#### Admin Routes (`/api/admin/*`)
- Tất cả routes yêu cầu role `admin`
- `/api/admin/stats` - Thống kê dashboard
- `/api/admin/users` - Quản lý người dùng
- `/api/admin/activities` - Hoạt động gần đây

#### Auth Routes (`/api/auth/*`)
- Public: register, login, forgot-password
- Protected: profile, change-password, logout

#### Tutor Routes (`/api/tutors/*`)
- Public: search, view profile
- Protected: create/update profile (tutor only)

## 🎨 Giao diện theo Role

### Navigation Menu

Hệ thống tự động hiển thị menu khác nhau cho từng role:

#### Guest (Chưa đăng nhập)
- Trang chủ
- Tìm gia sư
- Đăng nhập
- Đăng ký

#### Student
- Trang chủ
- Dashboard
- Tìm gia sư
- Lịch học

#### Parent
- Trang chủ
- Dashboard
- Tìm gia sư
- Lịch học con

#### Tutor
- Trang chủ
- Dashboard
- Hồ sơ gia sư
- Lớp học

#### Admin
- Trang chủ
- Dashboard
- **Quản lý** (Admin panel)
- Tìm gia sư

## 🛠️ Trang Admin Dashboard

### Truy cập Admin Panel

1. Đăng nhập với tài khoản admin: `admin@tutormis.com` / `admin123456`
2. Truy cập: `http://localhost:8080/pages/admin.html`

### Chức năng Admin Dashboard

#### 1. Thống kê Tổng quan
- Tổng số người dùng
- Số lượng gia sư
- Lượt đặt lịch
- Doanh thu

#### 2. Quản lý Người dùng
- Xem danh sách tất cả người dùng
- Tìm kiếm và lọc theo role, status
- Chỉnh sửa thông tin người dùng
- Thay đổi role và status
- Xóa người dùng (trừ admin)

#### 3. Hoạt động Gần đây
- Theo dõi đăng ký mới
- Lịch học được đặt
- Các hoạt động hệ thống

## 🔧 Cách thêm Role mới

### 1. Cập nhật User Model

```javascript
// backend/src/models/User.js
role: {
  type: String,
  enum: ['student', 'parent', 'tutor', 'admin', 'moderator'], // Thêm role mới
  default: 'student'
}
```

### 2. Thêm Middleware

```javascript
// backend/src/middleware/auth.js
const requireModerator = (req, res, next) => {
  if (req.user.role !== 'moderator') {
    return res.status(403).json({
      success: false,
      message: 'Moderator privileges required.'
    });
  }
  next();
};
```

### 3. Cập nhật Navigation

```javascript
// frontend/assets/js/navbar.js
navItems: {
  moderator: [
    { href: '../index.html', icon: 'fas fa-home', text: 'Trang chủ' },
    { href: '../pages/dashboard.html', icon: 'fas fa-tachometer-alt', text: 'Dashboard' },
    { href: '../pages/moderate.html', icon: 'fas fa-shield-alt', text: 'Kiểm duyệt' }
  ]
}
```

## 🛡️ Bảo mật

### Frontend Protection
- Navigation menu tự động thay đổi theo role
- UI components ẩn/hiện dựa trên quyền
- JavaScript kiểm tra role trước khi hiển thị

### Backend Protection
- Middleware xác thực JWT token
- Kiểm tra role cho mọi protected route
- Validation input và sanitization

### Database Security
- Không lưu password dạng plain text
- Hashing với bcrypt
- Indexes cho hiệu suất

## 🧪 Testing Phân quyền

### 1. Test Basic Authentication
```bash
# Đăng nhập với role khác nhau
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@tutormis.com","password":"admin123456"}'
```

### 2. Test Admin Routes
```bash
# Truy cập admin stats (yêu cầu admin token)
curl -X GET http://localhost:5001/api/admin/stats \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### 3. Test Role Restriction
- Đăng nhập với student, cố truy cập `/pages/admin.html`
- Hệ thống sẽ redirect về dashboard
- API sẽ trả về 403 Forbidden

## 📝 Ghi chú quan trọng

### 1. Cấu hình Environment
Đảm bảo file `.env` có cấu hình đúng:
```env
JWT_SECRET=your_super_secret_jwt_key_tutor_mis_2024_development
MONGODB_URI=mongodb://localhost:27017/tutor_mis
```

### 2. Database Connection
Kiểm tra MongoDB đang chạy trên port 27017

### 3. CORS Configuration
Backend đã cấu hình CORS cho development:
- `http://localhost:3000`
- `http://localhost:8080`
- `http://127.0.0.1:5500`

## 🚀 Triển khai Production

### 1. Environment Variables
```env
NODE_ENV=production
JWT_SECRET=your_production_jwt_secret
MONGODB_URI=mongodb://your_production_db
FRONTEND_URL=https://your-domain.com
```

### 2. Security Headers
Backend đã cấu hình helmet.js cho security headers

### 3. Rate Limiting
Đã cấu hình rate limiting: 100 requests/15 minutes

## 📞 Hỗ trợ

Nếu gặp vấn đề:

1. **Không đăng nhập được**: Kiểm tra MongoDB và backend server
2. **Không thấy admin menu**: Đảm bảo đăng nhập với role admin
3. **API trả về 403**: Kiểm tra JWT token và role
4. **Seeder không chạy**: Kiểm tra database connection

### Debug Commands
```bash
# Kiểm tra logs backend
npm run dev

# Clear và seed lại database
npm run seed clear
npm run seed

# Kiểm tra database
mongosh tutor_mis
db.users.find({})
```

---

**Chúc bạn thành công với dự án TutorMis! 🎓✨**