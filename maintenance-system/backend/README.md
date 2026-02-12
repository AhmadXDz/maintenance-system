# Backend - نظام إدارة طلبات الصيانة

## البدء

### 1. تثبيت الحزم
```bash
cd maintenance-system/backend
npm install
```

### 2. إعداد قاعدة البيانات
تأكد من تشغيل PostgreSQL ثم قم بإنشاء قاعدة بيانات:
```sql
CREATE DATABASE maintenance_db;
```

### 3. إعداد ملف .env
تأكد من تحديث `DATABASE_URL` في ملف `.env`

### 4. تشغيل Migrations
```bash
npx prisma migrate dev --name init
```

### 5. إنشاء بيانات تجريبية
```bash
npm run prisma:seed
```

### 6. تشغيل الخادم
```bash
npm run dev
```

الخادم سيعمل على: `http://localhost:3000`

## بيانات الدخول الافتراضية

**المسؤول:**
- Username: `admin`
- Password: `Admin@123456`

**فني الصيانة:**
- Username: `technician1`
- Password: `Tech@123456`

**الموظف:**
- Username: `employee1`
- Password: `Employee@123456`

## Scripts

- `npm run dev` - تشغيل الخادم في وضع التطوير
- `npm run build` - بناء المشروع
- `npm start` - تشغيل المشروع المبني
- `npm run prisma:generate` - توليد Prisma Client
- `npm run prisma:migrate` - تشغيل Migrations
- `npm run prisma:studio` - فتح Prisma Studio
- `npm run prisma:seed` - إنشاء بيانات تجريبية
