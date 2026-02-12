import { PrismaClient, UserRole } from '@prisma/client';
import { hashPassword } from '../src/utils/password';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 بدء إنشاء البيانات الافتراضية...');

    // حذف البيانات الموجودة
    console.log('🗑️  تنظيف البيانات القديمة...');
    await prisma.refreshToken.deleteMany();
    await prisma.rating.deleteMany();
    await prisma.sparePartUsage.deleteMany();
    await prisma.checklist.deleteMany();
    await prisma.maintenanceReport.deleteMany();
    await prisma.comment.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.maintenanceRequest.deleteMany();
    await prisma.maintenanceSchedule.deleteMany();
    await prisma.sparePart.deleteMany();
    await prisma.auditLog.deleteMany();
    await prisma.user.deleteMany();

    // 1. إنشاء حساب المسؤول
    console.log('👑 إنشاء حساب المسؤول...');
    const adminPassword = await hashPassword('admin123');
    const admin = await prisma.user.create({
        data: {
            username: 'admin',
            email: 'admin@maintenance.com',
            password: adminPassword,
            fullName: 'مسؤول النظام',
            role: UserRole.ADMIN,
            department: 'الإدارة',
            phone: '0501234567',
            isActive: true,
        },
    });
    console.log(`✅ تم إنشاء المسؤول: ${admin.username}`);

    // 2. إنشاء حساب الموظفين الموحد
    console.log('👥 إنشاء حساب الموظفين الموحد...');
    const employeePassword = await hashPassword('employee123');
    const employee = await prisma.user.create({
        data: {
            username: 'employee',
            email: 'employee@maintenance.com',
            password: employeePassword,
            fullName: 'حساب الموظفين',
            role: UserRole.EMPLOYEE,
            department: 'جميع الأقسام',
            phone: '0509876543',
            isActive: true,
        },
    });
    console.log(`✅ تم إنشاء حساب الموظفين: ${employee.username}`);

    // 3. إنشاء حسابات الفنيين
    console.log('🔧 إنشاء حسابات الفنيين...');
    const technicianPassword = await hashPassword('tech123');
    
    const technicians = await Promise.all([
        prisma.user.create({
            data: {
                username: 'technician1',
                email: 'tech1@maintenance.com',
                password: technicianPassword,
                fullName: 'أحمد محمد - فني كهرباء',
                role: UserRole.TECHNICIAN,
                department: 'الصيانة الكهربائية',
                phone: '0551234567',
                isActive: true,
            },
        }),
        prisma.user.create({
            data: {
                username: 'technician2',
                email: 'tech2@maintenance.com',
                password: technicianPassword,
                fullName: 'محمد علي - فني سباكة',
                role: UserRole.TECHNICIAN,
                department: 'الصيانة العامة',
                phone: '0552234567',
                isActive: true,
            },
        }),
        prisma.user.create({
            data: {
                username: 'technician3',
                email: 'tech3@maintenance.com',
                password: technicianPassword,
                fullName: 'خالد حسن - فني تكييف',
                role: UserRole.TECHNICIAN,
                department: 'التكييف والتبريد',
                phone: '0553234567',
                isActive: true,
            },
        }),
    ]);
    
    technicians.forEach(tech => {
        console.log(`✅ تم إنشاء الفني: ${tech.username} - ${tech.fullName}`);
    });

    // 4. إنشاء بعض قطع الغيار
    console.log('🔩 إنشاء قطع الغيار...');
    const spareParts = await Promise.all([
        prisma.sparePart.create({
            data: {
                name: 'مصباح LED 60 واط',
                description: 'مصباح LED موفر للطاقة',
                unit: 'قطعة',
                stock: 50,
                minStock: 10,
                cost: 15.00,
            },
        }),
        prisma.sparePart.create({
            data: {
                name: 'فلتر تكييف',
                description: 'فلتر هواء للمكيفات',
                unit: 'قطعة',
                stock: 30,
                minStock: 5,
                cost: 25.00,
            },
        }),
        prisma.sparePart.create({
            data: {
                name: 'محبس مياه',
                description: 'محبس مياه نحاسي',
                unit: 'قطعة',
                stock: 20,
                minStock: 5,
                cost: 35.00,
            },
        }),
        prisma.sparePart.create({
            data: {
                name: 'مفتاح كهرباء',
                description: 'مفتاح كهرباء بسيط',
                unit: 'قطعة',
                stock: 100,
                minStock: 20,
                cost: 8.00,
            },
        }),
        prisma.sparePart.create({
            data: {
                name: 'أنبوب PVC',
                description: 'أنبوب بلاستيك للسباكة',
                unit: 'متر',
                stock: 200,
                minStock: 50,
                cost: 5.00,
            },
        }),
    ]);
    console.log(`✅ تم إنشاء ${spareParts.length} قطعة غيار`);

    // 5. إنشاء بعض الطلبات التجريبية
    console.log('📋 إنشاء طلبات تجريبية...');
    
    const requests = await Promise.all([
        prisma.maintenanceRequest.create({
            data: {
                requestNumber: 'REQ-2024-001',
                title: 'عطل في الإضاءة',
                description: 'المصابيح لا تعمل في المكتب رقم 101',
                category: 'ELECTRICAL',
                priority: 'HIGH',
                status: 'NEW',
                location: 'المبنى الإداري',
                floor: 'الطابق الأول',
                roomNumber: '101',
                department: 'الموارد البشرية',
                impact: 'MAJOR',
                contactPhone: '0501111111',
                requesterId: employee.id,
            },
        }),
        prisma.maintenanceRequest.create({
            data: {
                requestNumber: 'REQ-2024-002',
                title: 'تسريب مياه',
                description: 'يوجد تسريب في حمام الطابق الثاني',
                category: 'PLUMBING',
                priority: 'URGENT',
                status: 'APPROVED',
                location: 'المبنى الإداري',
                floor: 'الطابق الثاني',
                roomNumber: 'حمام رجال',
                department: 'عام',
                impact: 'CRITICAL',
                contactPhone: '0502222222',
                requesterId: employee.id,
                assignedTechnicianId: technicians[1].id,
            },
        }),
        prisma.maintenanceRequest.create({
            data: {
                requestNumber: 'REQ-2024-003',
                title: 'عطل في المكيف',
                description: 'المكيف لا يبرد بشكل جيد',
                category: 'HVAC',
                priority: 'MEDIUM',
                status: 'IN_PROGRESS',
                location: 'قاعة الاجتماعات',
                floor: 'الطابق الثالث',
                roomNumber: 'A-301',
                department: 'التنفيذية',
                impact: 'MINOR',
                contactPhone: '0503333333',
                requesterId: employee.id,
                assignedTechnicianId: technicians[2].id,
                startedAt: new Date(),
            },
        }),
    ]);
    console.log(`✅ تم إنشاء ${requests.length} طلب تجريبي`);

    // 6. إنشاء بعض التعليقات
    console.log('💬 إنشاء تعليقات تجريبية...');
    await prisma.comment.create({
        data: {
            requestId: requests[2].id,
            userId: technicians[2].id,
            comment: 'تم فحص المكيف، يحتاج إلى تغيير الفلتر',
        },
    });

    // 7. إنشاء جدول صيانة دورية
    console.log('📅 إنشاء جداول صيانة دورية...');
    const today = new Date();
    const nextMonth = new Date(today);
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    await prisma.maintenanceSchedule.create({
        data: {
            title: 'فحص دوري للمكيفات',
            description: 'فحص وتنظيف جميع مكيفات المبنى',
            frequency: 'MONTHLY',
            startDate: today,
            nextRun: nextMonth,
            isActive: true,
            priority: 'MEDIUM',
            category: 'HVAC',
            location: 'جميع المباني',
            department: 'الصيانة',
            createdById: admin.id,
        },
    });
    console.log('✅ تم إنشاء جدول الصيانة الدورية');

    console.log('\n✨ تم إنشاء جميع البيانات الافتراضية بنجاح!\n');
    console.log('📝 معلومات تسجيل الدخول:\n');
    console.log('┌─────────────────────────────────────────┐');
    console.log('│ حساب المسؤول:                          │');
    console.log('│   اسم المستخدم: admin                  │');
    console.log('│   كلمة المرور: admin123                │');
    console.log('├─────────────────────────────────────────┤');
    console.log('│ حساب الموظفين الموحد:                  │');
    console.log('│   اسم المستخدم: employee               │');
    console.log('│   كلمة المرور: employee123             │');
    console.log('├─────────────────────────────────────────┤');
    console.log('│ حسابات الفنيين:                        │');
    console.log('│   اسم المستخدم: technician1            │');
    console.log('│   اسم المستخدم: technician2            │');
    console.log('│   اسم المستخدم: technician3            │');
    console.log('│   كلمة المرور: tech123 (للجميع)       │');
    console.log('└─────────────────────────────────────────┘\n');
}

main()
    .catch((e) => {
        console.error('❌ خطأ في إنشاء البيانات:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
