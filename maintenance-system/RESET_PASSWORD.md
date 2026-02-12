# إعادة تعيين كلمة مرور PostgreSQL

## الطريقة 1: إعادة تعيين من pgAdmin

1. افتح **pgAdmin 4**
2. انقر بزر الماوس الأيمن على **PostgreSQL 18** (في الشريط الجانبي)
3. اختر **Properties**
4. اذهب إلى تبويب **Connection**
5. يمكنك رؤية معلومات الاتصال

## الطريقة 2: التحقق من كلمة المرور المحفوظة

افتح pgAdmin، إذا اتصل تلقائياً فكلمة المرور محفوظة.

## الطريقة 3: إعادة تعيين كلمة المرور من Command Line

**كـ Administrator:**

```powershell
# العثور على مجلد PostgreSQL bin
cd "C:\Program Files\PostgreSQL\18\bin"

# تشغيل psql كـ postgres
.\psql -U postgres

# في psql shell:
ALTER USER postgres PASSWORD 'new_password_here';
\q
```

استبدل `new_password_here` بكلمة المرور الجديدة.

---

## ✅ بعد معرفة كلمة المرور:

1. حدّث `.env`:
   ```env
   DATABASE_URL="postgresql://postgres:كلمة_المرور_هنا@localhost:5432/maintenance_db?schema=public"
   ```

2. احفظ الملف

3. نفذ:
   ```powershell
   npx prisma migrate dev --name init
   ```

---

## 🆘 حل بديل: استخدم SQLite بدلاً من PostgreSQL

إذا كانت المشكلة معقدة، يمكنك استخدام SQLite للتجربة السريعة:

```powershell
# حدّث .env
DATABASE_URL="file:./dev.db"

# حدّث prisma/schema.prisma
# غيّر provider من "postgresql" إلى "sqlite"

# نفذ migration
npx prisma migrate dev --name init
```
