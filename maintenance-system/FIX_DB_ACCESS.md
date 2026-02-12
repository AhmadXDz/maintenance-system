# 🔐 الحل النهائي: إنشاء مستخدم جديد للتطبيق

بما أنك متصل بـ pgAdmin، سننشئ مستخدم جديد بكلمة مرور بسيطة لاستخدامه في التطبيق.

## 1️⃣ افتح Query Tool في pgAdmin

1. في **pgAdmin**، تأكد أنك متصل بالسيرفر **PostgreSQL 18**.
2. انقر بزر الماوس الأيمن على **Databases** (أو على postgres).
3. اختر **Query Tool**.

## 2️⃣ انسخ والصق هذا الكود

انسخ هذا الكود بالكامل وضعه في Query Tool ثم اضغط زر التشغيل (▶️):

```sql
-- 1. إنشاء مستخدم جديد
CREATE USER app_user WITH PASSWORD 'App12345';

-- 2. إعطاء صلاحيات المسؤول (للتطوير فقط) لتجنب مشاكل الصلاحيات
ALTER USER app_user WITH SUPERUSER;
GRANT ALL PRIVILEGES ON DATABASE maintenance_db TO app_user;
```

**تأكد من ظهور رسالة نجاح (CREATE ROLE ...)**

---

## 3️⃣ هذا كل شيء!

لقد قمت أنا بتحديث ملف `.env` مسبقاً لاستخدام:
- المستخدم: `app_user`
- كلمة المرور: `App12345`

الآن فقط قم بتشغيل الأمر التالي في التيرمينال:

```powershell
cd maintenance-system\backend
npx prisma migrate dev --name init
```
