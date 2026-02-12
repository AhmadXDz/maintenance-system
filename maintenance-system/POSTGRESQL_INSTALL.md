# دليل تثبيت PostgreSQL على Windows

## 📥 التنزيل

يتم الآن فتح صفحة التنزيل الرسمية...

## 📝 خطوات التثبيت

### 1. التنزيل
- حمّل أحدث إصدار من PostgreSQL للـ Windows
- الحجم التقريبي: ~200 MB

### 2. التثبيت

1. **شغّل ملف التثبيت** الذي تم تنزيله
2. **اختر المكونات:**
   - ✅ PostgreSQL Server
   - ✅ pgAdmin 4 (واجهة الإدارة)
   - ✅ Command Line Tools
   - ⬜ Stack Builder (اختياري)

3. **حدد مجلد التثبيت:**
   - الافتراضي: `C:\Program Files\PostgreSQL\16`

4. **كلمة مرور المستخدم postgres:**
   - ⚠️ **مهم جداً**: احفظ هذه الكلمة!
   - اختر كلمة مرور قوية وسهلة التذكر
   - ستحتاجها لاحقاً للاتصال بقاعدة البيانات

5. **رقم المنفذ (Port):**
   - الافتراضي: `5432`
   - احتفظ به كما هو

6. **Locale:**
   - الافتراضي: `Default locale`

7. **أكمل التثبيت** واضغط Next حتى النهاية

### 3. التحقق من التثبيت

بعد التثبيت، في PowerShell:
```powershell
psql --version
```

يجب أن تظهر النسخة المثبتة.

## 🎯 الخطوات بعد التثبيت

### 1. افتح pgAdmin 4
- ستجده في قائمة Start
- أدخل كلمة المرور التي اخترتها

### 2. أنشئ قاعدة البيانات

في pgAdmin:
1. انقر بزر الماوس الأيمن على **Databases**
2. اختر **Create > Database**
3. اسم القاعدة: `maintenance_db`
4. احفظ

**أو** استخدم SQL:
```sql
CREATE DATABASE maintenance_db;
```

### 3. حدّث ملف `.env`

في مجلد `backend/.env`:
```env
DATABASE_URL="postgresql://postgres:كلمة_المرور_التي_اخترتها@localhost:5432/maintenance_db?schema=public"
```

⚠️ **استبدل `كلمة_المرور_التي_اخترتها` بكلمة المرور الفعلية!**

### 4. نفذ Migrations

```powershell
cd c:\Users\ahmad\Desktop\osama\maintenance-system\backend
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

## ❓ مشاكل شائعة

### "psql: command not found"
- أعد تشغيل PowerShell بعد التثبيت
- أو أضف PostgreSQL للـ PATH يدوياً

### "Connection refused"
- تأكد من تشغيل خدمة PostgreSQL:
  ```powershell
  Get-Service -Name postgresql*
  ```
- إذا كانت متوقفة:
  ```powershell
  Start-Service postgresql-x64-16
  ```

### "Password authentication failed"
- تأكد من كلمة المرور في `.env`
- جرّب إعادة تعيين كلمة المرور من pgAdmin

---

## ✅ جاهز!

بعد اكتمال التثبيت، ارجع إلى `STARTUP_GUIDE.md` لإكمال الخطوات.
