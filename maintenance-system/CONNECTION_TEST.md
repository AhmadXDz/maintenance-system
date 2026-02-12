# اختبار الاتصال بـ PostgreSQL

دعني أجرب بدائل مختلفة:

## الخيار 1: PostgreSQL 18 على منفذ 5433
DATABASE_URL="postgresql://postgres:Osama%401994%24%24@localhost:5433/maintenance_db?schema=public"

## الخيار 2: PostgreSQL 17 على منفذ 5432
DATABASE_URL="postgresql://postgres:Osama%401994%24%24@localhost:5432/maintenance_db?schema=public"

## الخيار 3: PostgreSQL 17 على منفذ 5434
DATABASE_URL="postgresql://postgres:Osama%401994%24%24@localhost:5434/maintenance_db?schema=public"

---

## التحقق من المنافذ

في pgAdmin:
1. انقر يمين على **PostgreSQL 18** أو **PostgreSQL 17**
2. اختر **Properties**
3. اذهب لـ **Connection**
4. شاهد **Port** number

---

## حل بديل: استخدم SQLite للتجربة السريعة

إذا استمرت المشكلة، يمكننا استخدام SQLite:

1. حدّث `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}
```

2. حدّث `.env`:
```env
DATABASE_URL="file:./dev.db"
```

3. نفذ:
```powershell
npx prisma migrate dev --name init
```

SQLite لا يحتاج كلمة مرور وسيعمل فوراً!
