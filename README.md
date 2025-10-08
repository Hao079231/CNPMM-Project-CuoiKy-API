
# Shop-BE (Backend)

Repository này chứa API backend cho dự án Shop. Server được xây dựng bằng Node.js + Express và sử dụng MongoDB (Mongoose) để lưu trữ dữ liệu. API cung cấp các route cho xác thực, người dùng, sản phẩm, đơn hàng, giỏ hàng, thương hiệu, danh mục, địa chỉ, đánh giá và wishlist.

## Mục lục

- Tổng quan
- Yêu cầu
- Biến môi trường
- Cài đặt & Chạy
- Seed dữ liệu mẫu
- Xác thực / Cookie
- Tài liệu API (endpoints, yêu cầu quyền)
- Ghi chú

## Tổng quan

Server cung cấp các endpoint REST theo các đường dẫn chính sau:

- `/auth` — Xác thực (đăng ký, đăng nhập, đăng xuất, đặt lại mật khẩu, OTP)
- `/users` — Lấy/ cập nhật người dùng và danh sách người dùng (chỉ admin)
- `/products` — CRUD sản phẩm
- `/orders` — Tạo và quản lý đơn hàng
- `/cart` — Các thao tác giỏ hàng
- `/brands` — Lấy danh sách thương hiệu
- `/categories` — Lấy danh mục
- `/address` — Địa chỉ người dùng
- `/reviews` — Đánh giá sản phẩm
- `/wishlist` — Wishlist của người dùng

## Yêu cầu

- Node.js (khuyến nghị v16+)
- npm
- Một MongoDB (cần chuỗi kết nối)

## Biến môi trường

Tạo file `.env` ở thư mục gốc dự án (cùng cấp với `index.js`) và cung cấp ít nhất các biến sau mà ứng dụng sử dụng:

- `MONGO_URI` — chuỗi kết nối MongoDB
- `SECRET_KEY` — secret JWT dùng cho token đăng nhập và reset mật khẩu
- `LOGIN_TOKEN_EXPIRATION` — thời gian sống của token đăng nhập (ví dụ `7d`)
- `PASSWORD_RESET_TOKEN_EXPIRATION` — thời hạn token reset mật khẩu (ví dụ `1h`)
- `COOKIE_EXPIRATION_DAYS` — số ngày cookie tồn tại (số)
- `ORIGIN` — origin cho CORS (và dùng trong link reset mật khẩu)
- `PRODUCTION` — `true` hoặc `false` (ảnh hưởng SameSite/secure của cookie)
- `EMAIL` — địa chỉ email gửi mail (nodemailer, hiện dùng Gmail)
- `PASSWORD` — mật khẩu email hoặc app password
- `OTP_EXPIRATION_TIME` — thời gian hết hạn OTP (ms), ví dụ `600000` cho 10 phút

Ví dụ `.env`:

```
MONGO_URI=mongodb+srv://USER:PASS@cluster0.mongodb.net/shopdb?retryWrites=true&w=majority
SECRET_KEY=your_jwt_secret
LOGIN_TOKEN_EXPIRATION=7d
PASSWORD_RESET_TOKEN_EXPIRATION=1h
COOKIE_EXPIRATION_DAYS=7
ORIGIN=http://localhost:3000
PRODUCTION=false
EMAIL=youremail@gmail.com
PASSWORD=your_email_password_or_app_password
OTP_EXPIRATION_TIME=600000
```

## Cài đặt & Chạy

Từ thư mục gốc dự án:

1. Cài đặt phụ thuộc

```powershell
npm install
```

2. Chạy server ở môi trường phát triển

```powershell
npm run dev
```

3. Chạy production

```powershell
npm start
```

Server mặc định lắng nghe ở cổng 8000 (xem `index.js`).

## Seed dữ liệu mẫu

Có script seed tại `seed/seed.js`. Để seed dữ liệu chạy:

```powershell
npm run seed
```

## Xác thực / Cookie

- Xác thực sử dụng JWT lưu trong cookie HTTP-only có tên `token`.
- Ứng dụng kiểm tra cookie trên các route bảo vệ bằng `middleware/VerifyToken.js`.
- Kiểm tra quyền admin được thực hiện bởi `middleware/VerifyAdmin.js` — middleware này sẽ verify token trước rồi kiểm tra `req.user.isAdmin`.

Khi user đăng ký hoặc đăng nhập, server sẽ set cookie `token` chứa JWT.

Nếu bạn gọi các endpoint bảo vệ từ client (trình duyệt), nhớ gửi kèm credentials (cookie). Với fetch sử dụng `credentials: 'include'` và cấu hình `ORIGIN` trong `.env`.

## Tài liệu API

Ghi chú:
- Tất cả các route trả về JSON.
- Trừ khi được ghi chú khác, tham số route là REST chuẩn (ví dụ `:id`).

Base URL: http://localhost:8000

### /auth

- POST /auth/signup
  - Mô tả: Tạo tài khoản. Nếu thành công sẽ set cookie `token`.
  - Quyền: Công khai
  - Body: { name, email, password, ... }

- POST /auth/login
  - Mô tả: Đăng nhập và set cookie `token`.
  - Quyền: Công khai
  - Body: { email, password }

- POST /auth/verify-otp
  - Mô tả: Xác thực OTP trong flow đăng ký.
  - Quyền: Công khai
  - Body: { userId, otp }

- POST /auth/resend-otp
  - Mô tả: Gửi lại OTP qua email.
  - Quyền: Công khai
  - Body: { user }

- POST /auth/forgot-password
  - Mô tả: Yêu cầu gửi link reset mật khẩu qua email.
  - Quyền: Công khai
  - Body: { email }

- POST /auth/reset-password
  - Mô tả: Reset mật khẩu bằng token từ email.
  - Quyền: Công khai
  - Body: { userId, token, password }

- GET /auth/check-auth
  - Mô tả: Kiểm tra user hiện tại từ cookie token.
  - Quyền: Cần token hợp lệ (VerifyToken)

- GET /auth/logout
  - Mô tả: Xóa cookie và logout
  - Quyền: Công khai (xóa cookie)

### /users

- GET /users/:id
  - Mô tả: Lấy thông tin user (đã loại bỏ password)
  - Quyền: Công khai

- PATCH /users/:id
  - Mô tả: Cập nhật user theo id (dùng cho cập nhật profile)
  - Quyền: Công khai (Sẽ cập nhật kiểm tra token trong tương lai)

- GET /users
  - Mô tả: Lấy danh sách tất cả user
  - Quyền: Chỉ Admin (VerifyAdmin)

### /products

- POST /products/
  - Mô tả: Tạo sản phẩm
  - Quyền: Công khai (Sẽ cập nhật auth cho admin trong tương lai)
  - Body: các trường sản phẩm

- GET /products/
  - Mô tả: Lấy danh sách sản phẩm với filter tùy chọn
  - Query params: brand, category, user (nếu có sẽ lọc bỏ isDeleted), sort, order, page, limit
  - Quyền: Công khai

- GET /products/:id
  - Mô tả: Lấy sản phẩm theo id
  - Quyền: Công khai

- PATCH /products/:id
  - Mô tả: Cập nhật sản phẩm
  - Quyền: Công khai (Sẽ cập nhật auth cho admin trong tương lai)

- PATCH /products/undelete/:id
  - Mô tả: Khôi phục sản phẩm (set isDeleted=false)
  - Quyền: Công khai (Sẽ cập nhật auth cho admin trong tương lai)

- DELETE /products/:id
  - Mô tả: Xóa mềm sản phẩm (set isDeleted=true)
  - Quyền: Công khai (Sẽ cập nhật auth cho admin trong tương lai)

### /orders

- POST /orders/
  - Mô tả: Tạo đơn hàng
  - Quyền: Công khai (Sẽ cập nhật auth trong tương lai)
  - Body: order object

- GET /orders/
  - Mô tả: Lấy tất cả đơn (hỗ trợ phân trang bằng page & limit)
  - Quyền: Công khai (Sẽ cập nhật quyền của admin trong tương lai)

- GET /orders/user/:id
  - Mô tả: Lấy đơn của 1 user theo id
  - Quyền: Công khai (Sẽ cập nhật kiểm tra quyền trong tương lai)

- PATCH /orders/:id
  - Mô tả: Cập nhật đơn (thay đổi trạng thái...)
  - Quyền: Công khai (Sẽ cập nhật quyền của admin trong tương lai)

### /cart

- POST /cart/
  - Mô tả: Thêm sản phẩm vào giỏ
  - Quyền: Công khai (Hiện chưa có auth. Sẽ cập nhật trong tương lai)
  - Body: cart item

- GET /cart/user/:id
  - Mô tả: Lấy giỏ theo user id
  - Quyền: Công khai (Hiện chưa có auth. Sẽ cập nhật trong tương lai)

- PATCH /cart/:id
  - Mô tả: Cập nhật mục giỏ
  - Quyền: Công khai (Hiện chưa có auth. Sẽ cập nhật trong tương lai)

- DELETE /cart/:id
  - Mô tả: Xóa mục giỏ
  - Quyền: Công khai (Hiện chưa có auth. Sẽ cập nhật trong tương lai)

- DELETE /cart/user/:id
  - Mô tả: Xóa toàn bộ giỏ của user
  - Quyền: Công khai (Hiện chưa có auth. Sẽ cập nhật trong tương lai)

### /brands

- GET /brands/
  - Mô tả: Lấy danh sách thương hiệu
  - Quyền: Công khai

### /categories

- GET /categories/
  - Mô tả: Lấy danh mục
  - Quyền: Công khai

### /address

- POST /address/
  - Mô tả: Tạo địa chỉ cho user
  - Quyền: Công khai (Sẽ cập nhật auth trong tương lai)

- GET /address/user/:id
  - Mô tả: Lấy địa chỉ của user
  - Quyền: Công khai (Sẽ cập nhật auth trong tương lai)

- PATCH /address/:id
  - Mô tả: Cập nhật địa chỉ theo id
  - Quyền: Công khai (Sẽ cập nhật auth trong tương lai)

- DELETE /address/:id
  - Mô tả: Xóa địa chỉ
  - Quyền: Công khai (Sẽ cập nhật auth trong tương lai)

### /reviews

- POST /reviews/
  - Mô tả: Tạo review
  - Quyền: Công khai

- GET /reviews/product/:id
  - Mô tả: Lấy review cho sản phẩm (hỗ trợ phân trang)
  - Quyền: Công khai

- PATCH /reviews/:id
  - Mô tả: Cập nhật review
  - Quyền: Công khai

- DELETE /reviews/:id
  - Mô tả: Xóa review
  - Quyền: Công khai (Sẽ cập nhật auth trong tương lai)

### /wishlist

- POST /wishlist/
  - Mô tả: Thêm sản phẩm vào wishlist
  - Quyền: Công khai (Sẽ cập nhật auth trong tương lai)

- GET /wishlist/user/:id
  - Mô tả: Lấy wishlist của user
  - Quyền: Công khai (Sẽ cập nhật auth trong tương lai)

- PATCH /wishlist/:id
  - Mô tả: Cập nhật mục wishlist
  - Quyền: Công khai (Sẽ cập nhật auth trong tương lai)

- DELETE /wishlist/:id
  - Mô tả: Xóa mục wishlist
  - Quyền: Công khai (Sẽ cập nhật auth trong tương lai)

