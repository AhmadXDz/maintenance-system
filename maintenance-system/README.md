# نظام إدارة طلبات الصيانة - المستشفى الأهلي

نظام شامل لإدارة طلبات الصيانة العامة لدائرة الهندسة والصيانة

## 🏗️ البنية

```
maintenance-system/
├── backend/           # Node.js + Express + PostgreSQL
└── frontend/          # React + TypeScript + Vite
```

## 🚀 البدء السريع

### المتطلبات

- Node.js v20+
- PostgreSQL 14+
- npm or yarn

### 1. إعداد Backend

```bash
cd backend

# تثبيت الحزم
npm install

# إعداد قاعدة البيانات
# أنشئ قاعدة بيانات PostgreSQL:
# CREATE DATABASE maintenance_db;

# تحديث DATABASE_URL في .env

# تشغيل Migrations
npx prisma migrate dev --name init

# إنشاء بيانات تجريبية
npm run prisma:seed

# تشغيل الخادم
npm run dev
```

الخادم سيعمل على: `http://localhost:3000`

### 2. إعداد Frontend

```bash
cd frontend

# تثبيت الحزم
npm install

# تشغيل التطبيق
npm run dev
```

التطبيق سيعمل على: `http://localhost:5173`

## 👤 بيانات الدخول الافتراضية

**المسؤول (Admin):**

- اسم المستخدم: `admin`
- كلمة المرور: `admin123`

**الموظف العام (Employee):**
_حساب موحد لجميع مقدمي الطلبات_

- اسم المستخدم: `employee`
- كلمة المرور: `employee123`

**فني الصيانة (Technician):**

- اسم المستخدم: `technician1` (أو `technician2`, `technician3`)
- كلمة المرور: `tech123`

## 📚 الوثائق

- [Backend README](./backend/README.md) - تعليمات الخادم
- [Frontend README](./frontend/README.md) - تعليمات الواجهة
- [Implementation Plan](../brain/.../implementation_plan.md) - الخطة الكاملة

## 🎨 الميزات الحالية

✅ نظام مصادقة آمن  
✅ دعم كامل للعربية و RTL  
✅ ثيمات ديناميكية (ألوان سكنية وزرقاء)  
✅ صفحة تسجيل دخول احترافية  
✅ لوحات تحكم للأدوار الثلاثة

## 📝 الخطوات التالية

قريباً:

- إدارة طلبات الصيانة (CRUD)
- تعيين الفنيين
- كتابة التقارير
- الإشعارات الفورية
- التقارير والإحصائيات

## 📜 الترخيص

© 2026 المستشفى الأهلي - جميع الحقوق محفوظة
