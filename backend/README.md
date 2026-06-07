# Photo Sharing API

Backend Express + MongoDB cho bài final photo sharing.

## Chạy server

```bash
npm install
npm run dev
```

Server mặc định chạy ở `http://localhost:8081`.

Nếu có MongoDB riêng, tạo `.env`:

```bash
DB_URL=mongodb://localhost:27017/photo-sharing
```

Nếu không có `DB_URL`, app tự chạy `mongodb-memory-server` và lưu data ở
`mongodb_data/` để lần sau mở lại vẫn còn dữ liệu demo.

Tài khoản seed mẫu dùng password `weak`, ví dụ:

```text
login_name: malcolm
password: weak
```
