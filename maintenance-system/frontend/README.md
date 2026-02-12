# Frontend - نظام إدارة طلبات الصيانة

نظام إدارة طلبات الصيانة للمستشفى الأهلي - واجهة المستخدم

## التقنيات المستخدمة

- React 18+ مع TypeScript
- Vite (أداة البناء)
- Material-UI (مكتبة المكونات)
- React Router (التنقل)
- TanStack Query (React Query)
- Zustand (إدارة الحالة)
- Axios (HTTP Client)
- Socket.IO Client (الإشعارات الفورية)
- Framer Motion (الرسوم المتحركة)

## البدء

### 1. تثبيت الحزم
```bash
cd maintenance-system/frontend
npm install
```

### 2. تشغيل التطبيق
```bash
npm run dev
```

التطبيق سيعمل على: `http://localhost:5173`

### 3. بناء للإنتاج
```bash
npm run build
```

## بيانات الدخول التجريبية

**المسؤول:**
- Username: `admin`
- Password: `Admin@123456`

**فني الصيانة:**
- Username: `technician1`
- Password: `Tech@123456`

**الموظف:**
- Username: `employee1`
- Password: `Employee@123456`

## هيكل المشروع

```
src/
├── components/      # المكونات المشتركة
├── pages/           # الصفحات
├── services/        # خدمات API
├── store/           # Zustand stores
├── theme.ts         # نظام الثيمات
├── App.tsx          # التطبيق الرئيسي
└── main.tsx         # نقطة الدخول
```

## الميزات

- ✅ دعم كامل للعربية و RTL
- ✅ نظام ثيمات ديناميكي (ألوان سكنية وزرقاء)
- ✅ واجهة responsive تعمل على جميع الأجهزة
- ✅ نظام مصادقة آمن مع JWT
- ✅ إدارة حالة متقدمة
- ✅ رسوم متحركة سلسة
