const TrainingAPI = (() => {
  const STAGES = [
    "تقديم الطلب",
    "موافقة المشرف الأكاديمي",
    "مطابقة الجهة التدريبية",
    "التدريب الميداني",
    "التقييم النهائي",
    "إغلاق السجل",
  ];

  const applications = [
    { id: "COOP-2026-0892", studentId: "441208731", student: "أحمد بن عبدالله السعيد", major: "هندسة برمجيات", gpa: "4.62", company: "شركة الخليج للطاقة الرقمية", supervisor: "د. سعد بن محمد القحطاني", stage: 4, status: "active", submitted: "2026-02-14", weeks: 12, completedWeeks: 7 },
    { id: "COOP-2026-0893", studentId: "441209105", student: "نورة بنت فهد القحطاني", major: "علوم الحاسب", gpa: "4.85", company: "مجموعة الاتصالات المتقدمة", supervisor: "د. هيفاء بنت علي الشهري", stage: 3, status: "review", submitted: "2026-02-18", weeks: 10, completedWeeks: 0 },
    { id: "COOP-2026-0894", studentId: "441207456", student: "خالد بن سعود العتيبي", major: "هندسة شبكات", gpa: "3.91", company: "شركة الآفاق للتطوير التقني", supervisor: "د. محمد بن عمر العتيبي", stage: 2, status: "pending", submitted: "2026-03-01", weeks: 12, completedWeeks: 0 },
    { id: "COOP-2026-0895", studentId: "441206892", student: "ريم بنت عبدالرحمن الشمري", major: "نظم المعلومات", gpa: "4.71", company: "شركة الواحة للحلول التقنية", supervisor: "د. ليلى بنت حسن الزهراني", stage: 5, status: "review", submitted: "2026-01-22", weeks: 12, completedWeeks: 11 },
    { id: "COOP-2026-0896", studentId: "441205334", student: "عبدالله بن ناصر المطيري", major: "أمن سيبراني", gpa: "4.33", company: "مركز الأمن الرقمي الوطني", supervisor: "د. سعد بن محمد القحطاني", stage: 6, status: "done", submitted: "2025-11-05", weeks: 12, completedWeeks: 12 },
    { id: "COOP-2026-0897", studentId: "441210678", student: "سارة بنت خالد المطيري", major: "هندسة برمجيات", gpa: "4.55", company: "مجموعة الصناعات المتقدمة", supervisor: "د. هيفاء بنت علي الشهري", stage: 1, status: "pending", submitted: "2026-03-04", weeks: 12, completedWeeks: 0 },
  ];

  const students = [
    { id: "441208731", name: "أحمد بن عبدالله السعيد", major: "هندسة برمجيات", company: "شركة الخليج للطاقة الرقمية", supervisor: "د. سعد القحطاني", fieldSupervisor: "م. فهد الغامدي", progress: 58, attendance: 96, weeklyHours: 32, lastReport: "2026-02-28" },
    { id: "441209105", name: "نورة بنت فهد القحطاني", major: "علوم الحاسب", company: "مجموعة الاتصالات المتقدمة", supervisor: "د. هيفاء الشهري", fieldSupervisor: "م. نادية العمري", progress: 0, attendance: 0, weeklyHours: 0, lastReport: "—" },
    { id: "441207456", name: "خالد بن سعود العتيبي", major: "هندسة شبكات", company: "شركة الآفاق للتطوير التقني", supervisor: "د. محمد العتيبي", fieldSupervisor: "—", progress: 0, attendance: 0, weeklyHours: 0, lastReport: "—" },
    { id: "441206892", name: "ريم بنت عبدالرحمن الشمري", major: "نظم المعلومات", company: "شركة الواحة للحلول التقنية", supervisor: "د. ليلى الزهراني", fieldSupervisor: "م. سامي الحربي", progress: 92, attendance: 98, weeklyHours: 36, lastReport: "2026-02-27" },
    { id: "441205334", name: "عبدالله بن ناصر المطيري", major: "أمن سيبراني", company: "مركز الأمن الرقمي الوطني", supervisor: "د. سعد القحطاني", fieldSupervisor: "م. بدر السبيعي", progress: 100, attendance: 100, weeklyHours: 40, lastReport: "2026-01-15" },
  ];

  const supervisors = [
    { id: "SUP-01", name: "د. سعد بن محمد القحطاني", dept: "قسم علوم الحاسب", title: "أستاذ مشارك", students: 14, rating: 4.7, email: "s.alqahtani@rtu.edu.sa" },
    { id: "SUP-02", name: "د. هيفاء بنت علي الشهري", dept: "قسم هندسة البرمجيات", title: "أستاذ مساعد", students: 11, rating: 4.9, email: "h.alshahri@rtu.edu.sa" },
    { id: "SUP-03", name: "د. محمد بن عمر العتيبي", dept: "قسم الشبكات", title: "أستاذ مشارك", students: 9, rating: 4.5, email: "m.alotaibi@rtu.edu.sa" },
    { id: "SUP-04", name: "د. ليلى بنت حسن الزهراني", dept: "قسم نظم المعلومات", title: "أستاذ مساعد", students: 12, rating: 4.8, email: "l.alzahrani@rtu.edu.sa" },
  ];

  const evaluations = [
    { id: "EVAL-441", student: "أحمد بن عبدالله السعيد", studentId: "441208731", fieldSupervisor: "م. فهد الغامدي", technical: 88, communication: 92, punctuality: 95, report: 85, notes: "أداء متميز في تطوير واجهات الأنظمة الداخلية", date: "2026-02-25" },
    { id: "EVAL-442", student: "ريم بنت عبدالرحمن الشمري", studentId: "441206892", fieldSupervisor: "م. سامي الحربي", technical: 94, communication: 90, punctuality: 97, report: 93, notes: "أنجزت مشروع أتمتة سير العمل بنجاح", date: "2026-02-20" },
    { id: "EVAL-443", student: "عبدالله بن ناصر المطيري", studentId: "441205334", fieldSupervisor: "م. بدر السبيعي", technical: 91, communication: 88, punctuality: 100, report: 96, notes: "أتم التدريب بدرجة امتياز مع تقرير نهائي معتمد", date: "2026-01-10" },
  ];

  const activities = [
    { text: "تمت موافقة المشرف الأكاديمي على طلب نورة القحطاني", time: "منذ ساعتين" },
    { text: "تقرير أسبوعي جديد من أحمد السعيد — الخليج للطاقة الرقمية", time: "منذ 4 ساعات" },
    { text: "طلب جديد من سارة المطيري بانتظار المراجعة", time: "منذ 6 ساعات" },
    { text: "اكتمل تقييم عبدالله المطيري — درجة امتياز", time: "أمس" },
  ];

  const companies = [
    { name: "شركة الخليج للطاقة الرقمية", sector: "طاقة وتقنية", slots: 8, filled: 6 },
    { name: "مجموعة الاتصالات المتقدمة", sector: "اتصالات وتقنية", slots: 5, filled: 4 },
    { name: "شركة الآفاق للتطوير التقني", sector: "تطوير تقني", slots: 4, filled: 2 },
    { name: "شركة الواحة للحلول التقنية", sector: "حلول برمجية", slots: 6, filled: 5 },
    { name: "مجموعة الصناعات المتقدمة", sector: "صناعة ورقمنة", slots: 3, filled: 2 },
  ];

  const delay = (ms = 220) => new Promise((r) => setTimeout(r, ms));

  return {
    STAGES,
    async getDashboard() {
      await delay();
      return {
        stats: { total: applications.length, active: applications.filter((a) => a.status === "active" || a.status === "review").length, pending: applications.filter((a) => a.status === "pending").length, completionRate: 68, partners: companies.length },
        chart: [{ label: "سبتمبر", value: 28 }, { label: "أكتوبر", value: 42 }, { label: "نوفمبر", value: 55 }, { label: "ديسمبر", value: 48 }, { label: "يناير", value: 67 }, { label: "فبراير", value: 74 }],
        activities, recentApplications: applications.slice(0, 5), companies,
      };
    },
    async getApplications(filter = "all") {
      await delay();
      return filter === "all" ? [...applications] : applications.filter((a) => a.status === filter);
    },
    async getStudents(q = "") {
      await delay();
      const term = q.trim();
      if (!term) return [...students];
      return students.filter((s) => s.name.includes(term) || s.id.includes(term) || s.company.includes(term));
    },
    async getSupervisors() { await delay(); return [...supervisors]; },
    async getEvaluations() { await delay(); return [...evaluations]; },
    async approveApplication(id) {
      await delay(350);
      const app = applications.find((a) => a.id === id);
      if (app?.status === "pending") { app.status = "review"; app.stage = 2; }
      return app;
    },
    async advanceStage(id) {
      await delay(350);
      const app = applications.find((a) => a.id === id);
      if (app && app.stage < 6) {
        app.stage += 1;
        if (app.stage >= 4) app.status = "active";
        if (app.stage === 6) app.status = "done";
      }
      return app;
    },
    async getReports() {
      await delay();
      return [
        { id: "r1", title: "تقرير إنجاز الفصل التدريبي", desc: "نسب الإكمال والحضور والتقييم لكل كلية", records: 186, updated: "2026-03-01" },
        { id: "r2", title: "تقرير الجهات التدريبية الشريكة", desc: "الطاقة الاستيعابية والمتدربون حسب القطاع", records: 42, updated: "2026-02-28" },
        { id: "r3", title: "تقرير المشرفين الأكاديميين", desc: "عدد الطلاب والتقييمات والملاحظات", records: 28, updated: "2026-02-25" },
        { id: "r4", title: "تقرير الطلبات المعلقة", desc: "طلبات بانتظار الموافقة أو المطابقة", records: applications.filter((a) => a.status === "pending").length, updated: "2026-03-04" },
      ];
    },
    async getSettings() {
      await delay();
      return { term: "الفصل الثاني 2026", minGpa: "3.50", minWeeks: 10, maxStudents: 200, deadline: "2026-04-15", emailNotifications: true, smsNotifications: false };
    },
  };
})();
