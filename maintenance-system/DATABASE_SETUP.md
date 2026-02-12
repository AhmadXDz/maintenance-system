# 🔧 إعداد قاعدة البيانات - الخيارات المتاحة

## الخيار 1: استخدام PostgreSQL محلي (موصى به للإنتاج)

### ✅ إذا كان PostgreSQL مثبت ومشغل:

1. افتح pgAdmin أو أي أداة PostgreSQL
2. أنشئ قاعدة بيانات جديدة:
```sql
CREATE DATABASE maintenance_db;
```

3. حدث ملف `.env` في مجلد backend:
```env
DATABASE_URL="postgresql://postgres:كلمة_المرور@localhost:5432/maintenance_db?schema=public"
```
(استبدل `كلمة_المرور` بكلمة مرور PostgreSQL الخاصة بك)

4. نفذ الأوامر:
```powershell
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

---

## الخيار 2: استخدام SQLite (للتجربة السريعة)

إذا لم يكن لديك PostgreSQL مثبت، يمكنك استخدام SQLite للتجربة:

### الخطوات:

1. **حدّث `prisma/schema.prisma`:**
   
   غيّر السطر:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
   
   إلى:
   ```prisma
   datasource db {
     provider = "sqlite"
     url      = "file:./dev.db"
   }
   ```

2. **حدّث ملف `.env`:**
   
   غيّر `DATABASE_URL` إلى:
   ```env
   DATABASE_URL="file:./dev.db"
   ```

3. **احذف مجلد migrations القديم (إن وجد):**
   ```powershell
   Remove-Item -Recurse -Force .\prisma\migrations
   ```

4. **نفذ الأوامر:**
   ```powershell
   npx prisma migrate dev --name init
   npm run prisma:seed
   npm run dev
   ```

---

## الخيار 3: استخدام Prisma Postgres (سحابي - مجاني)

يمكنك إنشاء قاعدة بيانات مجانية في السحابة:

```powershell
npx create-db
```

سيتم إنشاء قاعدة بيانات تلقائياً وتحديث `DATABASE_URL`.

---

## 🤔 أي خيار تختار؟

- **للإنتاج**: PostgreSQL محلي (الخيار 1)
- **للتجربة السريعة**: SQLite (الخيار 2)
- **للتطوير دون تثبيت**: Prisma Postgres (الخيار 3)

---

## ⚠️ المشكلة الحالية

يبدو أن:
1. PostgreSQL غير مثبت أو غير مشغل
2. أو بيانات الاتصال في `.env` غير صحيحة

**اختر أحد الخيارات أعلاه وأخبرني لأساعدك في التنفيذ!**
