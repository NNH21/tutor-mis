# Hướng dẫn cấu hình OAuth với Google và Facebook

## 📋 Tổng quan
TutorMis hiện hỗ trợ đăng nhập/đăng ký thông qua Google và Facebook OAuth. Người dùng có thể:
- Đăng nhập nhanh chóng mà không cần tạo tài khoản mới
- Liên kết tài khoản xã hội với tài khoản hiện có
- Tự động xác thực email từ nhà cung cấp OAuth

## 🔧 Cấu hình Google OAuth

### 1. Tạo Google Cloud Project
1. Truy cập [Google Cloud Console](https://console.cloud.google.com/)
2. Tạo project mới hoặc chọn project hiện có
3. Kích hoạt Google+ API và Google OAuth2 API

### 2. Cấu hình OAuth Consent Screen
1. Vào **APIs & Services** > **OAuth consent screen**
2. Chọn **External** user type
3. Điền thông tin ứng dụng:
   - App name: `TutorMis`
   - User support email: `your-email@domain.com`
   - Developer contact information: `your-email@domain.com`

### 3. Tạo OAuth 2.0 Credentials
1. Vào **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth 2.0 Client ID**
3. Chọn **Web application**
4. Cấu hình:
   - Name: `TutorMis Web Client`
   - Authorized JavaScript origins: `http://localhost:5001`
   - Authorized redirect URIs: `http://localhost:5001/api/auth/google/callback`

### 4. Cập nhật Environment Variables
```env
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
```

## 📘 Cấu hình Facebook OAuth

### 1. Tạo Facebook App
1. Truy cập [Facebook Developers](https://developers.facebook.com/)
2. Click **Create App** > **Consumer**
3. Điền thông tin ứng dụng

### 2. Cấu hình Facebook Login
1. Thêm **Facebook Login** product
2. Vào **Facebook Login** > **Settings**
3. Cấu hình:
   - Valid OAuth Redirect URIs: `http://localhost:5001/api/auth/facebook/callback`
   - Client OAuth Login: `Yes`
   - Web OAuth Login: `Yes`

### 3. Cập nhật Environment Variables
```env
FACEBOOK_APP_ID=your_facebook_app_id_here
FACEBOOK_APP_SECRET=your_facebook_app_secret_here
```

## 🚀 Kiểm tra hoạt động

### 1. Khởi động Backend
```bash
cd backend
npm run dev
```

### 2. Khởi động Frontend
- Sử dụng Live Server trên VS Code
- Hoặc mở `frontend/index.html` trong trình duyệt

### 3. Test OAuth Flow
1. Truy cập trang đăng nhập
2. Click nút "Google" hoặc "Facebook"
3. Đăng nhập với tài khoản xã hội
4. Kiểm tra chuyển hướng về trang chủ

## 🔧 Cấu hình Production

### Google OAuth - Production
```env
# Authorized JavaScript origins
https://yourdomain.com

# Authorized redirect URIs
https://yourdomain.com/api/auth/google/callback
```

### Facebook OAuth - Production
```env
# Valid OAuth Redirect URIs
https://yourdomain.com/api/auth/facebook/callback

# App Domains
yourdomain.com
```

### Environment Variables - Production
```env
NODE_ENV=production
FRONTEND_URL=https://yourdomain.com
SESSION_SECRET=your_super_secure_session_secret_here
```

## 🎯 Tính năng đã implement

### Backend
- ✅ Passport.js strategies cho Google và Facebook
- ✅ OAuth routes (`/auth/google`, `/auth/facebook`)
- ✅ Callback handlers
- ✅ JWT token generation cho OAuth users
- ✅ User model hỗ trợ social accounts
- ✅ Tự động linking accounts nếu email trùng

### Frontend
- ✅ OAuth buttons trong login/register pages
- ✅ OAuth callback handler page
- ✅ Error handling cho OAuth flows
- ✅ Responsive design cho social buttons
- ✅ Automatic redirect sau khi đăng nhập thành công

## 🔐 Bảo mật

### Biện pháp bảo mật đã triển khai:
- JWT tokens với expiration
- Session security với secure cookies
- CORS protection
- Environment variables cho sensitive data
- OAuth state parameter validation
- Email verification từ OAuth providers

### Best practices:
- Không lưu trữ OAuth access tokens
- Sử dụng HTTPS trong production
- Regularly rotate session secrets
- Monitor OAuth API quotas

## 🐛 Troubleshooting

### Lỗi thường gặp:

1. **"redirect_uri_mismatch"**
   - Kiểm tra redirect URIs trong OAuth app settings
   - Đảm bảo URLs chính xác và protocol (http/https)

2. **"invalid_client"**
   - Kiểm tra Client ID/App ID và Secret
   - Verify environment variables

3. **OAuth callback không hoạt động**
   - Kiểm tra frontend URL trong .env
   - Verify callback.html path

4. **Session issues**
   - Kiểm tra session secret
   - Clear browser cookies

## 📚 API Endpoints

### OAuth Endpoints
- `GET /api/auth/google` - Bắt đầu Google OAuth flow
- `GET /api/auth/google/callback` - Google OAuth callback
- `GET /api/auth/facebook` - Bắt đầu Facebook OAuth flow  
- `GET /api/auth/facebook/callback` - Facebook OAuth callback

### Frontend Pages
- `/pages/login.html` - Trang đăng nhập với OAuth buttons
- `/pages/register.html` - Trang đăng ký với OAuth buttons
- `/auth/callback.html` - OAuth callback handler

## 🔄 Luồng OAuth Flow

1. User clicks OAuth button
2. Redirect to OAuth provider
3. User authorizes app
4. Provider redirects to callback URL
5. Backend processes OAuth data
6. Create/update user in database
7. Generate JWT token
8. Redirect to frontend with token
9. Frontend saves auth data
10. Redirect to appropriate dashboard