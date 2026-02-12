# تغيير كلمة مرور PostgreSQL - الدليل الكامل

## ✅ الطريقة الأسهل: من pgAdmin

### الخطوات:

1. **افتح pgAdmin 4**

2. **افتح Query Tool:**
   - انقر على **PostgreSQL 18** في الشريط الجانبي
   - في القائمة العلوية: **Tools** → **Query Tool**
   - أو اضغط: `Alt + Shift + Q`

3. **نفّذ هذا الأمر SQL:**
   ```sql
   ALTER USER postgres PASSWORD 'كلمة_المرور_الجديدة';
   ```
   
   **مثال:**
   ```sql
   ALTER USER postgres PASSWORD 'postgres123';
   ```

4. **اضغط زر التشغيل** ▶️ (أو F5)

5. **ستظهر رسالة:** `ALTER ROLE` ✅

---

## 💡 نصائح مهمة:

### ✅ استخدم كلمة مرور بسيطة:
- حروف وأرقام فقط
- **تجنب الرموز الخاصة** مثل: `@ # $ % & *`
- هذا فقط للتطوير المحلي!

### أمثلة جيدة:
- `postgres123`
- `admin2024`
- `test1234`

### أمثلة سيئة (ستسبب مشاكل):
- ~~`<REMOVED_PASSWORD>`~~ ❌
- ~~`pass#word!`~~ ❌
- ~~`admin$123`~~ ❌

---

## 🔄 بعد تغيير كلمة المرور:

### 1. حدّث ملف `.env`

افتح: `backend\.env`

غيّر السطر:
```env
DATABASE_URL="postgresql://postgres:كلمة_المرور_الجديدة@localhost:5432/maintenance_db?schema=public"
```

**مثال:**
```env
DATABASE_URL="postgresql://postgres:postgres123@localhost:5432/maintenance_db?schema=public"
```

### 2. احفظ الملف

### 3. نفّذ Migration:
```powershell
cd c:\Users\ahmad\Desktop\osama\maintenance-system\backend
npx prisma migrate dev --name init
```

---

## 🆘 إذا لم تنجح:

### تحقق من المنفذ:

في pgAdmin:
1. انقر يمين على **PostgreSQL 18**
2. **Properties**
3. تبويب **Connection**
4. شاهد رقم **Port**

إذا كان غير `5432`، حدّث `.env`:
```env
DATABASE_URL="postgresql://postgres:password123@localhost:5433/maintenance_db?schema=public"
```
(استبدل 5433 بالمنفذ الصحيح)

---

## 🚀 بعد حل المشكلة:

```powershell
# Migration
npx prisma migrate dev --name init

# Seed البيانات
npm run prisma:seed

# تشغيل Backend
npm run dev
```

---

## ⚡ حل بديل سريع: SQLite

إذا استمرت المشاكل، استخدم SQLite (راجع `SQLITE_QUICK_START.md`)
