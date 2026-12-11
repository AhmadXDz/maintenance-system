<div align="center" dir="rtl">

# نظام إدارة الصيانة للمستشفيات

**منصة عربية متكاملة لإدارة طلبات الصيانة، وتنظيم فرق الفنيين، ومتابعة أعمال المستشفى بكفاءة**

[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111827)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)

<img src="./s_logo.png" alt="شعار نظام إدارة الصيانة" width="220"/>

</div>

---

## نظرة عامة

يوفر النظام مساحة واحدة موحدة لتقديم طلبات الصيانة، ومراجعتها، وتعيين الفنيين المناسبين، ومتابعة حالة التنفيذ حتى الإغلاق.

صُمم بواجهة عربية كاملة واتجاه RTL، ويخدم ثلاثة أنواع من المستخدمين بصلاحيات وواجهات مختلفة:

| الدور | الاستخدام |
|:--|:--|
| المسؤول | إدارة المستخدمين وطلبات الصيانة والمخزون والصيانة الوقائية والتحليلات |
| الموظف | تقديم طلبات الصيانة ومتابعة الطلبات والحالات |
| فني الصيانة | استلام المهام وتنفيذها وتسجيل تفاصيل الصيانة |

---

## إمكانيات النظام

- نظام مصادقة آمن عبر Access Token وRefresh Token.
- تسجيل حسابات الفنيين وحالات انتظار التفعيل والموافقة.
- إنشاء طلبات الصيانة وتصنيفها حسب القسم والموقع والأولوية والتأثير.
- تعيين الفنيين للطلبات ومتابعة دورة تنفيذها.
- إدارة المخزون وقطع الغيار وكمياتها.
- لوحات وصلاحيات منفصلة للمسؤول والموظف والفني.
- إشعارات فورية واتصالات Socket.IO.
- واجهة عربية متجاوبة تدعم أحجام الجوال والحاسب.
- سجل تدقيق وآليات للحماية والتحقق من البيانات.

---

## التقنيات المستخدمة

| الواجهة الأمامية | الخلفية وقاعدة البيانات |
|:--|:--|
| React 19 وTypeScript | Node.js وExpress |
| Material UI وEmotion | Prisma ORM |
| React Router وZustand | PostgreSQL |
| Axios وSocket.IO Client | JWT وbcrypt |
| Vite | Zod وExpress Rate Limit |

---

## البنية العامة

```text
maintenance-system/
├── frontend/                 واجهة المستخدم المبنية بـ React وTypeScript
│   └── src/
│       ├── components/       المكونات المشتركة والقوالب
│       ├── pages/            صفحات النظام ولوحات الأدوار
│       ├── services/         الاتصال بالـ API والاتصالات الفورية
│       └── store/            حالة المصادقة وإدارة الجلسة
│
├── backend/                  خادم Express وواجهات API
│   ├── prisma/               مخطط قاعدة البيانات والبيانات التجريبية
│   └── src/
│       ├── controllers/      معالجة طلبات HTTP
│       ├── services/         منطق الأعمال
│       ├── repositories/     عمليات قاعدة البيانات
│       └── routes/           مسارات API
│
└── docker-compose.yml        تشغيل الواجهة والخادم وقاعدة البيانات
```

---

## التشغيل المحلي

### المتطلبات

- Node.js 20 أو أحدث
- PostgreSQL 14 أو أحدث
- npm

### تشغيل المشروع باستخدام Docker

```bash
docker compose up --build
```

بعد اكتمال التشغيل:

- واجهة الموقع: `http://localhost:5173`
- الخادم وواجهات API: `http://localhost:3000`
- فحص جاهزية الخادم: `http://localhost:3000/health`

يجب توفير `JWT_SECRET` عند تشغيل Docker في وضع الإنتاج.

```bash
JWT_SECRET="استبدلها بقيمة سرية قوية" docker compose up --build
```

### تشغيل الواجهة والخادم منفصلين

**الخادم الخلفي**

```bash
cd maintenance-system/backend
npm install
npx prisma generate
npx prisma migrate dev
npm run prisma:seed
npm run dev
```

**الواجهة الأمامية**

```bash
cd maintenance-system/frontend
npm install
npm run dev
```

---

## حسابات تجريبية للتطوير

> هذه الحسابات للاستخدام الاختباري فقط، ويجب تغييرها أو إزالتها قبل النشر العام.

| الدور | اسم المستخدم | كلمة المرور |
|:--|:--|:--|
| مسؤول النظام | `admin` | `admin123` |
| موظف عام | `employee` | `employee123` |
| فني صيانة | `technician1` | `tech123` |
| فني صيانة | `technician2` | `tech123` |
| فني صيانة | `technician3` | `tech123` |

---

## إعداد الاتصال عند النشر

حدد عنوان الخادم في الواجهة باستخدام متغيرات البناء:

```env
VITE_API_URL=https://api.example.com
VITE_SOCKET_URL=https://api.example.com
```

حدد إعدادات الخادم باستخدام متغيرات البيئة:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
JWT_SECRET=قيمة-سرية-عشوائية-طويلة
REFRESH_TOKEN_SECRET=قيمة-سرية-مختلفة-طويلة
PORT=3000
NODE_ENV=production
CORS_ORIGIN=https://app.example.com
```

للاطلاع على خطوات نشر مفصلة، راجع [دليل النشر](./maintenance-system/DEPLOYMENT_GUIDE.md).

---

## الأمان والإنتاج

- لا تستخدم الحسابات الافتراضية أو مفاتيح JWT التجريبية في بيئة الإنتاج.
- استخدم HTTPS وشبكة داخلية موثوقة عند نشر النظام داخل المستشفى.
- اجعل قاعدة البيانات قابلة للنسخ الاحتياطي من مزود الاستضافة.
- راقب ملفات السجل وحدد صلاحيات الوصول حسب أقل امتياز لازم.
- يفضّل فرض سياسات كلمات مرور أقوى وتدوير المفاتيح دورياً.

---

## المساهمة

نرحب بالمقترحات والتحسينات:

1. أنشئ فرعاً جديداً للتعديل.
2. نفذ الاختبارات والبناء قبل رفع التغيير.
3. افتح Pull Request يوضح المشكلة والحل بوضوح.

---

<div align="center" dir="rtl">

نُشئ لخدمة دائرة الهندسة والصيانة في المستشفى الأهلي

</div>
