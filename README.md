

## Cấu trúc dự án
```
project/
├── backend/      Node.js + Express + MongoDB
├── feUser/       React — Giao diện khách hàng (port 5173)
└── feAdmin/      React — Quản trị admin (port 5174)
```

---

## 1. Cài đặt & Chạy Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed       
npm run dev         
```

**Tài khoản mẫu sau khi seed:**
| Role     | Email                  | Password |
|----------|------------------------|----------|
| Admin    | admin@toyworld.vn      | admin123 |
| Customer | user@toyworld.vn       | user123  |

---

## 2. Chạy feUser (Khách hàng)

```bash
cd feUser
cp .env.example .env
npm install
npm run dev        
```

---

## 3. Chạy feAdmin (Quản trị)

```bash
cd feAdmin
cp .env.example .env
npm install
npm run dev -- --port 5174
```



