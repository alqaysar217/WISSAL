
export const translations = {
  ar: {
    // Main
    dashboard: "لوحة التحكم",
    dashboard_overview: "نظرة عامة على العمليات",
    welcome_msg: "مرحباً أحمد، الوردية الصباحية مستمرة منذ ٤ ساعات.",
    shift_report: "تقرير الوردية",
    smart_distribution: "توزيع المهام الذكي",
    unassigned_complaints: "شكاوى غير مستلمة",
    processing_now: "قيد المعالجة الآن",
    sla_exceeded: "متجاوزة لـ SLA",
    first_contact_resolution: "الحل من أول تواصل",
    dept_load: "توزيع الشكاوى حسب الأقسام",
    active_now: "النشطة حالياً",
    urgent_security_alerts: "بلاغات أمنية عاجلة",
    online_staff: "المناوبون حالياً",
    handle_critical: "معالجة الحالات الحرجة",
    
    // Complaints
    complaints_box: "صندوق الشكاوى",
    all_complaints: "كافة البلاغات",
    new_complaint: "تسجيل بلاغ جديد",
    search_placeholder: "بحث سريع برقم المرجع أو اسم العميل...",
    export: "تصدير البيانات",
    filters: "التصفية المتقدمة",
    status: "الحالة",
    priority: "الأولوية",
    customer: "العميل",
    reference: "المرجع",
    assignee: "المسؤول",
    
    // Management
    management: "الإدارة والورديات",
    shifts: "إدارة الورديات",
    handover: "تسليم المناوبة",
    users: "إدارة الموظفين",
    add_user: "إضافة موظف جديد",
    departments: "الأقسام",
    roles: "الأدوار",
    permissions: "الصلاحيات",
    permission_matrix: "مصفوفة الصلاحيات",
    view: "رؤية",
    create: "إضافة",
    update: "تعديل",
    delete: "حذف",
    
    // Settings & System
    system: "النظام والذكاء الاصطناعي",
    settings: "إعدادات النظام",
    general_settings: "الإعدادات العامة",
    ai_assistant: "مساعد الذكاء الاصطناعي",
    knowledge_base: "قاعدة المعرفة",
    audit_log: "سجل التدقيق",
    ai_status: "حالة الذكاء الاصطناعي",
    enable_ai: "تفعيل المجيب الآلي",
    disable_ai: "إيقاف المجيب الآلي",
    
    // Actions
    save: "حفظ التغييرات",
    cancel: "إلغاء",
    edit: "تعديل",
    add: "إضافة",
    logout: "تسجيل الخروج",
    
    // Roles & Depts
    admin: "مدير عام",
    manager: "مدير قسم",
    employee: "موظف",
    it: "تقنية المعلومات",
    customer_service: "خدمة العملاء",
    finance: "المالية",
    accounts: "الحسابات",
    app: "التطبيق",
    transfers: "الحوالات",
    cards: "البطاقات",
    financing: "التمويل",
    security: "الأمن",
    main: "الرئيسية"
  },
  en: {
    // Main
    dashboard: "Dashboard",
    dashboard_overview: "Operations Overview",
    welcome_msg: "Welcome back, Ahmed. Morning shift is 4h in.",
    shift_report: "Shift Report",
    smart_distribution: "Smart Tasking",
    unassigned_complaints: "Unassigned",
    processing_now: "Processing",
    sla_exceeded: "SLA Exceeded",
    first_contact_resolution: "FCR Rate",
    dept_load: "Load by Department",
    active_now: "Active Now",
    urgent_security_alerts: "Urgent Security Alerts",
    online_staff: "Staff on Duty",
    handle_critical: "Handle Critical Cases",

    // Complaints
    complaints_box: "Complaints Box",
    all_complaints: "All Complaints",
    new_complaint: "New Complaint",
    search_placeholder: "Quick search by ref or customer...",
    export: "Export Data",
    filters: "Advanced Filters",
    status: "Status",
    priority: "Priority",
    customer: "Customer",
    reference: "Reference",
    assignee: "Assignee",

    // Management
    management: "MANAGEMENT",
    shifts: "Shift Management",
    handover: "Handover",
    users: "Staff Management",
    add_user: "Add New Employee",
    departments: "Departments",
    roles: "Roles",
    permissions: "Permissions",
    permission_matrix: "Permission Matrix",
    view: "View",
    create: "Add",
    update: "Edit",
    delete: "Delete",

    // Settings & System
    system: "SYSTEM & AI",
    settings: "System Settings",
    general_settings: "General Settings",
    ai_assistant: "AI Assistant",
    knowledge_base: "Knowledge Base",
    audit_log: "Audit Log",
    ai_status: "AI Status",
    enable_ai: "Enable AI Bot",
    disable_ai: "Disable AI Bot",

    // Actions
    save: "Save Changes",
    cancel: "Cancel",
    edit: "Edit",
    add: "Add",
    logout: "Logout",

    // Roles & Depts
    admin: "General Manager",
    manager: "Dept Manager",
    employee: "Employee",
    it: "IT Dept",
    customer_service: "Customer Service",
    finance: "Finance",
    accounts: "Accounts",
    app: "App",
    transfers: "Transfers",
    cards: "Cards",
    financing: "Financing",
    security: "Security",
    main: "MAIN"
  }
};

export type Language = 'ar' | 'en';
