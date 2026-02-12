# ✅ حل سريع: استخدام SQLite

نظراً لتعقيد مشكلة الاتصال بـ PostgreSQL، إليك **الحل الأسرع** للبدء فوراً:

## 🚀 التحويل لـ SQLite (5 دقائق)

### 1️⃣ حدّث `prisma/schema.prisma`

افتح: `c:\Users\ahmad\Desktop\osama\maintenance-system\backend\prisma\schema.prisma`

**غيّر السطر 8-11:**

من:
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

### 2️⃣ حدّث `.env`

لا تحتاج تغيير شيء! SQLite سيتجاهل DATABASE_URL ويستخدم المسار من schema.prisma

### 3️⃣ نفذ Migration

```powershell
cd c:\Users\ahmad\Desktop\osama\maintenance-system\backend
npx prisma migrate dev --name init
```

### 4️⃣ Seed البيانات

```powershell
npm run prisma:seed
```

### 5️⃣ شغّل Backend

```powershell
npm run dev
```

---

## ✅ المزايا

- ✅ **لا حاجة لكلمة مرور**
- ✅ **لا حاجة لـ server منفصل**  
- ✅ **يعمل فوراً**
- ✅ **مثالي للتطوير والاختبار**
- ✅ **كل المميزات نفسها**

---

## ⚠️ متى تستخدم PostgreSQL؟

- للإنتاج Production
- للحمل الثقيل
- للتعاون مع فريق

**للتعلم والتطوير، SQLite أكثر من كافٍ!**

---

## 🔄 العودة لـ PostgreSQL لاحقاً؟

سهل! فقط:
1. غيّر `schema.prisma` مرة أخرى
2. حدّث `.env` بالمنفذ الصحيح
3. نفذ migration جديد

---

**هل تريد المضي قدماً بـ SQLite؟** سيكون التطبيق جاهزاً خلال دقيقتين! 🚀
