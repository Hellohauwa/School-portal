import { useState, useMemo } from "react";

/* ============ EduFlow MVP — working prototype ============
   Roles: Admin · Teacher · Parent · Student
   Data lives in memory; wire to Supabase using the same shapes.
========================================================== */

const C = {
  green: "#1E4D3B",
  dark: "#122F26",
  gold: "#E2A63D",
  paper: "#F6F4EE",
  card: "#FFFFFF",
  ink: "#1B2420",
  mut: "#5F6F66",
  line: "#E3E0D4",
  red: "#B3402E",
  ok: "#2E7D4F",
  wash: "#EDF3EF",
};

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Public+Sans:wght@400;500;600;700&display=swap');
.ef-display { font-family: 'Fraunces', Georgia, serif; }
.ef-body { font-family: 'Public Sans', system-ui, sans-serif; }
@media print {
  .no-print { display: none !important; }
  .print-area { box-shadow: none !important; border: none !important; }
}
input:focus, select:focus, textarea:focus, button:focus-visible { outline: 2px solid ${C.gold}; outline-offset: 1px; }
`;

const SUBJECTS = ["Mathematics", "English Language", "Basic Science", "Social Studies", "Civic Education", "Computer Studies"];
const TERM = "Third Term";
const SESSION = "2025/2026";
const TODAY = "Fri, 18 Jul 2026";

const seedStudents = [
  { id: 1, name: "Amina Bello", cls: "JSS 1A", gender: "F", adm: "SIA/2025/014", parent: "Mrs. Bello", feeTotal: 185000, feePaid: 185000 },
  { id: 2, name: "Chidera Okafor", cls: "JSS 1A", gender: "M", adm: "SIA/2025/021", parent: "Mr. Okafor", feeTotal: 185000, feePaid: 120000 },
  { id: 3, name: "Fatima Yusuf", cls: "JSS 1A", gender: "F", adm: "SIA/2025/008", parent: "Alhaji Yusuf", feeTotal: 185000, feePaid: 185000 },
  { id: 4, name: "Tobi Adeyemi", cls: "JSS 1A", gender: "M", adm: "SIA/2025/033", parent: "Mrs. Adeyemi", feeTotal: 185000, feePaid: 60000 },
  { id: 5, name: "Ngozi Eze", cls: "JSS 1A", gender: "F", adm: "SIA/2025/017", parent: "Dr. Eze", feeTotal: 185000, feePaid: 185000 },
  { id: 6, name: "Ibrahim Musa", cls: "JSS 2A", gender: "M", adm: "SIA/2024/041", parent: "Mr. Musa", feeTotal: 205000, feePaid: 205000 },
  { id: 7, name: "Blessing Adamu", cls: "JSS 2A", gender: "F", adm: "SIA/2024/029", parent: "Mrs. Adamu", feeTotal: 205000, feePaid: 100000 },
  { id: 8, name: "Emeka Nwosu", cls: "JSS 2A", gender: "M", adm: "SIA/2024/052", parent: "Chief Nwosu", feeTotal: 205000, feePaid: 205000 },
];

const seedScores = {};
const seedBase = { 1: 82, 2: 64, 3: 75, 4: 51, 5: 88, 6: 71, 7: 58, 8: 79 };
seedStudents.forEach((s) => {
  seedScores[s.id] = {};
  SUBJECTS.forEach((sub, i) => {
    const wiggle = ((s.id * 7 + i * 13) % 21) - 10;
    const total = Math.min(98, Math.max(34, seedBase[s.id] + wiggle));
    const ca = Math.min(40, Math.round(total * 0.4));
    seedScores[s.id][sub] = { ca, exam: total - ca };
  });
});

const seedPayments = [
  { id: 1, student: "Amina Bello", amount: 185000, method: "Paystack", ref: "PSK-88214", date: "02 May 2026" },
  { id: 2, student: "Ibrahim Musa", amount: 205000, method: "Bank transfer", ref: "TRF-00317", date: "05 May 2026" },
  { id: 3, student: "Chidera Okafor", amount: 120000, method: "Paystack", ref: "PSK-90152", date: "12 May 2026" },
  { id: 4, student: "Tobi Adeyemi", amount: 60000, method: "Bank transfer", ref: "TRF-00329", date: "19 May 2026" },
];

const seedAnnouncements = [
  { id: 1, title: "Third term examinations begin 27 July", body: "All students should arrive by 7:30am. Exam cards will be issued only to students who have completed fee payment.", audience: "Everyone", date: "14 Jul 2026" },
  { id: 2, title: "PTA meeting — Saturday 25 July", body: "The termly PTA meeting holds in the school hall at 10am. Report cards for the term will be discussed.", audience: "Parents", date: "10 Jul 2026" },
];

const gradeOf = (t) => (t >= 70 ? "A" : t >= 60 ? "B" : t >= 50 ? "C" : t >= 45 ? "D" : t >= 40 ? "E" : "F");
const remarkOf = (g) => ({ A: "Excellent", B: "Very Good", C: "Good", D: "Fair", E: "Poor", F: "Fail" }[g]);
const naira = (n) => "₦" + n.toLocaleString("en-NG");
const ordinal = (n) => n + (n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th");

/* ---------- tiny UI atoms ---------- */
const Card = ({ children, style }) => (
  <div className="rounded-xl" style={{ background: C.card, border: `1px solid ${C.line}`, ...style }}>{children}</div>
);
const Btn = ({ children, onClick, kind = "primary", small, disabled }) => {
  const styles = {
    primary: { background: C.green, color: "#fff", border: `1px solid ${C.green}` },
    gold: { background: C.gold, color: C.dark, border: `1px solid ${C.gold}` },
    ghost: { background: "transparent", color: C.green, border: `1px solid ${C.line}` },
    danger: { background: "transparent", color: C.red, border: `1px solid ${C.line}` },
  }[kind];
  return (
    <button onClick={onClick} disabled={disabled} className={`rounded-lg font-semibold ${small ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"} ${disabled ? "opacity-40 cursor-not-allowed" : "hover:opacity-90"}`} style={styles}>
      {children}
    </button>
  );
};
const Tag = ({ children, tone = "green" }) => {
  const tones = {
    green: { background: C.wash, color: C.ok },
    red: { background: "#F7E9E6", color: C.red },
    gold: { background: "#F9EFDC", color: "#8A6210" },
    grey: { background: "#EFEEE8", color: C.mut },
  }[tone];
  return <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={tones}>{children}</span>;
};
const Field = ({ label, children }) => (
  <label className="block text-xs font-semibold mb-3" style={{ color: C.mut }}>
    <span className="uppercase tracking-wide">{label}</span>
    <div className="mt-1">{children}</div>
  </label>
);
const inputStyle = { border: `1px solid ${C.line}`, background: "#fff", color: C.ink };
const Input = (props) => <input {...props} className="w-full rounded-lg px-3 py-2 text-sm ef-body" style={inputStyle} />;
const Select = ({ children, ...props }) => <select {...props} className="w-full rounded-lg px-3 py-2 text-sm ef-body" style={inputStyle}>{children}</select>;

const PageTitle = ({ kicker, title, right }) => (
  <div className="flex items-end justify-between mb-6 flex-wrap gap-3">
    <div>
      <div className="text-xs font-bold uppercase tracking-widest" style={{ color: C.gold }}>{kicker}</div>
      <h1 className="ef-display text-3xl font-semibold" style={{ color: C.ink }}>{title}</h1>
    </div>
    {right}
  </div>
);

/* ---------- report card (the signature piece) ---------- */
function ReportCard({ student, scores, attendanceStats, classmates }) {
  const rows = SUBJECTS.map((sub) => {
    const sc = scores[student.id]?.[sub] || { ca: 0, exam: 0 };
    const total = sc.ca + sc.exam;
    return { sub, ...sc, total, grade: gradeOf(total) };
  });
  const avg = Math.round(rows.reduce((a, r) => a + r.total, 0) / rows.length);
  const totals = classmates.map((s) => {
    const t = SUBJECTS.reduce((a, sub) => a + ((scores[s.id]?.[sub]?.ca || 0) + (scores[s.id]?.[sub]?.exam || 0)), 0);
    return { id: s.id, t };
  }).sort((a, b) => b.t - a.t);
  const position = totals.findIndex((x) => x.id === student.id) + 1;

  return (
    <div className="print-area rounded-xl overflow-hidden" style={{ background: "#fff", border: `1px solid ${C.line}`, boxShadow: "0 8px 30px rgba(18,47,38,0.08)" }}>
      <div className="px-8 py-6 flex items-center gap-4" style={{ background: C.green, color: "#fff" }}>
        <div className="w-14 h-14 rounded-full flex items-center justify-center ef-display text-xl font-bold" style={{ background: C.gold, color: C.dark }}>S</div>
        <div className="flex-1">
          <div className="ef-display text-2xl font-semibold">Sunrise International Academy</div>
          <div className="text-xs opacity-80">Plot 42, Gwarinpa District, Abuja · Knowledge · Character · Service</div>
        </div>
        <div className="text-right text-xs">
          <div className="font-bold" style={{ color: C.gold }}>{TERM}</div>
          <div className="opacity-80">{SESSION} Session</div>
        </div>
      </div>

      <div className="px-8 py-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm" style={{ borderBottom: `1px solid ${C.line}` }}>
        <div><div className="text-xs uppercase font-bold" style={{ color: C.mut }}>Student</div><div className="font-semibold">{student.name}</div></div>
        <div><div className="text-xs uppercase font-bold" style={{ color: C.mut }}>Class</div><div className="font-semibold">{student.cls}</div></div>
        <div><div className="text-xs uppercase font-bold" style={{ color: C.mut }}>Admission No.</div><div className="font-semibold">{student.adm}</div></div>
        <div><div className="text-xs uppercase font-bold" style={{ color: C.mut }}>Position</div><div className="font-semibold">{ordinal(position)} of {classmates.length}</div></div>
      </div>

      <div className="px-8 py-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase" style={{ color: C.mut }}>
              <th className="text-left py-2 font-bold">Subject</th>
              <th className="text-right font-bold">CA (40)</th>
              <th className="text-right font-bold">Exam (60)</th>
              <th className="text-right font-bold">Total</th>
              <th className="text-center font-bold">Grade</th>
              <th className="text-right font-bold">Remark</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.sub} style={{ borderTop: `1px solid ${C.line}` }}>
                <td className="py-2.5 font-medium">{r.sub}</td>
                <td className="text-right">{r.ca}</td>
                <td className="text-right">{r.exam}</td>
                <td className="text-right font-semibold">{r.total}</td>
                <td className="text-center">
                  <span className="inline-block w-7 h-7 leading-7 rounded-full font-bold text-xs" style={{ background: r.grade <= "B" ? C.wash : r.grade === "F" ? "#F7E9E6" : "#F9EFDC", color: r.grade <= "B" ? C.ok : r.grade === "F" ? C.red : "#8A6210" }}>{r.grade}</span>
                </td>
                <td className="text-right" style={{ color: C.mut }}>{remarkOf(r.grade)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="grid md:grid-cols-3 gap-4 mt-6 text-sm">
          <div className="rounded-lg p-4" style={{ background: C.paper }}>
            <div className="text-xs uppercase font-bold mb-1" style={{ color: C.mut }}>Term average</div>
            <div className="ef-display text-3xl font-semibold" style={{ color: C.green }}>{avg}%</div>
            <div className="text-xs mt-1" style={{ color: C.mut }}>Grade {gradeOf(avg)} · {remarkOf(gradeOf(avg))}</div>
          </div>
          <div className="rounded-lg p-4" style={{ background: C.paper }}>
            <div className="text-xs uppercase font-bold mb-1" style={{ color: C.mut }}>Attendance</div>
            <div className="ef-display text-3xl font-semibold" style={{ color: C.green }}>{attendanceStats.present}<span className="text-base" style={{ color: C.mut }}> / {attendanceStats.total} days</span></div>
            <div className="text-xs mt-1" style={{ color: C.mut }}>{attendanceStats.absent} absent · {attendanceStats.late} late</div>
          </div>
          <div className="rounded-lg p-4" style={{ background: C.paper }}>
            <div className="text-xs uppercase font-bold mb-1" style={{ color: C.mut }}>Grading key</div>
            <div className="text-xs leading-5" style={{ color: C.mut }}>A 70–100 · B 60–69 · C 50–59<br />D 45–49 · E 40–44 · F 0–39</div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mt-4 text-sm">
          <div className="rounded-lg p-4" style={{ border: `1px dashed ${C.line}` }}>
            <div className="text-xs uppercase font-bold mb-1" style={{ color: C.mut }}>Class teacher's remark</div>
            {avg >= 70 ? "An excellent result. A focused and diligent student — keep it up." : avg >= 55 ? "A good result with room to grow. More attention to weaker subjects will raise the average." : "Result is below expectation. A reading plan for next term is advised, and we welcome a meeting with the parents."}
          </div>
          <div className="rounded-lg p-4" style={{ border: `1px dashed ${C.line}` }}>
            <div className="text-xs uppercase font-bold mb-1" style={{ color: C.mut }}>Principal's remark</div>
            {avg >= 70 ? "Outstanding performance. The school is proud of this result." : avg >= 55 ? "A commendable effort this term. Consistency next session will yield distinction." : "We will work closely with this student next term to lift performance."}
            <div className="mt-3 pt-2 text-xs flex justify-between" style={{ borderTop: `1px solid ${C.line}`, color: C.mut }}>
              <span>Signed: Principal</span><span>Next term begins: 14 Sep 2026</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- main app ---------- */
export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("dashboard");
  const [students, setStudents] = useState(seedStudents);
  const [scores, setScores] = useState(seedScores);
  const [payments, setPayments] = useState(seedPayments);
  const [announcements, setAnnouncements] = useState(seedAnnouncements);
  const [attendanceToday, setAttendanceToday] = useState({});
  const [attendanceSaved, setAttendanceSaved] = useState(false);
  const [approved, setApproved] = useState({ "JSS 1A": false, "JSS 2A": true });
  const [toast, setToast] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const ping = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2600); };
  const classes = ["JSS 1A", "JSS 2A"];
  const classOf = (cls) => students.filter((s) => s.cls === cls);
  const attendanceStatsFor = () => ({ present: 54, total: 58, absent: 2, late: 2 });

  const totalRevenue = students.reduce((a, s) => a + s.feePaid, 0);
  const totalOutstanding = students.reduce((a, s) => a + (s.feeTotal - s.feePaid), 0);

  const login = (role) => {
    const names = { admin: "Mrs. Halima Danjuma", teacher: "Mr. Peter Obi-Ann", parent: "Mr. Okafor", student: "Chidera Okafor" };
    setUser({ role, name: names[role] });
    setView("dashboard");
    setSelectedStudent(null);
  };

  /* ---------- login screen ---------- */
  if (!user) {
    const roles = [
      { key: "admin", label: "School Admin", desc: "Students, fees, results approval, announcements" },
      { key: "teacher", label: "Teacher", desc: "Mark attendance and enter scores" },
      { key: "parent", label: "Parent", desc: "Report card, fees and school news" },
      { key: "student", label: "Student", desc: "Your results and attendance" },
    ];
    return (
      <div className="min-h-screen ef-body flex items-center justify-center p-6" style={{ background: C.dark }}>
        <style>{FONTS}</style>
        <div className="w-full max-w-3xl">
          <div className="flex items-center gap-3 mb-8 justify-center">
            <div className="w-12 h-12 rounded-full flex items-center justify-center ef-display text-lg font-bold" style={{ background: C.gold, color: C.dark }}>S</div>
            <div>
              <div className="ef-display text-3xl font-semibold text-white">EduFlow</div>
              <div className="text-xs" style={{ color: "#9DB5AA" }}>Sunrise International Academy · {TERM}, {SESSION}</div>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {roles.map((r) => (
              <button key={r.key} onClick={() => login(r.key)} className="text-left rounded-xl p-5 hover:translate-y-[-2px] transition-transform" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}>
                <div className="ef-display text-xl font-semibold text-white mb-1">{r.label}</div>
                <div className="text-sm" style={{ color: "#9DB5AA" }}>{r.desc}</div>
                <div className="mt-3 text-xs font-bold uppercase tracking-widest" style={{ color: C.gold }}>Sign in →</div>
              </button>
            ))}
          </div>
          <div className="text-center text-xs mt-6" style={{ color: "#68806F" }}>Demo build — choose any role. In production this is Supabase email + password sign-in.</div>
        </div>
      </div>
    );
  }

  /* ---------- navigation per role ---------- */
  const NAV = {
    admin: [["dashboard", "Dashboard"], ["students", "Students"], ["fees", "Fees"], ["results", "Results"], ["announce", "Announcements"]],
    teacher: [["dashboard", "Dashboard"], ["attendance", "Attendance"], ["scores", "Enter scores"]],
    parent: [["dashboard", "My child"], ["report", "Report card"], ["fees", "Fees"], ["announce", "School news"]],
    student: [["dashboard", "Dashboard"], ["report", "My results"]],
  }[user.role];

  const parentChild = students.find((s) => s.id === 2);
  const studentSelf = students.find((s) => s.id === 2);

  /* ---------- shared pieces ---------- */
  const Stat = ({ label, value, sub, tone }) => (
    <Card style={{ padding: "18px 20px" }}>
      <div className="text-xs uppercase font-bold tracking-wide" style={{ color: C.mut }}>{label}</div>
      <div className="ef-display text-3xl font-semibold mt-1" style={{ color: tone || C.ink }}>{value}</div>
      {sub && <div className="text-xs mt-1" style={{ color: C.mut }}>{sub}</div>}
    </Card>
  );

  const FeeBar = ({ s }) => {
    const pct = Math.round((s.feePaid / s.feeTotal) * 100);
    return (
      <div className="w-full h-2 rounded-full" style={{ background: C.line }}>
        <div className="h-2 rounded-full" style={{ width: pct + "%", background: pct === 100 ? C.ok : C.gold }} />
      </div>
    );
  };

  /* ---------- views ---------- */
  const body = (() => {
    /* ===== ADMIN ===== */
    if (user.role === "admin" && view === "dashboard") {
      return (
        <>
          <PageTitle kicker="Overview" title="Good morning, Mrs. Danjuma" right={<Tag tone="gold">{TODAY}</Tag>} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Stat label="Students" value={students.length} sub="2 classes · JSS 1A, JSS 2A" />
            <Stat label="Fees collected" value={naira(totalRevenue)} sub={`${payments.length} payments this term`} tone={C.green} />
            <Stat label="Outstanding" value={naira(totalOutstanding)} sub="3 students owing" tone={C.red} />
            <Stat label="Attendance today" value="93%" sub="54 of 58 marked present" />
          </div>
          <div className="grid lg:grid-cols-2 gap-4">
            <Card style={{ padding: 20 }}>
              <div className="font-bold text-sm mb-3">Recent payments</div>
              {payments.slice(-4).reverse().map((p) => (
                <div key={p.id} className="flex justify-between items-center py-2 text-sm" style={{ borderTop: `1px solid ${C.line}` }}>
                  <div><div className="font-medium">{p.student}</div><div className="text-xs" style={{ color: C.mut }}>{p.method} · {p.ref} · {p.date}</div></div>
                  <div className="font-semibold" style={{ color: C.ok }}>{naira(p.amount)}</div>
                </div>
              ))}
            </Card>
            <Card style={{ padding: 20 }}>
              <div className="font-bold text-sm mb-3">Results status</div>
              {classes.map((cls) => (
                <div key={cls} className="flex justify-between items-center py-2 text-sm" style={{ borderTop: `1px solid ${C.line}` }}>
                  <div className="font-medium">{cls} · {TERM}</div>
                  {approved[cls] ? <Tag>Published to parents</Tag> : <Tag tone="gold">Awaiting approval</Tag>}
                </div>
              ))}
              <div className="mt-3"><Btn small kind="ghost" onClick={() => setView("results")}>Review results</Btn></div>
            </Card>
          </div>
        </>
      );
    }

    if (user.role === "admin" && view === "students") {
      if (selectedStudent) {
        const s = selectedStudent;
        return (
          <>
            <PageTitle kicker="Student profile" title={s.name} right={<Btn kind="ghost" small onClick={() => setSelectedStudent(null)}>← Back to list</Btn>} />
            <div className="grid lg:grid-cols-3 gap-4">
              <Card style={{ padding: 20 }}>
                <div className="w-16 h-16 rounded-full ef-display text-xl font-bold flex items-center justify-center mb-3" style={{ background: C.wash, color: C.green }}>{s.name.split(" ").map((w) => w[0]).join("")}</div>
                {[["Admission no.", s.adm], ["Class", s.cls], ["Gender", s.gender === "F" ? "Female" : "Male"], ["Parent / Guardian", s.parent], ["Status", "Active"]].map(([k, v]) => (
                  <div key={k} className="flex justify-between py-2 text-sm" style={{ borderTop: `1px solid ${C.line}` }}>
                    <span style={{ color: C.mut }}>{k}</span><span className="font-medium">{v}</span>
                  </div>
                ))}
              </Card>
              <Card style={{ padding: 20 }}>
                <div className="font-bold text-sm mb-2">Fees — {TERM}</div>
                <div className="ef-display text-2xl font-semibold mb-1">{naira(s.feePaid)} <span className="text-sm ef-body font-normal" style={{ color: C.mut }}>of {naira(s.feeTotal)}</span></div>
                <FeeBar s={s} />
                <div className="text-xs mt-2" style={{ color: s.feeTotal - s.feePaid > 0 ? C.red : C.ok }}>
                  {s.feeTotal - s.feePaid > 0 ? `${naira(s.feeTotal - s.feePaid)} outstanding` : "Fully paid — receipt issued"}
                </div>
              </Card>
              <Card style={{ padding: 20 }}>
                <div className="font-bold text-sm mb-2">Term performance</div>
                {SUBJECTS.slice(0, 4).map((sub) => {
                  const sc = scores[s.id][sub]; const t = sc.ca + sc.exam;
                  return (
                    <div key={sub} className="flex justify-between py-1.5 text-sm" style={{ borderTop: `1px solid ${C.line}` }}>
                      <span>{sub}</span><span className="font-semibold">{t} · {gradeOf(t)}</span>
                    </div>
                  );
                })}
                <div className="text-xs mt-2" style={{ color: C.mut }}>Full report on the Results page.</div>
              </Card>
            </div>
          </>
        );
      }
      return <AdminStudents students={students} setStudents={setStudents} setScores={setScores} onOpen={setSelectedStudent} ping={ping} />;
    }

    if (user.role === "admin" && view === "fees") {
      return <AdminFees students={students} setStudents={setStudents} payments={payments} setPayments={setPayments} totalRevenue={totalRevenue} totalOutstanding={totalOutstanding} ping={ping} />;
    }

    if (user.role === "admin" && view === "results") {
      return (
        <>
          <PageTitle kicker="Results" title="Review & approve" />
          {classes.map((cls) => (
            <Card key={cls} style={{ padding: 20, marginBottom: 16 }}>
              <div className="flex justify-between items-center mb-3 flex-wrap gap-2">
                <div className="font-bold">{cls} — {TERM}</div>
                {approved[cls] ? <Tag>Published to parents</Tag> : (
                  <Btn small kind="gold" onClick={() => { setApproved({ ...approved, [cls]: true }); ping(`${cls} results published — parents notified by email`); }}>Approve & publish</Btn>
                )}
              </div>
              <table className="w-full text-sm">
                <thead><tr className="text-xs uppercase text-left" style={{ color: C.mut }}><th className="py-1 font-bold">Student</th><th className="font-bold text-right">Average</th><th className="font-bold text-center">Grade</th><th className="font-bold text-right">Position</th></tr></thead>
                <tbody>
                  {classOf(cls).map((s) => {
                    const avg = Math.round(SUBJECTS.reduce((a, sub) => a + scores[s.id][sub].ca + scores[s.id][sub].exam, 0) / SUBJECTS.length);
                    const sorted = classOf(cls).map((x) => ({ id: x.id, t: SUBJECTS.reduce((a, sub) => a + scores[x.id][sub].ca + scores[x.id][sub].exam, 0) })).sort((a, b) => b.t - a.t);
                    const pos = sorted.findIndex((x) => x.id === s.id) + 1;
                    return (
                      <tr key={s.id} style={{ borderTop: `1px solid ${C.line}` }}>
                        <td className="py-2 font-medium">{s.name}</td>
                        <td className="text-right">{avg}%</td>
                        <td className="text-center"><Tag tone={avg >= 60 ? "green" : avg >= 50 ? "gold" : "red"}>{gradeOf(avg)}</Tag></td>
                        <td className="text-right">{ordinal(pos)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>
          ))}
        </>
      );
    }

    if ((user.role === "admin" || user.role === "parent") && view === "announce") {
      return <Announcements role={user.role} announcements={announcements} setAnnouncements={setAnnouncements} ping={ping} />;
    }

    /* ===== TEACHER ===== */
    if (user.role === "teacher" && view === "dashboard") {
      return (
        <>
          <PageTitle kicker="Overview" title="Welcome, Mr. Obi-Ann" right={<Tag tone="gold">{TODAY}</Tag>} />
          <div className="grid sm:grid-cols-3 gap-4 mb-6">
            <Stat label="My class" value="JSS 1A" sub={`${classOf("JSS 1A").length} students`} />
            <Stat label="Attendance today" value={attendanceSaved ? "Done ✓" : "Pending"} sub={attendanceSaved ? "Submitted for JSS 1A" : "Not yet marked"} tone={attendanceSaved ? C.ok : C.red} />
            <Stat label="Scores entered" value={`${SUBJECTS.length}/${SUBJECTS.length}`} sub="All subjects up to date" tone={C.green} />
          </div>
          <Card style={{ padding: 20 }}>
            <div className="font-bold text-sm mb-2">Today</div>
            <div className="text-sm" style={{ color: C.mut }}>8:00 Mathematics (JSS 1A) · 10:00 Mathematics (JSS 2A) · 12:00 Free period · 1:00 Exam invigilation prep</div>
            <div className="mt-3 flex gap-2">
              <Btn small onClick={() => setView("attendance")}>Mark attendance</Btn>
              <Btn small kind="ghost" onClick={() => setView("scores")}>Enter scores</Btn>
            </div>
          </Card>
        </>
      );
    }

    if (user.role === "teacher" && view === "attendance") {
      const cls = classOf("JSS 1A");
      const statuses = ["Present", "Late", "Absent", "Excused"];
      const toneFor = { Present: C.ok, Late: "#8A6210", Absent: C.red, Excused: C.mut };
      return (
        <>
          <PageTitle kicker="Attendance" title={`JSS 1A — ${TODAY}`} right={
            <Btn onClick={() => { setAttendanceSaved(true); const absent = cls.filter((s) => attendanceToday[s.id] === "Absent").length; ping(`Attendance saved${absent ? ` — ${absent} absence notification${absent > 1 ? "s" : ""} sent to parents` : ""}`); }} disabled={cls.some((s) => !attendanceToday[s.id])}>Save attendance</Btn>
          } />
          <Card>
            {cls.map((s, i) => (
              <div key={s.id} className="flex items-center justify-between px-5 py-3 flex-wrap gap-2" style={{ borderTop: i ? `1px solid ${C.line}` : "none" }}>
                <div className="font-medium text-sm">{s.name}<span className="text-xs ml-2" style={{ color: C.mut }}>{s.adm}</span></div>
                <div className="flex gap-1.5">
                  {statuses.map((st) => {
                    const on = attendanceToday[s.id] === st;
                    return (
                      <button key={st} onClick={() => setAttendanceToday({ ...attendanceToday, [s.id]: st })} className="px-3 py-1 rounded-full text-xs font-semibold" style={{ background: on ? toneFor[st] : "#fff", color: on ? "#fff" : toneFor[st], border: `1px solid ${on ? toneFor[st] : C.line}` }}>{st}</button>
                    );
                  })}
                </div>
              </div>
            ))}
          </Card>
          <div className="text-xs mt-2" style={{ color: C.mut }}>Marking a student absent automatically emails their parent when you save.</div>
        </>
      );
    }

    if (user.role === "teacher" && view === "scores") {
      return <TeacherScores students={classOf("JSS 1A")} scores={scores} setScores={setScores} ping={ping} approvedCls={approved["JSS 1A"]} />;
    }

    /* ===== PARENT ===== */
    if (user.role === "parent" && view === "dashboard") {
      const s = parentChild;
      const owing = s.feeTotal - s.feePaid;
      return (
        <>
          <PageTitle kicker="Parent portal" title={s.name} right={<Tag tone="grey">{s.cls} · {s.adm}</Tag>} />
          <div className="grid sm:grid-cols-3 gap-4 mb-6">
            <Stat label="Attendance this term" value="54/58" sub="2 absences · 2 late arrivals" />
            <Stat label="Term result" value={approved[s.cls] ? "Published" : "Pending"} sub={approved[s.cls] ? "Report card is ready" : "Awaiting school approval"} tone={approved[s.cls] ? C.ok : C.mut} />
            <Stat label="Fees outstanding" value={owing ? naira(owing) : "₦0"} sub={owing ? "Due before exams begin" : "Fully paid"} tone={owing ? C.red : C.ok} />
          </div>
          <div className="grid lg:grid-cols-2 gap-4">
            <Card style={{ padding: 20 }}>
              <div className="font-bold text-sm mb-2">Latest from the school</div>
              {announcements.slice(0, 2).map((a) => (
                <div key={a.id} className="py-2 text-sm" style={{ borderTop: `1px solid ${C.line}` }}>
                  <div className="font-medium">{a.title}</div>
                  <div className="text-xs" style={{ color: C.mut }}>{a.date}</div>
                </div>
              ))}
              <div className="mt-2"><Btn small kind="ghost" onClick={() => setView("announce")}>All announcements</Btn></div>
            </Card>
            <Card style={{ padding: 20 }}>
              <div className="font-bold text-sm mb-2">Quick actions</div>
              <div className="flex gap-2 flex-wrap">
                <Btn small onClick={() => setView("report")}>View report card</Btn>
                {owing > 0 && <Btn small kind="gold" onClick={() => setView("fees")}>Pay {naira(owing)}</Btn>}
              </div>
            </Card>
          </div>
        </>
      );
    }

    if ((user.role === "parent" || user.role === "student") && view === "report") {
      const s = user.role === "parent" ? parentChild : studentSelf;
      if (!approved[s.cls]) {
        return (
          <>
            <PageTitle kicker="Results" title="Report card" />
            <Card style={{ padding: 40, textAlign: "center" }}>
              <div className="ef-display text-xl font-semibold mb-2">Results not yet published</div>
              <div className="text-sm" style={{ color: C.mut }}>The school is finalising {TERM} results for {s.cls}. You'll get an email the moment they're approved.</div>
            </Card>
          </>
        );
      }
      return (
        <>
          <PageTitle kicker="Results" title={`${TERM} report card`} right={<span className="no-print"><Btn kind="ghost" onClick={() => window.print()}>Print / save PDF</Btn></span>} />
          <ReportCard student={s} scores={scores} attendanceStats={attendanceStatsFor()} classmates={classOf(s.cls)} />
        </>
      );
    }

    if (user.role === "parent" && view === "fees") {
      const s = parentChild;
      const owing = s.feeTotal - s.feePaid;
      return (
        <>
          <PageTitle kicker="Fees" title={`${TERM} school fees`} />
          <div className="grid lg:grid-cols-2 gap-4">
            <Card style={{ padding: 20 }}>
              <div className="text-xs uppercase font-bold" style={{ color: C.mut }}>Balance for {s.name}</div>
              <div className="ef-display text-3xl font-semibold my-2">{naira(s.feePaid)} <span className="text-base ef-body font-normal" style={{ color: C.mut }}>of {naira(s.feeTotal)}</span></div>
              <FeeBar s={s} />
              {owing > 0 ? (
                <div className="mt-4">
                  <div className="text-sm mb-3" style={{ color: C.red }}>{naira(owing)} outstanding — exam cards are issued on full payment.</div>
                  <Btn kind="gold" onClick={() => {
                    setStudents(students.map((x) => x.id === s.id ? { ...x, feePaid: x.feeTotal } : x));
                    setPayments([...payments, { id: payments.length + 1, student: s.name, amount: owing, method: "Paystack", ref: "PSK-" + Math.floor(90000 + Math.random() * 9999), date: "18 Jul 2026" }]);
                    ping("Payment successful — receipt sent to your email");
                  }}>Pay {naira(owing)} with Paystack</Btn>
                </div>
              ) : <div className="mt-3 text-sm" style={{ color: C.ok }}>Fully paid. Thank you!</div>}
            </Card>
            <Card style={{ padding: 20 }}>
              <div className="font-bold text-sm mb-2">Payment history</div>
              {payments.filter((p) => p.student === s.name).map((p) => (
                <div key={p.id} className="flex justify-between py-2 text-sm" style={{ borderTop: `1px solid ${C.line}` }}>
                  <div><div className="font-medium">{p.method}</div><div className="text-xs" style={{ color: C.mut }}>{p.ref} · {p.date}</div></div>
                  <div className="font-semibold" style={{ color: C.ok }}>{naira(p.amount)}</div>
                </div>
              ))}
            </Card>
          </div>
        </>
      );
    }

    /* ===== STUDENT ===== */
    if (user.role === "student" && view === "dashboard") {
      const s = studentSelf;
      return (
        <>
          <PageTitle kicker="Student portal" title={`Hi, ${s.name.split(" ")[0]}!`} right={<Tag tone="grey">{s.cls}</Tag>} />
          <div className="grid sm:grid-cols-3 gap-4 mb-6">
            <Stat label="Attendance" value="54/58" sub="Great attendance this term" />
            <Stat label="Results" value={approved[s.cls] ? "Ready" : "Pending"} sub={approved[s.cls] ? "Your report card is out" : "Being finalised"} tone={approved[s.cls] ? C.ok : C.mut} />
            <Stat label="Next" value="Exams" sub="Begin Monday 27 July" tone={C.green} />
          </div>
          <Card style={{ padding: 20 }}>
            <div className="font-bold text-sm mb-2">Today's timetable</div>
            <div className="text-sm" style={{ color: C.mut }}>8:00 Mathematics · 9:00 English · 10:30 Basic Science · 12:00 Break · 12:40 Computer Studies · 2:00 Civic Education</div>
            <div className="mt-3"><Btn small onClick={() => setView("report")}>See my results</Btn></div>
          </Card>
        </>
      );
    }

    return null;
  })();

  /* ---------- shell ---------- */
  return (
    <div className="min-h-screen ef-body flex" style={{ background: C.paper, color: C.ink }}>
      <style>{FONTS}</style>
      <aside className="no-print w-56 shrink-0 flex-col p-4 hidden md:flex" style={{ background: C.green }}>
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="w-9 h-9 rounded-full flex items-center justify-center ef-display font-bold" style={{ background: C.gold, color: C.dark }}>S</div>
          <div>
            <div className="ef-display text-lg font-semibold text-white leading-tight">EduFlow</div>
            <div className="text-[10px] uppercase tracking-widest" style={{ color: "#9DB5AA" }}>Sunrise Academy</div>
          </div>
        </div>
        {NAV.map(([key, label]) => (
          <button key={key} onClick={() => { setView(key); setSelectedStudent(null); }} className="text-left px-3 py-2 rounded-lg text-sm font-medium mb-1" style={view === key ? { background: "rgba(255,255,255,0.14)", color: "#fff" } : { color: "#B7C9BF" }}>{label}</button>
        ))}
        <div className="mt-auto px-3 py-3 rounded-lg text-xs" style={{ background: "rgba(0,0,0,0.18)", color: "#9DB5AA" }}>
          <div className="font-semibold text-white">{user.name}</div>
          <div className="capitalize">{user.role}</div>
          <button onClick={() => setUser(null)} className="mt-2 font-bold uppercase tracking-wide" style={{ color: C.gold }}>Switch role</button>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <div className="no-print md:hidden flex items-center gap-2 px-4 py-3" style={{ background: C.green }}>
          <div className="w-7 h-7 rounded-full flex items-center justify-center ef-display text-sm font-bold" style={{ background: C.gold, color: C.dark }}>S</div>
          <div className="ef-display text-white font-semibold flex-1">EduFlow</div>
          <button onClick={() => setUser(null)} className="text-xs font-bold uppercase" style={{ color: C.gold }}>Switch role</button>
        </div>
        <div className="no-print md:hidden flex gap-1 px-3 py-2 overflow-x-auto" style={{ background: C.dark }}>
          {NAV.map(([key, label]) => (
            <button key={key} onClick={() => { setView(key); setSelectedStudent(null); }} className="px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap" style={view === key ? { background: C.gold, color: C.dark } : { color: "#B7C9BF" }}>{label}</button>
          ))}
        </div>
        <main className="p-5 md:p-8 max-w-5xl mx-auto">{body}</main>
      </div>

      {toast && (
        <div className="no-print fixed bottom-5 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-lg text-sm font-medium shadow-lg" style={{ background: C.dark, color: "#fff", border: `1px solid ${C.gold}` }}>{toast}</div>
      )}
    </div>
  );
}

/* ---------- admin: students list + add ---------- */
function AdminStudents({ students, setStudents, setScores, onOpen, ping }) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", cls: "JSS 1A", gender: "F", parent: "" });
  const [q, setQ] = useState("");
  const filtered = students.filter((s) => s.name.toLowerCase().includes(q.toLowerCase()) || s.adm.toLowerCase().includes(q.toLowerCase()));

  const add = () => {
    if (!form.name.trim()) return ping("Enter the student's full name");
    const id = Math.max(...students.map((s) => s.id)) + 1;
    const st = { id, name: form.name.trim(), cls: form.cls, gender: form.gender, adm: `SIA/2026/${String(id + 40).padStart(3, "0")}`, parent: form.parent || "—", feeTotal: form.cls === "JSS 1A" ? 185000 : 205000, feePaid: 0 };
    setStudents([...students, st]);
    setScores((prev) => { const next = { ...prev, [id]: {} }; SUBJECTS.forEach((sub) => (next[id][sub] = { ca: 0, exam: 0 })); return next; });
    setForm({ name: "", cls: "JSS 1A", gender: "F", parent: "" });
    setAdding(false);
    ping(`${st.name} added to ${st.cls} — admission no. ${st.adm}`);
  };

  return (
    <>
      <PageTitle kicker="Students" title="Student management" right={<Btn onClick={() => setAdding(!adding)}>{adding ? "Close" : "+ Add student"}</Btn>} />
      {adding && (
        <Card style={{ padding: 20, marginBottom: 16 }}>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-4">
            <Field label="Full name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Zainab Lawal" /></Field>
            <Field label="Class"><Select value={form.cls} onChange={(e) => setForm({ ...form, cls: e.target.value })}><option>JSS 1A</option><option>JSS 2A</option></Select></Field>
            <Field label="Gender"><Select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}><option value="F">Female</option><option value="M">Male</option></Select></Field>
            <Field label="Parent / guardian"><Input value={form.parent} onChange={(e) => setForm({ ...form, parent: e.target.value })} placeholder="e.g. Mrs. Lawal" /></Field>
          </div>
          <Btn onClick={add}>Save student</Btn>
        </Card>
      )}
      <div className="mb-3 max-w-xs"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or admission no." /></div>
      <Card>
        <table className="w-full text-sm">
          <thead><tr className="text-xs uppercase text-left" style={{ color: C.mut }}>
            <th className="px-5 py-3 font-bold">Student</th><th className="font-bold">Class</th><th className="font-bold hidden sm:table-cell">Parent</th><th className="font-bold text-right pr-5">Fees</th>
          </tr></thead>
          <tbody>
            {filtered.map((s) => {
              const owing = s.feeTotal - s.feePaid;
              return (
                <tr key={s.id} onClick={() => onOpen(s)} className="cursor-pointer hover:bg-black/5" style={{ borderTop: `1px solid ${C.line}` }}>
                  <td className="px-5 py-3"><div className="font-medium">{s.name}</div><div className="text-xs" style={{ color: C.mut }}>{s.adm}</div></td>
                  <td>{s.cls}</td>
                  <td className="hidden sm:table-cell" style={{ color: C.mut }}>{s.parent}</td>
                  <td className="text-right pr-5">{owing > 0 ? <Tag tone="red">Owes {naira(owing)}</Tag> : <Tag>Paid</Tag>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </>
  );
}

/* ---------- admin: fees ---------- */
function AdminFees({ students, setStudents, payments, setPayments, totalRevenue, totalOutstanding, ping }) {
  const [payFor, setPayFor] = useState("");
  const [amount, setAmount] = useState("");
  const record = () => {
    const s = students.find((x) => String(x.id) === payFor);
    const amt = parseInt(amount, 10);
    if (!s || !amt || amt <= 0) return ping("Choose a student and enter a valid amount");
    setStudents(students.map((x) => x.id === s.id ? { ...x, feePaid: Math.min(x.feeTotal, x.feePaid + amt) } : x));
    setPayments([...payments, { id: payments.length + 1, student: s.name, amount: amt, method: "Bank transfer", ref: "TRF-00" + (330 + payments.length), date: "18 Jul 2026" }]);
    setPayFor(""); setAmount("");
    ping(`${naira(amt)} recorded for ${s.name} — receipt emailed to ${s.parent}`);
  };
  return (
    <>
      <PageTitle kicker="Fees" title="Fee management" />
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <Card style={{ padding: 20 }}><div className="text-xs uppercase font-bold" style={{ color: C.mut }}>Collected this term</div><div className="ef-display text-3xl font-semibold" style={{ color: C.green }}>{naira(totalRevenue)}</div></Card>
        <Card style={{ padding: 20 }}><div className="text-xs uppercase font-bold" style={{ color: C.mut }}>Outstanding</div><div className="ef-display text-3xl font-semibold" style={{ color: C.red }}>{naira(totalOutstanding)}</div></Card>
      </div>
      <Card style={{ padding: 20, marginBottom: 16 }}>
        <div className="font-bold text-sm mb-3">Record a bank transfer</div>
        <div className="grid sm:grid-cols-3 gap-x-4 items-end">
          <Field label="Student"><Select value={payFor} onChange={(e) => setPayFor(e.target.value)}><option value="">Select…</option>{students.filter((s) => s.feePaid < s.feeTotal).map((s) => <option key={s.id} value={s.id}>{s.name} — owes {naira(s.feeTotal - s.feePaid)}</option>)}</Select></Field>
          <Field label="Amount (₦)"><Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="50000" /></Field>
          <div className="mb-3"><Btn onClick={record}>Record payment</Btn></div>
        </div>
        <div className="text-xs" style={{ color: C.mut }}>Paystack payments reconcile automatically; this form is for transfers confirmed by the bursar.</div>
      </Card>
      <Card>
        {students.map((s, i) => {
          const pct = Math.round((s.feePaid / s.feeTotal) * 100);
          return (
            <div key={s.id} className="px-5 py-3 flex items-center gap-4" style={{ borderTop: i ? `1px solid ${C.line}` : "none" }}>
              <div className="w-44 shrink-0"><div className="font-medium text-sm">{s.name}</div><div className="text-xs" style={{ color: C.mut }}>{s.cls}</div></div>
              <div className="flex-1 h-2 rounded-full" style={{ background: C.line }}><div className="h-2 rounded-full" style={{ width: pct + "%", background: pct === 100 ? C.ok : C.gold }} /></div>
              <div className="w-40 text-right text-sm">{pct === 100 ? <span style={{ color: C.ok }}>Paid in full</span> : <span style={{ color: C.red }}>{naira(s.feeTotal - s.feePaid)} left</span>}</div>
            </div>
          );
        })}
      </Card>
    </>
  );
}

/* ---------- teacher: score entry ---------- */
function TeacherScores({ students, scores, setScores, ping, approvedCls }) {
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const setVal = (sid, field, v) => {
    const max = field === "ca" ? 40 : 60;
    const num = Math.max(0, Math.min(max, parseInt(v || "0", 10)));
    setScores((prev) => ({ ...prev, [sid]: { ...prev[sid], [subject]: { ...prev[sid][subject], [field]: num } } }));
  };
  return (
    <>
      <PageTitle kicker="Results" title="Enter scores — JSS 1A" right={
        <div className="flex items-center gap-3">
          {approvedCls && <Tag>Published — contact admin to reopen</Tag>}
          <div className="w-48"><Select value={subject} onChange={(e) => setSubject(e.target.value)}>{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</Select></div>
        </div>
      } />
      <Card>
        <table className="w-full text-sm">
          <thead><tr className="text-xs uppercase text-left" style={{ color: C.mut }}>
            <th className="px-5 py-3 font-bold">Student</th><th className="font-bold">CA (40)</th><th className="font-bold">Exam (60)</th><th className="font-bold text-right">Total</th><th className="font-bold text-center pr-5">Grade</th>
          </tr></thead>
          <tbody>
            {students.map((s) => {
              const sc = scores[s.id][subject];
              const total = sc.ca + sc.exam;
              return (
                <tr key={s.id} style={{ borderTop: `1px solid ${C.line}` }}>
                  <td className="px-5 py-2 font-medium">{s.name}</td>
                  <td><input type="number" disabled={approvedCls} value={sc.ca} onChange={(e) => setVal(s.id, "ca", e.target.value)} className="w-16 rounded-md px-2 py-1 text-sm" style={inputStyle} /></td>
                  <td><input type="number" disabled={approvedCls} value={sc.exam} onChange={(e) => setVal(s.id, "exam", e.target.value)} className="w-16 rounded-md px-2 py-1 text-sm" style={inputStyle} /></td>
                  <td className="text-right font-semibold">{total}</td>
                  <td className="text-center pr-5"><Tag tone={total >= 60 ? "green" : total >= 50 ? "gold" : "red"}>{gradeOf(total)}</Tag></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      <div className="mt-3"><Btn onClick={() => ping(`${subject} scores saved for JSS 1A`)} disabled={approvedCls}>Save scores</Btn></div>
    </>
  );
}

/* ---------- announcements ---------- */
function Announcements({ role, announcements, setAnnouncements, ping }) {
  const [title, setTitle] = useState("");
  const [bodyTxt, setBodyTxt] = useState("");
  const [audience, setAudience] = useState("Everyone");
  const post = () => {
    if (!title.trim()) return ping("Give the announcement a title");
    setAnnouncements([{ id: announcements.length + 1, title: title.trim(), body: bodyTxt.trim(), audience, date: "18 Jul 2026" }, ...announcements]);
    setTitle(""); setBodyTxt("");
    ping(`Announcement sent to ${audience.toLowerCase()} by email and portal`);
  };
  return (
    <>
      <PageTitle kicker="Communication" title={role === "admin" ? "Announcements" : "School news"} />
      {role === "admin" && (
        <Card style={{ padding: 20, marginBottom: 16 }}>
          <div className="grid sm:grid-cols-3 gap-x-4">
            <div className="sm:col-span-2"><Field label="Title"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Resumption date for next session" /></Field></div>
            <Field label="Audience"><Select value={audience} onChange={(e) => setAudience(e.target.value)}><option>Everyone</option><option>Parents</option><option>Teachers</option><option>JSS 1A only</option></Select></Field>
          </div>
          <Field label="Message"><textarea value={bodyTxt} onChange={(e) => setBodyTxt(e.target.value)} rows={3} className="w-full rounded-lg px-3 py-2 text-sm ef-body" style={inputStyle} placeholder="Write the announcement…" /></Field>
          <Btn onClick={post}>Publish announcement</Btn>
        </Card>
      )}
      {announcements.map((a) => (
        <Card key={a.id} style={{ padding: 20, marginBottom: 12 }}>
          <div className="flex justify-between items-start gap-3 flex-wrap">
            <div className="font-bold">{a.title}</div>
            <Tag tone="grey">{a.audience} · {a.date}</Tag>
          </div>
          {a.body && <div className="text-sm mt-2" style={{ color: C.mut }}>{a.body}</div>}
        </Card>
      ))}
    </>
  );
}
