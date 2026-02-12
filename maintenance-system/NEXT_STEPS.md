# ✅ PostgreSQL مثبت ويعمل!

## 🎯 الخطوات المتبقية (سريعة!)

### 1️⃣ أنشئ قاعدة البيانات

**الطريقة 1: باستخدام pgAdmin (سهلة)**
1. افتح **pgAdmin 4** من قائمة Start
2. أدخل Master Password (إذا طُلب منك)
3. في الشجرة اليسرى: **Servers > PostgreSQL 18 > Databases**
4. انقر يمين على **Databases** → **Create** → **Database**
5. الاسم: `maintenance_db`
6. اضغط **Save**

**الطريقة 2: باستخدام SQL**
في pgAdmin Query Tool:
```sql
CREATE DATABASE maintenance_db;
```

---

### 2️⃣ حدّث ملف `.env`

افتح: `c:\Users\ahmad\Desktop\osama\maintenance-system\backend\.env`

غيّر السطر:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/maintenance_db?schema=public"
```

إلى (استبدل `YOUR_PASSWORD` بكلمة مرورك):
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/maintenance_db?schema=public"
```

⚠️ **مهم**: استبدل `YOUR_PASSWORD` بكلمة المرور التي اخترتها عند تثبيت PostgreSQL!

---

### 3️⃣ نفذ Migrations

```powershell
cd c:\Users\ahmad\Desktop\osama\maintenance-system\backend
npx prisma migrate dev --name init
```

إذا نجح ✅، نفذ:
```powershell
npm run prisma:seed
```

---

### 4️⃣ شغّل Backend

```powershell
npm run dev
```

**سيعمل على:** `http://localhost:3000` 🎉

---

### 5️⃣ شغّل Frontend (في terminal جديد)

```powershell
cd c:\Users\ahmad\Desktop\osama\maintenance-system\frontend
npm run dev
```

**سيعمل على:** `http://localhost:5173` 🚀

---

## 👤 بيانات الدخول

افتح: `http://localhost:5173`

| الدور | Username | Password |
|------|----------|----------|
| مسؤول | `admin` | `Admin@123456` |
| فني صيانة | `technician1` | `Tech@123456` |
| موظف | `employee1` | `Employee@123456` |

---

## ❓ إذا واجهت مشكلة في الـ migration

### خطأ: "Can't reach database server"
- تحقق من كلمة المرور في `.env`
- تأكد من أن الخدمة تعمل: `Get-Service postgresql-x64-18`

### خطأ: "Database doesn't exist"
- تأكد من إنشاء `maintenance_db` في pgAdmin

### خطأ: "Port already in use"
- أغلق أي تطبيق يستخدم المنفذ 3000 أو 5173

---

**الخطوة التالية الآن:** أنشئ قاعدة البيانات في pgAdmin! 🗄️
