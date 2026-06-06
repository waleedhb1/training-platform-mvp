const ICONS = {
  home: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  file: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>',
  users: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="7" r="3"/><path d="M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1"/><path d="M16 11a3 3 0 1 0 0-6"/><path d="M21 20v-1a4 4 0 0 0-3-3.87"/></svg>',
  star: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 15 8.5 22 9.3 17 14 18.5 21 12 17.8 5.5 21 7 14 2 9.3 9 8.5"/></svg>',
  chart: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 20h18"/><rect x="6" y="10" width="3" height="8" rx="1"/><rect x="11" y="6" width="3" height="12" rx="1"/><rect x="16" y="13" width="3" height="5" rx="1"/></svg>',
  settings: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  building: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 17V7h2v10M13 17V11h2v6"/></svg>',
};

const PAGES = {
  dashboard: { title: "لوحة المتابعة", sub: "مؤشرات التدريب التعاوني للفصل الحالي", crumbs: ["الرئيسية", "لوحة المتابعة"] },
  applications: { title: "طلبات التدريب", sub: "إدارة ومتابعة طلبات التسجيل في التدريب التعاوني", crumbs: ["التدريب التعاوني", "الطلبات"] },
  students: { title: "سجل المتدربين", sub: "متابعة الأداء والحضور والتقارير الأسبوعية", crumbs: ["التدريب التعاوني", "المتدربون"] },
  supervisors: { title: "المشرفون الأكاديميون", sub: "بيانات المشرفين وعدد الطلاب تحت الإشراف", crumbs: ["التدريب التعاوني", "المشرفون"] },
  companies: { title: "الجهات التدريبية", sub: "الشركاء المعتمدون والطاقة الاستيعابية", crumbs: ["التدريب التعاوني", "الجهات"] },
  evaluations: { title: "تقييم الأداء", sub: "التقييمات الفنية والسلوكية والتقارير النهائية", crumbs: ["التدريب التعاوني", "التقييم"] },
  reports: { title: "التقارير الإدارية", sub: "تقارير قابلة للتصدير حسب الكلية والفترة", crumbs: ["التقارير"] },
  settings: { title: "إعدادات النظام", sub: "ضوابط الفصل التدريبي والإشعارات", crumbs: ["الإعدادات"] },
};

let route = "dashboard";
let appFilter = "all";

const $ = (s) => document.querySelector(s);
const view = $("#view");

function tag(status) {
  const m = {
    active: ["tag-success", "قيد التدريب"],
    pending: ["tag-warn", "بانتظار الموافقة"],
    review: ["tag-info", "قيد المراجعة"],
    done: ["tag-neutral", "مكتمل"],
  };
  const [c, l] = m[status] || ["tag-neutral", status];
  return `<span class="tag ${c}">${l}</span>`;
}

function pipe(stage) {
  return `<div class="pipeline">${TrainingAPI.STAGES.map((s, i) => {
    const n = i + 1;
    const cls = n < stage ? "done" : n === stage ? "active" : "";
    return `<div class="pipe-step ${cls}"><span class="pipe-num">${n}</span>${s}</div>`;
  }).join("")}</div>`;
}

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.hidden = false;
  setTimeout(() => { el.hidden = true; }, 3000);
}

function modal(title, body, actions = "") {
  const root = $("#modal-root");
  root.innerHTML = `<div class="modal-overlay" id="modal-close">
    <div class="modal" role="dialog"><div class="modal-header"><h3>${title}</h3></div>
    <div class="modal-body">${body}</div>
    <div class="modal-footer">${actions || '<button class="btn btn-secondary btn-sm" id="modal-ok">إغلاق</button>'}</div>
    </div></div>`;
  const close = () => { root.innerHTML = ""; };
  root.querySelector("#modal-close").addEventListener("click", (e) => { if (e.target.id === "modal-close") close(); });
  const ok = root.querySelector("#modal-ok");
  if (ok) ok.onclick = close;
  return { close, root };
}

function renderNav() {
  const sections = [
    { label: "عام", items: [["dashboard", "لوحة المتابعة", ICONS.home]] },
    { label: "التدريب التعاوني", items: [
      ["applications", "الطلبات", ICONS.file],
      ["students", "المتدربون", ICONS.users],
      ["supervisors", "المشرفون", ICONS.users],
      ["companies", "الجهات التدريبية", ICONS.building],
      ["evaluations", "التقييم", ICONS.star],
    ]},
    { label: "إدارة", items: [
      ["reports", "التقارير", ICONS.chart],
      ["settings", "الإعدادات", ICONS.settings],
    ]},
  ];
  $("#nav").innerHTML = sections.map((sec) =>
    `<div class="nav-section">${sec.label}</div>` +
    sec.items.map(([id, label, icon]) =>
      `<button class="nav-item${route === id ? " active" : ""}" data-r="${id}">${icon}${label}</button>`
    ).join("")
  ).join("");
  $("#nav").querySelectorAll("[data-r]").forEach((b) => { b.onclick = () => { route = b.dataset.r; render(); }; });
}

function setHeader() {
  const p = PAGES[route];
  $("#page-title").textContent = p.title;
  $("#page-sub").textContent = p.sub;
  $("#breadcrumb").innerHTML = p.crumbs.map((c, i) =>
    i < p.crumbs.length - 1 ? `<a href="#">${c}</a> / ` : c
  ).join("");
}

async function pageDashboard() {
  const d = await TrainingAPI.getDashboard();
  view.innerHTML = `
    <div class="grid-stats">
      <div class="card stat-card"><div class="stat-icon">${ICONS.file}</div><div class="stat-label">إجمالي الطلبات</div><div class="stat-value num">${fmt(d.stats.total)}</div><div class="stat-meta up">+<span class="num">12</span> طلب عن الفصل السابق</div></div>
      <div class="card stat-card"><div class="stat-icon">${ICONS.users}</div><div class="stat-label">متدربون نشطون</div><div class="stat-value num">${fmt(d.stats.active)}</div><div class="stat-meta">من أصل <span class="num">${fmt(d.stats.total)}</span> طلب</div></div>
      <div class="card stat-card"><div class="stat-icon">${ICONS.star}</div><div class="stat-label">نسبة الإكمال</div><div class="stat-value num">${fmtPct(d.stats.completionRate)}</div><div class="stat-meta up">+<span class="num">5%</span> تحسّن</div></div>
      <div class="card stat-card"><div class="stat-icon">${ICONS.building}</div><div class="stat-label">جهات شريكة</div><div class="stat-value num">${fmt(d.stats.partners)}</div><div class="stat-meta"><span class="num">${fmt(d.stats.pending)}</span> طلب بانتظار الموافقة</div></div>
    </div>
    <div class="grid-2">
      <div class="card">
        <div class="card-head"><h2>معدل تقديم الطلبات الشهري</h2><button class="btn btn-ghost btn-sm">عرض التفاصيل</button></div>
        <div class="card-body"><div class="bar-chart">${d.chart.map((c) =>
          `<div class="bar-col"><div class="bar-fill" style="height:${c.value}%"></div><span class="bar-label">${c.label}</span></div>`
        ).join("")}</div></div>
      </div>
      <div class="card">
        <div class="card-head"><h2>آخر الأنشطة</h2></div>
        <div class="card-body"><ul class="activity-list">${d.activities.map((a) =>
          `<li class="activity-item"><span class="activity-dot"></span><div style="flex:1">${a.text}<div class="activity-time">${a.time}</div></div></li>`
        ).join("")}</ul></div>
      </div>
    </div>
    <div class="card" style="margin-top:20px">
      <div class="card-head"><h2>أحدث الطلبات</h2><button class="btn btn-secondary btn-sm" data-go="applications">عرض الكل</button></div>
      <div class="table-wrap"><table>
        <thead><tr><th>رقم الطلب</th><th>الطالب</th><th>الجهة</th><th>المرحلة</th><th>الحالة</th></tr></thead>
        <tbody>${d.recentApplications.map((a) => `<tr>
          <td class="td-primary num">${a.id}</td>
          <td>${a.student}<span class="td-sub num">${a.studentId}</span></td>
          <td>${a.company}</td>
          <td>${TrainingAPI.STAGES[a.stage - 1]}</td>
          <td>${tag(a.status)}</td>
        </tr>`).join("")}</tbody>
      </table></div>
    </div>`;
  view.querySelector("[data-go]")?.addEventListener("click", () => { route = "applications"; render(); });
}

async function pageApplications() {
  const list = await TrainingAPI.getApplications(appFilter);
  view.innerHTML = `
    <div class="toolbar">
      <select id="app-filter" class="select"><option value="all">كل الطلبات</option><option value="pending">بانتظار الموافقة</option><option value="review">قيد المراجعة</option><option value="active">قيد التدريب</option><option value="done">مكتمل</option></select>
      <button class="btn btn-primary btn-sm">+ طلب جديد</button>
    </div>
    <div class="card">
      <div class="table-wrap"><table>
        <thead><tr><th>رقم الطلب</th><th>الطالب</th><th>التخصص</th><th>المعدل</th><th>الجهة</th><th>المشرف</th><th>المرحلة</th><th>الحالة</th><th>إجراء</th></tr></thead>
        <tbody>${list.map((a) => `<tr>
          <td class="td-primary">${a.id}<span class="td-sub">${a.submitted}</span></td>
          <td>${a.student}<span class="td-sub">${a.studentId}</span></td>
          <td>${a.major}</td><td>${a.gpa}</td><td>${a.company}</td><td>${a.supervisor}</td>
          <td>${TrainingAPI.STAGES[a.stage - 1]}</td><td>${tag(a.status)}</td>
          <td><div class="btn-group">
            ${a.status === "pending" ? `<button class="btn btn-primary btn-sm" data-approve="${a.id}">موافقة</button>` : ""}
            ${a.status !== "done" ? `<button class="btn btn-secondary btn-sm" data-advance="${a.id}">تقديم</button>` : ""}
            <button class="btn btn-ghost btn-sm" data-view="${a.id}">تفاصيل</button>
          </div></td>
        </tr>`).join("")}</tbody>
      </table></div>
    </div>`;
  const filter = view.querySelector("#app-filter");
  filter.value = appFilter;
  filter.onchange = () => { appFilter = filter.value; pageApplications(); };
  view.querySelectorAll("[data-approve]").forEach((b) => {
    b.onclick = async () => { await TrainingAPI.approveApplication(b.dataset.approve); toast("تمت الموافقة الأكاديمية على الطلب"); pageApplications(); };
  });
  view.querySelectorAll("[data-advance]").forEach((b) => {
    b.onclick = async () => { await TrainingAPI.advanceStage(b.dataset.advance); toast("تم تقديم الطلب للمرحلة التالية"); pageApplications(); };
  });
  view.querySelectorAll("[data-view]").forEach((b) => {
    b.onclick = () => {
      const a = list.find((x) => x.id === b.dataset.view);
      modal(`تفاصيل ${a.id}`, `<p><strong>${a.student}</strong> — ${a.major}</p><p style="margin-top:8px">الجهة: ${a.company}</p><p style="margin-top:8px">المدة: ${a.completedWeeks}/${a.weeks} أسبوع</p>${pipe(a.stage)}`);
    };
  });
}

async function pageStudents(q = "") {
  const list = await TrainingAPI.getStudents(q);
  view.innerHTML = `
    <div class="card">
      <div class="card-head"><h2>سجل المتدربين — ${list.length} متدرب</h2></div>
      <div class="table-wrap"><table>
        <thead><tr><th>الرقم الجامعي</th><th>الاسم</th><th>التخصص</th><th>الجهة</th><th>المشرف الأكاديمي</th><th>المشرف الميداني</th><th>التقدم</th><th>الحضور</th><th>آخر تقرير</th></tr></thead>
        <tbody>${list.length ? list.map((s) => `<tr>
          <td class="td-primary">${s.id}</td><td>${s.name}</td><td>${s.major}</td><td>${s.company}</td>
          <td>${s.supervisor}</td><td>${s.fieldSupervisor}</td>
          <td><span class="num">${fmtPct(s.progress)}</span><div class="progress-track"><div class="progress-fill" style="width:${s.progress}%"></div></div></td>
          <td class="num">${fmtPct(s.attendance)}</td><td class="num">${s.lastReport}</td>
        </tr>`).join("") : `<tr><td colspan="9" class="empty-state">لا توجد نتائج مطابقة</td></tr>`}</tbody>
      </table></div>
    </div>`;
}

async function pageSupervisors() {
  const list = await TrainingAPI.getSupervisors();
  view.innerHTML = `<div class="person-grid">${list.map((s) => `
    <div class="card person-card">
      <h3>${s.name}</h3><p class="dept">${s.title} — ${s.dept}</p>
      <div class="person-stat"><span>طلاب تحت الإشراف<strong class="num">${fmt(s.students)}</strong></span><span>التقييم<strong class="num">${s.rating}</strong></span></div>
      <p style="font-size:12px;color:var(--text-muted);margin-top:10px">${s.email}</p>
    </div>`).join("")}</div>`;
}

async function pageCompanies() {
  const d = await TrainingAPI.getDashboard();
  view.innerHTML = `<div class="card"><div class="card-head"><h2>الجهات التدريبية المعتمدة</h2></div>
    <div class="table-wrap"><table>
      <thead><tr><th>الجهة</th><th>القطاع</th><th>الطاقة</th><th>المشغول</th><th>المتاح</th><th>النسبة</th></tr></thead>
      <tbody>${d.companies.map((c) => {
        const pct = Math.round((c.filled / c.slots) * 100);
        return `<tr><td class="td-primary">${c.name}</td><td>${c.sector}</td><td class="num">${fmt(c.slots)}</td><td class="num">${fmt(c.filled)}</td><td class="num">${fmt(c.slots - c.filled)}</td>
        <td><span class="num">${fmtPct(pct)}</span><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div></td></tr>`;
      }).join("")}</tbody>
    </table></div></div>`;
}

async function pageEvaluations() {
  const list = await TrainingAPI.getEvaluations();
  view.innerHTML = `<div class="card"><div class="card-head"><h2>سجل التقييمات</h2></div>
    <div class="table-wrap"><table>
      <thead><tr><th>رقم التقييم</th><th>الطالب</th><th>المشرف الميداني</th><th>فني</th><th>تواصل</th><th>انضباط</th><th>تقرير</th><th>المعدل</th><th>التاريخ</th></tr></thead>
      <tbody>${list.map((e) => {
        const avg = Math.round((e.technical + e.communication + e.punctuality + e.report) / 4);
        return `<tr>
          <td class="td-primary">${e.id}</td><td>${e.student}<span class="td-sub">${e.studentId}</span></td>
          <td>${e.fieldSupervisor}</td>          <td class="num">${fmt(e.technical)}</td><td class="num">${fmt(e.communication)}</td>
          <td class="num">${fmt(e.punctuality)}</td><td class="num">${fmt(e.report)}</td>
          <td><strong class="num" style="color:var(--primary)">${fmtPct(avg)}</strong></td><td class="num">${e.date}</td>
        </tr>`;
      }).join("")}</tbody>
    </table></div></div>`;
}

async function pageReports() {
  const list = await TrainingAPI.getReports();
  view.innerHTML = `<div class="grid-3">${list.map((r) => `
    <div class="card report-tile card-pad" data-r="${r.id}">
      <div style="font-size:20px">📄</div>
      <h3>${r.title}</h3><p>${r.desc}</p>
      <div class="report-meta"><span class="num">${fmt(r.records)}</span> سجل — آخر تحديث <span class="num">${r.updated}</span></div>
    </div>`).join("")}</div>`;
  view.querySelectorAll(".report-tile").forEach((t) => {
    t.onclick = () => toast("جاري تجهيز التقرير للتصدير بصيغة PDF...");
  });
}

async function pageSettings() {
  const s = await TrainingAPI.getSettings();
  view.innerHTML = `<div class="grid-2">
    <div class="card card-pad">
      <h2 style="font-size:15px;margin-bottom:16px">ضوابط الفصل التدريبي</h2>
      <div class="kpi-row">
        <div class="kpi-item"><span>الفصل الحالي</span><strong>${s.term}</strong></div>
        <div class="kpi-item"><span>الحد الأدنى للمعدل</span><strong>${s.minGpa}</strong></div>
        <div class="kpi-item"><span>الحد الأدنى للأسابيع</span><strong>${s.minWeeks} أسابيع</strong></div>
        <div class="kpi-item"><span>آخر موعد للتقديم</span><strong>${s.deadline}</strong></div>
      </div>
    </div>
    <div class="card card-pad">
      <h2 style="font-size:15px;margin-bottom:16px">الإشعارات</h2>
      <p style="font-size:13px;color:var(--text-secondary);margin-bottom:12px">إشعارات البريد الإلكتروني: <strong>${s.emailNotifications ? "مفعّلة" : "معطّلة"}</strong></p>
      <p style="font-size:13px;color:var(--text-secondary)">إشعارات الرسائل النصية: <strong>${s.smsNotifications ? "مفعّلة" : "معطّلة"}</strong></p>
      <button class="btn btn-secondary btn-sm" style="margin-top:16px">تعديل الإعدادات</button>
    </div>
  </div>`;
}

async function render() {
  setHeader();
  renderNav();
  view.innerHTML = `<div class="loading-state"><span class="spinner"></span> جاري تحميل البيانات...</div>`;
  const pages = {
    dashboard: pageDashboard, applications: pageApplications,
    students: () => pageStudents($("#global-search").value),
    supervisors: pageSupervisors, companies: pageCompanies,
    evaluations: pageEvaluations, reports: pageReports, settings: pageSettings,
  };
  await pages[route]();
}

$("#global-search").addEventListener("input", () => { if (route === "students") pageStudents($("#global-search").value); });
$("#notif-btn").addEventListener("click", () => modal("الإشعارات", "<p>4 إشعارات جديدة: 2 طلبات بانتظار الموافقة، تقرير أسبوعي متأخر، اكتمال تقييم نهائي.</p>"));
$("#role-select").addEventListener("change", (e) => {
  const labels = { coordinator: "منسق التدريب", supervisor: "مشرف أكاديمي", field: "مشرف ميداني" };
  $("#profile-role").textContent = labels[e.target.value];
});

render();
