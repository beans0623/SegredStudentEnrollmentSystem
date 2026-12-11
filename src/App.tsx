import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import {
  ACTIVE_STATUSES,
  AppData,
  Course,
  Enrollment,
  EnrollmentStatus,
  SESSION_KEY,
  STORAGE_KEY,
  User,
  enrollmentBlockReason,
  formatTime,
  isActive,
  loadData,
  overlaps,
  slotsUsed,
  uid,
} from "./data";

type Page = "dashboard" | "courses" | "enrollment" | "profile" | "students" | "enrollments";
type Toast = { id: number; type: "success" | "error"; message: string };
type ConfirmState = { title: string; message: string; actionLabel: string; onConfirm: () => void };

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 shadow-sm transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 focus:outline-none";
const buttonPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:bg-slate-300 disabled:text-slate-500 dark:disabled:bg-slate-700 dark:disabled:text-slate-400 dark:disabled:text-slate-400";
const buttonSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-950";

function Icon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  const paths: Record<string, ReactNode> = {
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5z" /><path d="M4 6.5v13M8 7h8" /></>,
    clipboard: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V2h6v2M9 10h6M9 14h6" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v5M14 11v5" /></>,
    eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12" /><circle cx="12" cy="12" r="2.5" /></>,
    eyeOff: <><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2 2.8M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a10 10 0 0 0 4-.8" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    alert: <><path d="M12 9v4M12 17h.01" /><path d="M10.3 3.6 2.4 18a2 2 0 0 0 1.8 3h15.6a2 2 0 0 0 1.8-3L13.7 3.6a2 2 0 0 0-3.4 0Z" /></>,
    print: <><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 14h12v8H6z" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />,
  };
  return <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

const THEME_KEY = "campus-enrollment-theme";

function ThemeToggle({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem(THEME_KEY, next ? "dark" : "light"); } catch { /* storage unavailable */ }
    setDark(next);
  };
  const label = dark ? "Switch to light mode" : "Switch to dark mode";
  return <button type="button" onClick={toggle} aria-label={label} title={label} className={`print-hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 ${className}`}><Icon name={dark ? "sun" : "moon"} /></button>;
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">{label}{children}{error && <span className="mt-1 block text-xs font-medium text-rose-600 dark:text-rose-400">{error}</span>}</label>;
}

function Modal({ title, onClose, children, size = "max-w-lg" }: { title: string; onClose: () => void; children: ReactNode; size?: string }) {
  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [onClose]);
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <div className={`max-h-[92vh] w-full overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 shadow-2xl ${size}`}>
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{title}</h2>
        <button className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800" onClick={onClose} aria-label="Close dialog"><Icon name="close" /></button>
      </div>
      <div className="p-5">{children}</div>
    </div>
  </div>;
}

function StatusBadge({ status }: { status: EnrollmentStatus }) {
  const colors: Record<EnrollmentStatus, string> = {
    Approved: "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 ring-emerald-600/20",
    Pending: "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 ring-amber-600/20",
    Rejected: "bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 ring-rose-600/20",
    Dropped: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 ring-slate-500/20",
  };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${colors[status]}`}>{status}</span>;
}

function EmptyState({ icon, title, body }: { icon: string; title: string; body: string }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-12 text-center">
    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"><Icon name={icon} /></div>
    <h3 className="font-semibold text-slate-900 dark:text-slate-100">{title}</h3><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{body}</p>
  </div>;
}

function AuthScreen({ data, setData, onLogin, notify }: { data: AppData; setData: (data: AppData) => void; onLogin: (user: User) => void; notify: (message: string, type?: "success" | "error") => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const goHome = () => { setMode("login"); setErrors({}); setShowPassword(false); window.scrollTo(0, 0); };
  const submitLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim().toLowerCase();
    const password = String(form.get("password"));
    const nextErrors: Record<string, string> = {};
    if (!email) nextErrors.email = "Email is required.";
    if (!password) nextErrors.password = "Password is required.";
    const user = data.users.find((item) => item.email.toLowerCase() === email && item.password === password);
    if (!user && email && password) nextErrors.password = "Email or password is incorrect.";
    setErrors(nextErrors);
    if (user) onLogin(user);
  };
  const submitRegister = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(form) as Record<string, string>;
    const email = values.email.trim().toLowerCase();
    const nextErrors: Record<string, string> = {};
    if (values.name.trim().length < 2) nextErrors.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = "Enter a valid email address.";
    else if (data.users.some((user) => user.email.toLowerCase() === email)) nextErrors.email = "An account with this email already exists.";
    if (!values.program) nextErrors.program = "Select a program.";
    if (!values.yearLevel) nextErrors.yearLevel = "Select a year level.";
    if (values.password.length < 8) nextErrors.password = "Password must be at least 8 characters.";
    if (values.confirm !== values.password) nextErrors.confirm = "Passwords do not match.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    const user: User = { id: uid("student"), role: "student", name: values.name.trim(), email, password: values.password, program: values.program, yearLevel: values.yearLevel };
    setData({ ...data, users: [...data.users, user] });
    notify("Account created. Welcome to CampusFlow!");
    onLogin(user);
  };
  return <main className="min-h-screen bg-slate-50 dark:bg-slate-950 lg:grid lg:grid-cols-[1.05fr_.95fr]">
    <section className="hidden bg-indigo-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
      <button type="button" onClick={goHome} aria-label="CampusFlow home" className="flex items-center gap-3 self-start rounded-xl hover:opacity-80"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15"><Icon name="book" /></span><span className="text-xl font-bold">CampusFlow</span></button>
      <div className="max-w-xl"><p className="mb-4 text-sm font-semibold tracking-widest text-indigo-200 uppercase">Simple enrollment, organized learning</p><h1 className="text-5xl leading-tight font-bold">Your academic journey, all in one place.</h1><p className="mt-5 max-w-lg text-lg leading-8 text-indigo-100">Discover courses, manage your schedule, and keep enrollment moving without the paperwork.</p></div>
      <p className="text-sm text-indigo-200">Demo Student Enrollment System</p>
    </section>
    <section className="relative flex min-h-screen items-center justify-center p-5 pt-20 sm:p-10 sm:pt-20">
      <ThemeToggle className="absolute top-4 right-4" />
      <div className="w-full max-w-md">
        <button type="button" onClick={goHome} aria-label="CampusFlow home" className="mb-8 flex items-center gap-3 rounded-xl hover:opacity-80 lg:hidden"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white"><Icon name="book" /></span><span className="text-xl font-bold">CampusFlow</span></button>
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{mode === "login" ? "Sign in to continue to your portal." : "Register as a student to start enrolling."}</p>
          <form className="mt-6 space-y-4" onSubmit={mode === "login" ? submitLogin : submitRegister} noValidate>
            {mode === "register" && <>
              <Field label="Full name" error={errors.name}><input className={inputClass} name="name" autoComplete="name" placeholder="e.g. Alex Rivera" /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Program" error={errors.program}><select className={inputClass} name="program" defaultValue=""><option value="" disabled>Select</option><option>BS Computer Science</option><option>BS Information Technology</option><option>BS Business Administration</option><option>BS Psychology</option><option>BS Education</option></select></Field>
                <Field label="Year level" error={errors.yearLevel}><select className={inputClass} name="yearLevel" defaultValue=""><option value="" disabled>Select</option><option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option></select></Field>
              </div>
            </>}
            <Field label="Email address" error={errors.email}><input className={inputClass} type="email" name="email" autoComplete="email" placeholder="you@school.edu" /></Field>
            <Field label="Password" error={errors.password}><div className="relative"><input className={`${inputClass} pr-11`} type={showPassword ? "text" : "password"} name="password" autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder={mode === "login" ? "Enter your password" : "At least 8 characters"} /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-2.5 top-4 rounded p-1 text-slate-500 dark:text-slate-400" onClick={() => setShowPassword(!showPassword)}><Icon name={showPassword ? "eyeOff" : "eye"} /></button></div></Field>
            {mode === "register" && <Field label="Confirm password" error={errors.confirm}><input className={inputClass} type={showPassword ? "text" : "password"} name="confirm" autoComplete="new-password" /></Field>}
            <button className={`${buttonPrimary} w-full`} type="submit">{mode === "login" ? "Sign in" : "Create student account"}<Icon name="chevron" className="h-4 w-4" /></button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">{mode === "login" ? "New student?" : "Already registered?"} <button className="font-semibold text-indigo-600 dark:text-indigo-300 hover:text-indigo-700 dark:hover:text-indigo-300" onClick={() => { setMode(mode === "login" ? "register" : "login"); setErrors({}); }}>{mode === "login" ? "Create an account" : "Sign in"}</button></p>
        </div>
      </div>
    </section>
  </main>;
}

const navItems = {
  student: [
    ["dashboard", "Dashboard", "home"], ["courses", "Browse courses", "book"], ["enrollment", "My enrollment", "clipboard"], ["profile", "Profile", "user"],
  ],
  admin: [
    ["dashboard", "Dashboard", "home"], ["students", "Students", "users"], ["courses", "Courses", "book"], ["enrollments", "Enrollments", "clipboard"], ["profile", "Profile", "user"],
  ],
} as const;

function AppShell({ user, page, setPage, onLogout, children }: { user: User; page: Page; setPage: (page: Page) => void; onLogout: () => void; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const items = navItems[user.role];
  const navigate = (next: Page) => { setPage(next); setOpen(false); window.scrollTo(0, 0); };
  const sidebar = <div className="flex h-full flex-col bg-slate-950 text-white">
    <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6"><button type="button" onClick={() => navigate("dashboard")} aria-label="CampusFlow home" className="flex items-center gap-3 rounded-xl hover:opacity-80"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600"><Icon name="book" /></span><span className="text-lg font-bold">CampusFlow</span></button></div>
    <nav className="flex-1 space-y-1 px-3 py-6" aria-label="Primary navigation">{items.map(([id, label, icon]) => <button key={id} onClick={() => navigate(id as Page)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${page === id ? "bg-indigo-600 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}><Icon name={icon} className="h-5 w-5" />{label}</button>)}</nav>
    <div className="border-t border-white/10 p-4"><div className="mb-3 flex items-center gap-3 px-2"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500 font-bold">{user.name.charAt(0)}</div><div className="min-w-0"><p className="truncate text-sm font-semibold">{user.name}</p><p className="text-xs text-slate-400 capitalize">{user.role}</p></div></div><button onClick={onLogout} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white"><Icon name="logout" className="h-4 w-4" />Log out</button></div>
  </div>;
  const currentLabel = items.find(([id]) => id === page)?.[1] ?? "Dashboard";
  return <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>
    {open && <div className="fixed inset-0 z-40 lg:hidden"><button className="absolute inset-0 bg-slate-950/50" aria-label="Close menu" onClick={() => setOpen(false)} /><aside className="relative h-full w-72 shadow-2xl">{sidebar}</aside></div>}
    <div className="lg:pl-64"><header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-4 backdrop-blur sm:px-6 lg:px-8"><div className="flex items-center gap-3"><button className="rounded-lg p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Icon name="menu" /></button><h1 className="font-bold text-slate-900 dark:text-slate-100">{currentLabel}</h1></div><div className="flex items-center gap-3"><ThemeToggle /><button type="button" onClick={() => navigate("profile")} aria-label="Open my profile" title="My profile" className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900 text-sm font-bold text-indigo-700 dark:text-indigo-300 hover:ring-2 hover:ring-indigo-500">{user.name.charAt(0)}</button></div></header><main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main></div>
  </div>;
}

function MetricCard({ label, value, icon, tone = "indigo", onClick }: { label: string; value: string | number; icon: string; tone?: string; onClick?: () => void }) {
  const tones: Record<string, string> = { indigo: "bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300", emerald: "bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400", amber: "bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400", rose: "bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400" };
  const cardClass = "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm";
  const content = <div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p><p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">{value}</p></div><div className={`rounded-xl p-3 ${tones[tone]}`}><Icon name={icon} /></div></div>;
  if (!onClick) return <div className={cardClass}>{content}</div>;
  return <button type="button" onClick={onClick} aria-label={`${label}: ${value}. View details`} className={`${cardClass} w-full text-left transition hover:-translate-y-0.5 hover:border-indigo-500 hover:shadow-md`}>{content}</button>;
}

function StudentDashboard({ user, data, setPage }: { user: User; data: AppData; setPage: (page: Page) => void }) {
  const records = data.enrollments.filter((item) => item.studentId === user.id && isActive(item));
  const courseRecords = records.map((item) => ({ enrollment: item, course: data.courses.find((course) => course.id === item.courseId)! })).filter((item) => item.course);
  const units = courseRecords.reduce((sum, item) => sum + item.course.units, 0);
  return <div>
    <div className="mb-7"><p className="text-sm font-semibold text-indigo-600 dark:text-indigo-300">STUDENT PORTAL</p><h2 className="mt-1 text-2xl font-bold sm:text-3xl">Good day, {user.name.split(" ")[0]}</h2><p className="mt-2 text-slate-500 dark:text-slate-400">Here is a quick look at your current enrollment.</p></div>
    <div className="grid gap-4 sm:grid-cols-3"><MetricCard label="Enrolled courses" value={courseRecords.length} icon="book" onClick={() => setPage("enrollment")} /><MetricCard label="Total units" value={`${units} / 24`} icon="clipboard" tone="emerald" onClick={() => setPage("enrollment")} /><MetricCard label="Pending requests" value={records.filter((item) => item.status === "Pending").length} icon="clock" tone="amber" onClick={() => setPage("enrollment")} /></div>
    <div className="mt-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"><div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 p-5"><div><h3 className="font-bold">Current courses</h3><p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Active and pending enrollment</p></div><button className="text-sm font-semibold text-indigo-600 dark:text-indigo-300" onClick={() => setPage("courses")}>Browse courses</button></div>
      {courseRecords.length ? <div className="divide-y divide-slate-100 dark:divide-slate-800">{courseRecords.slice(0, 4).map(({ course, enrollment }) => <div key={enrollment.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex items-center gap-2"><span className="text-sm font-bold text-indigo-600 dark:text-indigo-300">{course.code}</span><StatusBadge status={enrollment.status} /></div><p className="mt-1 font-semibold">{course.title}</p><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{course.days.join(" / ")} · {formatTime(course.startTime)}–{formatTime(course.endTime)}</p></div><span className="text-sm font-medium text-slate-500 dark:text-slate-400">{course.units} units</span></div>)}</div> : <div className="p-5"><EmptyState icon="book" title="No active courses" body="Browse the course catalog to begin." /></div>}
    </div>
  </div>;
}

function CourseCatalog({ user, data, enroll, notify }: { user: User; data: AppData; enroll: (course: Course) => void; notify: (message: string, type?: "success" | "error") => void }) {
  const [search, setSearch] = useState("");
  const [day, setDay] = useState("All");
  const filtered = data.courses.filter((course) => `${course.code} ${course.title} ${course.instructor}`.toLowerCase().includes(search.toLowerCase()) && (day === "All" || course.days.includes(day)));
  return <div><div className="mb-6"><h2 className="text-2xl font-bold">Find your next course</h2><p className="mt-1 text-slate-500 dark:text-slate-400">Search the catalog and submit an enrollment request.</p></div>
    <div className="mb-6 grid gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:grid-cols-[1fr_180px]"><div className="relative"><Icon name="search" className="absolute top-3 left-3 h-5 w-5 text-slate-400" /><input aria-label="Search courses" className={`${inputClass} mt-0 pl-10`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search code, course, or instructor" /></div><select aria-label="Filter by day" className={`${inputClass} mt-0`} value={day} onChange={(e) => setDay(e.target.value)}><option>All</option>{["Mon", "Tue", "Wed", "Thu", "Fri"].map((item) => <option key={item}>{item}</option>)}</select></div>
    {filtered.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map((course) => {
      const used = slotsUsed(course.id, data.enrollments); const left = Math.max(0, course.capacity - used); const reason = enrollmentBlockReason(user.id, course, data);
      return <article key={course.id} className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"><div className="flex items-start justify-between gap-3"><span className="rounded-lg bg-indigo-50 dark:bg-indigo-950 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-300">{course.code}</span><span className={`text-xs font-semibold ${left === 0 ? "text-rose-600 dark:text-rose-400" : left <= 3 ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"}`}>{left} {left === 1 ? "slot" : "slots"} left</span></div><h3 className="mt-4 text-lg font-bold">{course.title}</h3><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{course.instructor}</p><div className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-300"><p className="flex items-center gap-2"><Icon name="calendar" className="h-4 w-4 text-slate-400" />{course.days.join(" / ")}</p><p className="flex items-center gap-2"><Icon name="clock" className="h-4 w-4 text-slate-400" />{formatTime(course.startTime)}–{formatTime(course.endTime)}</p></div><div className="mt-auto flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-5"><span className="text-sm font-semibold">{course.units} units</span><button className={buttonPrimary} disabled={Boolean(reason)} title={reason ?? "Enroll"} onClick={() => reason ? notify(reason, "error") : enroll(course)}>{reason?.startsWith("You already") ? "Enrolled" : left === 0 ? "Full" : "Enroll"}</button></div>{reason && !reason.startsWith("You already") && <button className="mt-3 text-left text-xs text-slate-500 dark:text-slate-400 underline decoration-dotted" onClick={() => notify(reason, "error")}>Why unavailable?</button>}</article>;
    })}</div> : <EmptyState icon="search" title="No courses found" body="Try another search term or day." />}</div>;
}

function MyEnrollment({ user, data, drop }: { user: User; data: AppData; drop: (enrollment: Enrollment) => void }) {
  const records = data.enrollments.filter((item) => item.studentId === user.id && isActive(item));
  const rows = records.map((enrollment) => ({ enrollment, course: data.courses.find((course) => course.id === enrollment.courseId)! })).filter((row) => row.course);
  const units = rows.reduce((sum, row) => sum + row.course.units, 0);
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  return <div id="print-summary"><div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="text-2xl font-bold">My enrollment</h2><p className="mt-1 text-slate-500 dark:text-slate-400">{user.name} · {user.program} · {user.yearLevel}</p></div><button className={`${buttonSecondary} print-hidden`} onClick={() => window.print()}><Icon name="print" className="h-4 w-4" />Print summary</button></div>
    <div className="mb-6 grid gap-4 sm:grid-cols-2"><MetricCard label="Active courses" value={rows.length} icon="book" /><MetricCard label="Total units" value={`${units} / 24`} icon="clipboard" tone="emerald" /></div>
    <section className="mb-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"><div className="border-b border-slate-200 dark:border-slate-800 p-5"><h3 className="font-bold">Course list</h3></div>{rows.length ? <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-slate-50 dark:bg-slate-950 text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase"><tr><th className="px-5 py-3">Course</th><th className="px-5 py-3">Schedule</th><th className="px-5 py-3">Units</th><th className="px-5 py-3">Status</th><th className="print-hidden px-5 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-800">{rows.map(({ enrollment, course }) => <tr key={enrollment.id}><td className="px-5 py-4"><p className="font-semibold">{course.code}</p><p className="text-slate-500 dark:text-slate-400">{course.title}</p></td><td className="px-5 py-4">{course.days.join("/")} · {formatTime(course.startTime)}–{formatTime(course.endTime)}</td><td className="px-5 py-4">{course.units}</td><td className="px-5 py-4"><StatusBadge status={enrollment.status} /></td><td className="print-hidden px-5 py-4 text-right"><button className="font-semibold text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300" onClick={() => drop(enrollment)}>Drop</button></td></tr>)}</tbody></table></div> : <div className="p-5"><EmptyState icon="clipboard" title="Nothing enrolled yet" body="Your active courses will appear here." /></div>}</section>
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm"><h3 className="font-bold">Weekly schedule</h3><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{days.map((day) => { const sessions = rows.filter((row) => row.course.days.includes(day)); return <div key={day} className="min-h-28 rounded-xl bg-slate-50 dark:bg-slate-950 p-3"><p className="mb-2 text-xs font-bold tracking-wide text-slate-500 dark:text-slate-400 uppercase">{day}</p>{sessions.length ? sessions.map(({ course }) => <div key={course.id} className="mb-2 rounded-lg border border-indigo-100 dark:border-indigo-900 bg-white dark:bg-slate-900 p-2.5"><p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">{course.code}</p><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{formatTime(course.startTime)}–{formatTime(course.endTime)}</p></div>) : <p className="text-xs text-slate-400">No classes</p>}</div>; })}</div></section>
  </div>;
}

function Profile({ user, data, save }: { user: User; data: AppData; save: (user: User) => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const submitDetails = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>; const next: Record<string, string> = {};
    if (values.name.trim().length < 2) next.name = "Enter your full name.";
    const email = values.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email.";
    else if (data.users.some((item) => item.id !== user.id && item.email.toLowerCase() === email)) next.email = "This email is already in use.";
    setErrors(next); if (!Object.keys(next).length) save({ ...user, name: values.name.trim(), email, ...(user.role === "student" && { program: values.program, yearLevel: values.yearLevel }) });
  };
  const submitPassword = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>; const next: Record<string, string> = {};
    if (values.current !== user.password) next.current = "Current password is incorrect.";
    if (values.password.length < 8) next.password = "New password must be at least 8 characters.";
    if (values.password !== values.confirm) next.confirm = "Passwords do not match.";
    setErrors(next); if (!Object.keys(next).length) { save({ ...user, password: values.password }); event.currentTarget.reset(); }
  };
  return <div><div className="mb-6"><h2 className="text-2xl font-bold">Profile settings</h2><p className="mt-1 text-slate-500 dark:text-slate-400">Keep your account details and password up to date.</p></div><div className="grid gap-6 lg:grid-cols-2">
    <form className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6" onSubmit={submitDetails} noValidate><h3 className="mb-5 font-bold">Personal information</h3><div className="space-y-4"><Field label="Full name" error={errors.name}><input className={inputClass} name="name" defaultValue={user.name} /></Field><Field label="Email address" error={errors.email}><input className={inputClass} type="email" name="email" defaultValue={user.email} /></Field>{user.role === "student" && <><Field label="Program"><select className={inputClass} name="program" defaultValue={user.program}><option>BS Computer Science</option><option>BS Information Technology</option><option>BS Business Administration</option><option>BS Psychology</option><option>BS Education</option></select></Field><Field label="Year level"><select className={inputClass} name="yearLevel" defaultValue={user.yearLevel}><option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option></select></Field></>}<button className={buttonPrimary}>Save details</button></div></form>
    <form className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6" onSubmit={submitPassword} noValidate><h3 className="mb-5 font-bold">Change password</h3><div className="space-y-4"><Field label="Current password" error={errors.current}><input className={inputClass} type={showPassword ? "text" : "password"} name="current" /></Field><Field label="New password" error={errors.password}><input className={inputClass} type={showPassword ? "text" : "password"} name="password" /></Field><Field label="Confirm new password" error={errors.confirm}><input className={inputClass} type={showPassword ? "text" : "password"} name="confirm" /></Field><label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />Show passwords</label><button className={buttonPrimary}>Update password</button></div></form>
  </div></div>;
}

function AdminDashboard({ data, setPage }: { data: AppData; setPage: (page: Page, filter?: string) => void }) {
  const students = data.users.filter((user) => user.role === "student");
  const active = data.enrollments.filter(isActive);
  const full = data.courses.filter((course) => slotsUsed(course.id, data.enrollments) >= course.capacity);
  const pending = data.enrollments.filter((item) => item.status === "Pending").slice(0, 5);
  return <div><div className="mb-7"><p className="text-sm font-semibold text-indigo-600 dark:text-indigo-300">ADMIN OVERVIEW</p><h2 className="mt-1 text-2xl font-bold sm:text-3xl">Enrollment at a glance</h2><p className="mt-2 text-slate-500 dark:text-slate-400">Manage records and keep requests moving.</p></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><MetricCard label="Students" value={students.length} icon="users" onClick={() => setPage("students")} /><MetricCard label="Courses" value={data.courses.length} icon="book" tone="emerald" onClick={() => setPage("courses")} /><MetricCard label="Active enrollments" value={active.length} icon="clipboard" tone="amber" onClick={() => setPage("enrollments", "Active")} /><MetricCard label="Full courses" value={full.length} icon="alert" tone="rose" onClick={() => setPage("courses", "full")} /></div>
    <div className="mt-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"><div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 p-5"><div><h3 className="font-bold">Pending requests</h3><p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Requests waiting for review</p></div><button className="text-sm font-semibold text-indigo-600 dark:text-indigo-300" onClick={() => setPage("enrollments")}>View all</button></div>{pending.length ? <div className="divide-y divide-slate-100 dark:divide-slate-800">{pending.map((item) => { const student = data.users.find((u) => u.id === item.studentId); const course = data.courses.find((c) => c.id === item.courseId); return <div key={item.id} className="flex items-center justify-between gap-4 p-5"><div><p className="font-semibold">{student?.name}</p><p className="text-sm text-slate-500 dark:text-slate-400">{course?.code} · {course?.title}</p></div><StatusBadge status="Pending" /></div>; })}</div> : <div className="p-5"><EmptyState icon="check" title="All caught up" body="There are no pending requests." /></div>}</div>
  </div>;
}

function StudentForm({ initial, data, onSave, onClose }: { initial?: User; data: AppData; onSave: (user: User) => void; onClose: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const v = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>; const next: Record<string, string> = {}; const email = v.email.trim().toLowerCase();
    if (v.name.trim().length < 2) next.name = "Enter a full name."; if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email."; else if (data.users.some((u) => u.id !== initial?.id && u.email.toLowerCase() === email)) next.email = "Email must be unique."; if (!v.program) next.program = "Select a program."; if (!v.yearLevel) next.yearLevel = "Select a year."; if (!initial && v.password.length < 8) next.password = "Use at least 8 characters."; setErrors(next); if (!Object.keys(next).length) onSave({ id: initial?.id ?? uid("student"), role: "student", name: v.name.trim(), email, program: v.program, yearLevel: v.yearLevel, password: v.password || initial!.password }); };
  return <form onSubmit={submit} className="space-y-4" noValidate><Field label="Full name" error={errors.name}><input className={inputClass} name="name" defaultValue={initial?.name} /></Field><Field label="Email address" error={errors.email}><input className={inputClass} type="email" name="email" defaultValue={initial?.email} /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Program" error={errors.program}><select className={inputClass} name="program" defaultValue={initial?.program ?? ""}><option value="" disabled>Select</option><option>BS Computer Science</option><option>BS Information Technology</option><option>BS Business Administration</option><option>BS Psychology</option><option>BS Education</option></select></Field><Field label="Year level" error={errors.yearLevel}><select className={inputClass} name="yearLevel" defaultValue={initial?.yearLevel ?? ""}><option value="" disabled>Select</option><option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option></select></Field></div><Field label={initial ? "New password (leave blank to keep current)" : "Temporary password"} error={errors.password}><input className={inputClass} type="password" name="password" /></Field><div className="flex justify-end gap-3 pt-2"><button type="button" className={buttonSecondary} onClick={onClose}>Cancel</button><button className={buttonPrimary}>{initial ? "Save changes" : "Add student"}</button></div></form>;
}

function StudentsAdmin({ data, save, view, remove }: { data: AppData; save: (user: User) => void; view: (user: User) => void; remove: (user: User) => void }) {
  const [search, setSearch] = useState(""); const [editing, setEditing] = useState<User | "new" | null>(null); const students = data.users.filter((u) => u.role === "student" && `${u.name} ${u.email} ${u.program}`.toLowerCase().includes(search.toLowerCase()));
  return <div><div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="text-2xl font-bold">Students</h2><p className="mt-1 text-slate-500 dark:text-slate-400">Manage student records and access.</p></div><button className={buttonPrimary} onClick={() => setEditing("new")}><Icon name="plus" className="h-4 w-4" />Add student</button></div><div className="mb-4 max-w-md relative"><Icon name="search" className="absolute top-3.5 left-3 h-5 w-5 text-slate-400" /><input className={`${inputClass} mt-0 pl-10`} aria-label="Search students" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students" /></div>
    {students.length ? <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 dark:bg-slate-950 text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase"><tr><th className="px-5 py-3">Student</th><th className="px-5 py-3">Program</th><th className="px-5 py-3">Year</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-800">{students.map((student) => <tr key={student.id}><td className="px-5 py-4"><p className="font-semibold">{student.name}</p><p className="text-slate-500 dark:text-slate-400">{student.email}</p></td><td className="px-5 py-4">{student.program}</td><td className="px-5 py-4">{student.yearLevel}</td><td className="px-5 py-4"><div className="flex justify-end gap-1"><button className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label={`View ${student.name}`} onClick={() => view(student)}><Icon name="eye" className="h-4 w-4" /></button><button className="rounded-lg p-2 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950" aria-label={`Edit ${student.name}`} onClick={() => setEditing(student)}><Icon name="edit" className="h-4 w-4" /></button><button className="rounded-lg p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950" aria-label={`Delete ${student.name}`} onClick={() => remove(student)}><Icon name="trash" className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></div> : <EmptyState icon="users" title="No students found" body="Try a different search or add a student." />}
    {editing && <Modal title={editing === "new" ? "Add student" : "Edit student"} onClose={() => setEditing(null)}><StudentForm initial={editing === "new" ? undefined : editing} data={data} onClose={() => setEditing(null)} onSave={(student) => { save(student); setEditing(null); }} /></Modal>}</div>;
}

const allDays = ["Mon", "Tue", "Wed", "Thu", "Fri"];
function CourseForm({ initial, data, onSave, onClose }: { initial?: Course; data: AppData; onSave: (course: Course) => string | null; onClose: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = new FormData(event.currentTarget); const v = Object.fromEntries(form) as Record<string, string>; const days = form.getAll("days").map(String); const next: Record<string, string> = {}; const code = v.code.trim().toUpperCase(); const units = Number(v.units), capacity = Number(v.capacity);
    if (!code) next.code = "Course code is required."; else if (data.courses.some((c) => c.id !== initial?.id && c.code.toLowerCase() === code.toLowerCase())) next.code = "Course code must be unique."; if (!v.title.trim()) next.title = "Title is required."; if (!v.instructor.trim()) next.instructor = "Instructor is required."; if (!Number.isInteger(units) || units < 1 || units > 9) next.units = "Units must be between 1 and 9."; if (!Number.isInteger(capacity) || capacity < 1) next.capacity = "Capacity must be at least 1."; if (!days.length) next.days = "Select at least one day."; if (!v.startTime) next.startTime = "Start time is required."; if (!v.endTime) next.endTime = "End time is required."; else if (v.endTime <= v.startTime) next.endTime = "End time must be later than start time.";
    if (initial && capacity < slotsUsed(initial.id, data.enrollments)) next.capacity = `Capacity cannot be below ${slotsUsed(initial.id, data.enrollments)} active enrollments.`;
    setErrors(next); if (Object.keys(next).length) return; const reason = onSave({ id: initial?.id ?? uid("course"), code, title: v.title.trim(), instructor: v.instructor.trim(), units, capacity, days, startTime: v.startTime, endTime: v.endTime }); if (reason) setErrors({ schedule: reason }); };
  return <form onSubmit={submit} className="space-y-4" noValidate>{errors.schedule && <div className="rounded-xl bg-rose-50 dark:bg-rose-950 p-3 text-sm font-medium text-rose-700 dark:text-rose-300">{errors.schedule}</div>}<div className="grid gap-4 sm:grid-cols-2"><Field label="Course code" error={errors.code}><input className={inputClass} name="code" defaultValue={initial?.code} /></Field><Field label="Units" error={errors.units}><input className={inputClass} type="number" min="1" max="9" name="units" defaultValue={initial?.units ?? 3} /></Field></div><Field label="Course title" error={errors.title}><input className={inputClass} name="title" defaultValue={initial?.title} /></Field><Field label="Instructor" error={errors.instructor}><input className={inputClass} name="instructor" defaultValue={initial?.instructor} /></Field><Field label="Class days" error={errors.days}><div className="mt-2 flex flex-wrap gap-2">{allDays.map((day) => <label key={day} className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm"><input type="checkbox" name="days" value={day} defaultChecked={initial?.days.includes(day)} />{day}</label>)}</div></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Start time" error={errors.startTime}><input className={inputClass} type="time" name="startTime" defaultValue={initial?.startTime} /></Field><Field label="End time" error={errors.endTime}><input className={inputClass} type="time" name="endTime" defaultValue={initial?.endTime} /></Field></div><Field label="Capacity" error={errors.capacity}><input className={inputClass} type="number" min="1" name="capacity" defaultValue={initial?.capacity ?? 25} /></Field><div className="flex justify-end gap-3 pt-2"><button type="button" className={buttonSecondary} onClick={onClose}>Cancel</button><button className={buttonPrimary}>{initial ? "Save changes" : "Add course"}</button></div></form>;
}

function CoursesAdmin({ data, save, remove, initialFilter }: { initialFilter: string; data: AppData; save: (course: Course) => string | null; remove: (course: Course) => void }) {
  const [search, setSearch] = useState(""); const [editing, setEditing] = useState<Course | "new" | null>(null); const [fullOnly, setFullOnly] = useState(initialFilter === "full"); const courses = data.courses.filter((c) => (!fullOnly || slotsUsed(c.id, data.enrollments) >= c.capacity) && `${c.code} ${c.title} ${c.instructor}`.toLowerCase().includes(search.toLowerCase()));
  const handleSave = (course: Course) => { const reason = save(course); if (!reason) setEditing(null); return reason; };
  return <div><div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="text-2xl font-bold">Courses</h2><p className="mt-1 text-slate-500 dark:text-slate-400">Maintain the course catalog and schedules.</p></div><button className={buttonPrimary} onClick={() => setEditing("new")}><Icon name="plus" className="h-4 w-4" />Add course</button></div><div className="relative mb-4 max-w-md"><Icon name="search" className="absolute top-3.5 left-3 h-5 w-5 text-slate-400" /><input className={`${inputClass} mt-0 pl-10`} aria-label="Search courses" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search courses" /></div>
    {fullOnly && <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-300"><span>Showing full courses only.</span><button type="button" className={buttonSecondary} onClick={() => setFullOnly(false)}>Show all courses</button></div>}
    {courses.length ? <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"><table className="w-full min-w-[840px] text-left text-sm"><thead className="bg-slate-50 dark:bg-slate-950 text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase"><tr><th className="px-5 py-3">Course</th><th className="px-5 py-3">Schedule</th><th className="px-5 py-3">Units</th><th className="px-5 py-3">Capacity</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-800">{courses.map((course) => <tr key={course.id}><td className="px-5 py-4"><p className="font-semibold">{course.code} · {course.title}</p><p className="text-slate-500 dark:text-slate-400">{course.instructor}</p></td><td className="px-5 py-4">{course.days.join("/")} · {formatTime(course.startTime)}–{formatTime(course.endTime)}</td><td className="px-5 py-4">{course.units}</td><td className="px-5 py-4">{slotsUsed(course.id, data.enrollments)} / {course.capacity}</td><td className="px-5 py-4"><div className="flex justify-end gap-1"><button className="rounded-lg p-2 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950" aria-label={`Edit ${course.code}`} onClick={() => setEditing(course)}><Icon name="edit" className="h-4 w-4" /></button><button className="rounded-lg p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950" aria-label={`Delete ${course.code}`} onClick={() => remove(course)}><Icon name="trash" className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></div> : <EmptyState icon="book" title="No courses found" body="Try another search or add a course." />}{editing && <Modal title={editing === "new" ? "Add course" : "Edit course"} onClose={() => setEditing(null)}><CourseForm initial={editing === "new" ? undefined : editing} data={data} onClose={() => setEditing(null)} onSave={handleSave} /></Modal>}</div>;
}

function EnrollmentsAdmin({ data, update, initialFilter }: { initialFilter: string; data: AppData; update: (enrollment: Enrollment, status: EnrollmentStatus) => void }) {
  const [status, setStatus] = useState(initialFilter || "All"); const [search, setSearch] = useState("");
  const rows = data.enrollments.map((enrollment) => ({ enrollment, student: data.users.find((u) => u.id === enrollment.studentId), course: data.courses.find((c) => c.id === enrollment.courseId) })).filter((row) => row.student && row.course && (status === "All" || (status === "Active" ? isActive(row.enrollment) : row.enrollment.status === status)) && `${row.student?.name} ${row.course?.code} ${row.course?.title}`.toLowerCase().includes(search.toLowerCase())).sort((a, b) => b.enrollment.createdAt.localeCompare(a.enrollment.createdAt));
  return <div><div className="mb-6"><h2 className="text-2xl font-bold">Enrollments</h2><p className="mt-1 text-slate-500 dark:text-slate-400">Review and manage all student requests.</p></div><div className="mb-4 grid gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:grid-cols-[1fr_180px]"><div className="relative"><Icon name="search" className="absolute top-3 left-3 h-5 w-5 text-slate-400" /><input className={`${inputClass} mt-0 pl-10`} aria-label="Search enrollments" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student or course" /></div><select className={`${inputClass} mt-0`} aria-label="Filter enrollment status" value={status} onChange={(e) => setStatus(e.target.value)}><option>All</option><option>Active</option><option>Pending</option><option>Approved</option><option>Rejected</option><option>Dropped</option></select></div>
    {rows.length ? <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"><table className="w-full min-w-[860px] text-left text-sm"><thead className="bg-slate-50 dark:bg-slate-950 text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase"><tr><th className="px-5 py-3">Student</th><th className="px-5 py-3">Course</th><th className="px-5 py-3">Requested</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-800">{rows.map(({ enrollment, student, course }) => <tr key={enrollment.id}><td className="px-5 py-4"><p className="font-semibold">{student!.name}</p><p className="text-slate-500 dark:text-slate-400">{student!.email}</p></td><td className="px-5 py-4"><p className="font-semibold">{course!.code}</p><p className="text-slate-500 dark:text-slate-400">{course!.title}</p></td><td className="px-5 py-4">{new Date(enrollment.createdAt).toLocaleDateString()}</td><td className="px-5 py-4"><StatusBadge status={enrollment.status} /></td><td className="px-5 py-4 text-right">{enrollment.status === "Pending" ? <div className="flex justify-end gap-2"><button className="rounded-lg bg-emerald-50 dark:bg-emerald-950 px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900" onClick={() => update(enrollment, "Approved")}>Approve</button><button className="rounded-lg bg-rose-50 dark:bg-rose-950 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900" onClick={() => update(enrollment, "Rejected")}>Reject</button></div> : <span className="text-xs text-slate-400">Reviewed</span>}</td></tr>)}</tbody></table></div> : <EmptyState icon="clipboard" title="No enrollments found" body="No records match the selected filters." />}</div>;
}

export default function App() {
  const [data, setDataState] = useState<AppData>(() => loadData());
  const [sessionId, setSessionId] = useState<string | null>(() => localStorage.getItem(SESSION_KEY));
  const [page, setPage] = useState<Page>("dashboard");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [viewing, setViewing] = useState<User | null>(null);
  const [filter, setFilter] = useState("");
  const go = (next: Page, nextFilter = "") => { setFilter(nextFilter); setPage(next); window.scrollTo(0, 0); };
  const currentUser = data.users.find((user) => user.id === sessionId) ?? null;
  const setData = (next: AppData) => { setDataState(next); localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); };
  const notify = (message: string, type: "success" | "error" = "success") => { const id = Date.now() + Math.random(); setToasts((items) => [...items.filter((item) => item.message !== message), { id, type, message }]); window.setTimeout(() => setToasts((items) => items.filter((item) => item.id !== id)), 3500); };
  const login = (user: User) => { localStorage.setItem(SESSION_KEY, user.id); setSessionId(user.id); setPage("dashboard"); notify(`Welcome back, ${user.name.split(" ")[0]}!`); };
  const logout = () => { localStorage.removeItem(SESSION_KEY); setSessionId(null); setPage("dashboard"); };
  useEffect(() => { if (sessionId && !currentUser) { localStorage.removeItem(SESSION_KEY); setSessionId(null); } }, [sessionId, currentUser]);
  const title = useMemo(() => currentUser?.role === "admin" ? "Admin portal" : "Student portal", [currentUser]);
  useEffect(() => { document.title = `CampusFlow · ${title}`; }, [title]);

  if (!currentUser) return <><AuthScreen data={data} setData={setData} onLogin={login} notify={notify} /><ToastStack toasts={toasts} /></>;

  const enroll = (course: Course) => { const reason = enrollmentBlockReason(currentUser.id, course, data); if (reason) return notify(reason, "error"); const enrollment: Enrollment = { id: uid("enr"), studentId: currentUser.id, courseId: course.id, status: "Pending", createdAt: new Date().toISOString() }; setData({ ...data, enrollments: [...data.enrollments, enrollment] }); notify(`${course.code} enrollment submitted for approval.`); };
  const drop = (enrollment: Enrollment) => setConfirm({ title: "Drop this course?", message: "The reserved slot and units will be released immediately. This action cannot be undone.", actionLabel: "Drop course", onConfirm: () => { setData({ ...data, enrollments: data.enrollments.map((item) => item.id === enrollment.id ? { ...item, status: "Dropped" } : item) }); setConfirm(null); notify("Course dropped successfully."); } });
  const saveProfile = (user: User) => { setData({ ...data, users: data.users.map((item) => item.id === user.id ? user : item) }); notify("Profile updated."); };
  const saveStudent = (student: User) => { const exists = data.users.some((item) => item.id === student.id); setData({ ...data, users: exists ? data.users.map((item) => item.id === student.id ? student : item) : [...data.users, student] }); notify(exists ? "Student updated." : "Student added."); };
  const removeStudent = (student: User) => setConfirm({ title: "Delete student?", message: `${student.name} and all related enrollments will be permanently removed.`, actionLabel: "Delete student", onConfirm: () => { setData({ ...data, users: data.users.filter((item) => item.id !== student.id), enrollments: data.enrollments.filter((item) => item.studentId !== student.id) }); setConfirm(null); notify("Student and related enrollments deleted."); } });
  const saveCourse = (course: Course): string | null => {
    const existing = data.courses.find((item) => item.id === course.id);
    if (existing) {
      const enrolledStudentIds = [...new Set(data.enrollments.filter((item) => item.courseId === course.id && isActive(item)).map((item) => item.studentId))];
      for (const studentId of enrolledStudentIds) {
        const otherCourses = data.enrollments.filter((item) => item.studentId === studentId && item.courseId !== course.id && isActive(item)).map((item) => data.courses.find((c) => c.id === item.courseId)).filter((item): item is Course => Boolean(item));
        if (otherCourses.reduce((sum, item) => sum + item.units, course.units) > 24) {
          const student = data.users.find((item) => item.id === studentId);
          return `These units would put ${student?.name ?? "an enrolled student"} over the 24-unit limit.`;
        }
        const conflict = otherCourses.find((item) => overlaps(item, course));
        if (conflict) {
          const student = data.users.find((item) => item.id === studentId);
          return `This schedule conflicts with ${conflict.code} for ${student?.name ?? "an enrolled student"}.`;
        }
      }
    }
    setData({ ...data, courses: existing ? data.courses.map((item) => item.id === course.id ? course : item) : [...data.courses, course] }); notify(existing ? "Course updated." : "Course added."); return null;
  };
  const removeCourse = (course: Course) => setConfirm({ title: "Delete course?", message: `${course.code} and all related enrollments will be permanently removed.`, actionLabel: "Delete course", onConfirm: () => { setData({ ...data, courses: data.courses.filter((item) => item.id !== course.id), enrollments: data.enrollments.filter((item) => item.courseId !== course.id) }); setConfirm(null); notify("Course and related enrollments deleted."); } });
  const updateEnrollment = (enrollment: Enrollment, status: EnrollmentStatus) => { setData({ ...data, enrollments: data.enrollments.map((item) => item.id === enrollment.id ? { ...item, status } : item) }); notify(`Enrollment ${status.toLowerCase()}.`); };

  let content: ReactNode;
  if (currentUser.role === "student") {
    if (page === "courses") content = <CourseCatalog user={currentUser} data={data} enroll={enroll} notify={notify} />;
    else if (page === "enrollment") content = <MyEnrollment user={currentUser} data={data} drop={drop} />;
    else if (page === "profile") content = <Profile user={currentUser} data={data} save={saveProfile} />;
    else content = <StudentDashboard user={currentUser} data={data} setPage={setPage} />;
  } else {
    if (page === "students") content = <StudentsAdmin data={data} save={saveStudent} view={setViewing} remove={removeStudent} />;
    else if (page === "courses") content = <CoursesAdmin key={filter} initialFilter={filter} data={data} save={saveCourse} remove={removeCourse} />;
    else if (page === "enrollments") content = <EnrollmentsAdmin key={filter} initialFilter={filter} data={data} update={updateEnrollment} />;
    else if (page === "profile") content = <Profile user={currentUser} data={data} save={saveProfile} />;
    else content = <AdminDashboard data={data} setPage={go} />;
  }
  return <><AppShell user={currentUser} page={page} setPage={go} onLogout={logout}>{content}</AppShell><ToastStack toasts={toasts} />{confirm && <Modal title={confirm.title} onClose={() => setConfirm(null)}><p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{confirm.message}</p><div className="mt-6 flex justify-end gap-3"><button className={buttonSecondary} onClick={() => setConfirm(null)}>Cancel</button><button className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700" onClick={confirm.onConfirm}>{confirm.actionLabel}</button></div></Modal>}{viewing && <Modal title="Student details" onClose={() => setViewing(null)}><div className="flex items-center gap-4"><div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900 text-xl font-bold text-indigo-700 dark:text-indigo-300">{viewing.name.charAt(0)}</div><div><h3 className="text-lg font-bold">{viewing.name}</h3><p className="text-sm text-slate-500 dark:text-slate-400">{viewing.email}</p></div></div><dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 dark:bg-slate-950 p-4 text-sm"><div><dt className="text-slate-500 dark:text-slate-400">Program</dt><dd className="mt-1 font-semibold">{viewing.program}</dd></div><div><dt className="text-slate-500 dark:text-slate-400">Year level</dt><dd className="mt-1 font-semibold">{viewing.yearLevel}</dd></div><div><dt className="text-slate-500 dark:text-slate-400">Active courses</dt><dd className="mt-1 font-semibold">{data.enrollments.filter((item) => item.studentId === viewing.id && isActive(item)).length}</dd></div><div><dt className="text-slate-500 dark:text-slate-400">Student ID</dt><dd className="mt-1 truncate font-semibold">{viewing.id}</dd></div></dl></Modal>}</>;
}

function ToastStack({ toasts }: { toasts: Toast[] }) {
  return <div className="print-hidden fixed top-20 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite">{toasts.map((toast) => <div key={toast.id} className={`flex items-start gap-3 rounded-xl border bg-white dark:bg-slate-900 p-4 shadow-lg ${toast.type === "success" ? "border-emerald-200 dark:border-emerald-700" : "border-rose-200 dark:border-rose-700"}`}><div className={`mt-0.5 rounded-full p-1 ${toast.type === "success" ? "bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300" : "bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300"}`}><Icon name={toast.type === "success" ? "check" : "alert"} className="h-4 w-4" /></div><p className="text-sm font-medium text-slate-700 dark:text-slate-200">{toast.message}</p></div>)}</div>;
}
