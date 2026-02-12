# نظام إدارة طلبات الصيانة - دليل التشغيل السريع

## ⚠️ المسار الصحيح

الملفات موجودة في:
```
c:\Users\ahmad\Desktop\osama\maintenance-system\
├── backend/
└── frontend/
```

## 🚀 خطوات التشغيل

### 1. تشغيل Backend

```bash
# الانتقال للمسار الصحيح
cd c:\Users\ahmad\Desktop\osama\maintenance-system\backend

# تثبيت الحزم (إذا لم يتم بعد)
npm install

# توليد Prisma Client
npx prisma generate

# إنشاء قاعدة البيانات والجداول
# ملاحظة: تأكد من تشغيل PostgreSQL أولاً وإنشاء قاعدة بيانات
npx prisma migrate dev --name init

# إنشاء بيانات تجريبية
npm run prisma:seed

# تشغيل الخادم
npm run dev
```

### 2. تشغيل Frontend (في terminal آخر)

```bash
# الانتقال للمسار الصحيح
cd c:\Users\ahmad\Desktop\osama\maintenance-system\frontend

# تثبيت الحزم (إذا لم يتم بعد)
npm install

# تشغيل التطبيق
npm run dev
```

## 📝 بيانات الدخول

**المسؤول:**
- Username: `admin`
- Password: `Admin@123456`

**فني الصيانة:**
- Username: `technician1`
- Password: `Tech@123456`

**الموظف:**
- Username: `employee1`
- Password: `Employee@123456`

## 🔧 إعداد قاعدة البيانات

قبل تشغيل migrations، تأكد من:

1. تشغيل PostgreSQL
2. إنشاء قاعدة بيانات:
```sql
CREATE DATABASE maintenance_db;
```

3. تحديث ملف `.env` في مجلد backend إذا لزم الأمر:
```
DATABASE_URL="postgresql://postgres:password@localhost:5432/maintenance_db?schema=public"
```
