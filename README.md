# TutorMis - Trung tâm kết nối gia sư

## 📖 Mô tả dự án
TutorMis là một nền tảng web kết nối học sinh với gia sư, giúp tìm kiếm và đặt lịch học một cách dễ dàng và hiệu quả.

## 🛠️ Công nghệ sử dụng
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB với MongoDB Compass
- **Authentication**: JWT (JSON Web Tokens)
- **Payment**: VNPay/MoMo Integration (tùy chọn)

## 📁 Cấu trúc dự án
```
tutor_mis/
├── backend/                 # Server-side code
│   ├── src/
│   │   ├── controllers/     # Route handlers
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Custom middleware
│   │   ├── config/         # Configuration files
│   │   ├── utils/          # Utility functions
│   │   └── services/       # Business logic
│   ├── tests/              # Backend tests
│   ├── package.json
│   └── server.js          # Entry point
├── frontend/               # Client-side code
│   ├── assets/
│   │   ├── css/           # Stylesheets
│   │   ├── js/            # JavaScript files
│   │   ├── images/        # Images and icons
│   │   └── fonts/         # Custom fonts
│   ├── pages/             # HTML pages
│   ├── components/        # Reusable components
│   └── index.html         # Main entry point
├── docs/                  # Documentation
│   ├── api.md            # API documentation
│   ├── database.md       # Database schema
│   └── deployment.md     # Deployment guide
└── README.md             # This file
```

## 🚀 Cài đặt và chạy dự án

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- MongoDB Compass (optional, for GUI)

### Backend Setup
```bash
cd backend
npm install
npm run dev
```

### Frontend Setup
```bash
cd frontend
# Serve with live server or any static server
# Or open index.html directly in browser
```

## 📋 Kế hoạch phát triển
1. **Phase 1**: Setup cơ bản và Authentication
2. **Phase 2**: User Management và Profile
3. **Phase 3**: Tutor Management và Search
4. **Phase 4**: Booking System
5. **Phase 5**: Payment và Review System
6. **Phase 6**: Admin Panel
7. **Phase 7**: Testing và Deployment

## 🔧 Scripts
- `npm run dev` - Chạy development server
- `npm run start` - Chạy production server
- `npm test` - Chạy tests
- `npm run build` - Build for production

## 📚 Documentation
Xem thêm trong thư mục `docs/` để biết chi tiết về API, database schema và hướng dẫn deployment.

## 👥 Đóng góp
Đây là dự án đồ án chuyên ngành. Mọi góp ý xin gửi qua email hoặc tạo issue.

## 📄 License
MIT License