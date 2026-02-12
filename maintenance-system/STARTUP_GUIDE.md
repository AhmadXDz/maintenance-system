# ✅ دليل التشغيل السريع - نظام إدارة طلبات الصيانة

## 📍 المسار الحالي
أنت الآن في: `c:\Users\ahmad\Desktop\osama\maintenance-system\backend`

## 🔄 الحالة الحالية
✅ تم تثبيت dependencies الآن

## 📋 الخطوات التالية

### 1️⃣ توليد Prisma Client
```powershell
npx prisma generate
```

### 2️⃣ إعداد قاعدة البيانات PostgreSQL

**أ. تأكد من تشغيل PostgreSQL**

**ب. أنشئ قاعدة بيانات:**
```sql
CREATE DATABASE maintenance_db;
```

**ج. تحديث ملف `.env` إذا لزم الأمر:**
افتح `.env` وتأكد من صحة `DATABASE_URL`:
```
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/maintenance_db?schema=public"
```
(استبدل `your_password` بكلمة مرور PostgreSQL الخاصة بك)

### 3️⃣ تشغيل Migrations
```powershell
npx prisma migrate dev --name init
```

### 4️⃣ إنشاء بيانات تجريبية
```powershell
npm run prisma:seed
```

### 5️⃣ تشغيل Backend
```powershell
npm run dev
```
سيعمل الخادم على: `http://localhost:3000`

### 6️⃣ تشغيل Frontend (في terminal جديد)
```powershell
# افتح PowerShell جديد
cd c:\Users\ahmad\Desktop\osama\maintenance-system\frontend
npm run dev
```
سيعمل التطبيق على: `http://localhost:5173`

---

## 👤 بيانات الدخول الافتراضية

| الدور | Username | Password |
|------|----------|----------|
| مسؤول | `admin` | `Admin@123456` |
| فني صيانة | `technician1` | `Tech@123456` |
| موظف | `employee1` | `Employee@123456` |

---

## ⚠️ ملاحظات مهمة

1. **PostgreSQL**: تأكد من تشغيل خدمة PostgreSQL قبل تشغيل migrations
2. **Port 3000**: تأكد من أن المنفذ 3000 غير مستخدم
3. **Port 5173**: تأكد من أن المنفذ 5173 غير مستخدم

---

## 🐛 حل المشاكل الشائعة

### خطأ: "Cannot connect to database"
- تأكد من تشغيل PostgreSQL
- تحقق من صحة `DATABASE_URL` في ملف `.env`

### خطأ: "Port already in use"  
- أغلق أي تطبيق يستخدم المنفذ 3000 أو 5173
- أو غير المنفذ في ملفات الإعداد

### خطأ: "Prisma Schema not found"
- تأكد من وجود `prisma/schema.prisma`
- إذا لم يكن موجوداً، استخدم `npx prisma init`

---

## 📞 الدعم

إذا واجهت أي مشاكل، تحقق من:
- `backend/README.md` - للمزيد من التفاصيل
- `frontend/README.md` - لتفاصيل Frontend
- `../brain/.../implementation_plan.md` - للخطة الكاملة
