export type Role = "admin" | "student";
export type EnrollmentStatus = "Pending" | "Approved" | "Rejected" | "Dropped";

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  password: string;
  program?: string;
  yearLevel?: string;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  units: number;
  instructor: string;
  days: string[];
  startTime: string;
  endTime: string;
  capacity: number;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  status: EnrollmentStatus;
  createdAt: string;
}

export interface AppData {
  users: User[];
  courses: Course[];
  enrollments: Enrollment[];
}

export const ACTIVE_STATUSES: EnrollmentStatus[] = ["Pending", "Approved"];
export const STORAGE_KEY = "campus-enrollment-data-v1";
export const SESSION_KEY = "campus-enrollment-session-v1";

const users: User[] = [
  { id: "admin-1", role: "admin", name: "Morgan Reyes", email: "admin@school.edu", password: "admin123" },
  { id: "student-1", role: "student", name: "Alex Rivera", email: "student@school.edu", password: "student123", program: "BS Computer Science", yearLevel: "2nd Year" },
  { id: "student-2", role: "student", name: "Jamie Santos", email: "jamie@school.edu", password: "welcome123", program: "BS Information Technology", yearLevel: "3rd Year" },
  { id: "student-3", role: "student", name: "Taylor Cruz", email: "taylor@school.edu", password: "welcome123", program: "BS Business Administration", yearLevel: "1st Year" },
  { id: "student-4", role: "student", name: "Casey Lim", email: "casey@school.edu", password: "welcome123", program: "BS Psychology", yearLevel: "4th Year" },
  { id: "student-5", role: "student", name: "Jordan Lee", email: "jordan@school.edu", password: "welcome123", program: "BS Computer Science", yearLevel: "1st Year" },
];

const courses: Course[] = [
  { id: "course-1", code: "CS201", title: "Data Structures", units: 3, instructor: "Dr. Elena Park", days: ["Mon", "Wed"], startTime: "09:00", endTime: "10:30", capacity: 30 },
  { id: "course-2", code: "MATH210", title: "Discrete Mathematics", units: 3, instructor: "Prof. David Chen", days: ["Mon", "Wed"], startTime: "10:00", endTime: "11:30", capacity: 25 },
  { id: "course-3", code: "ENG102", title: "Academic Writing", units: 3, instructor: "Prof. Maya Torres", days: ["Tue", "Thu"], startTime: "08:30", endTime: "10:00", capacity: 25 },
  { id: "course-4", code: "IT220", title: "Web Development", units: 3, instructor: "Engr. Noah Garcia", days: ["Tue", "Thu"], startTime: "10:30", endTime: "12:00", capacity: 20 },
  { id: "course-5", code: "HIST101", title: "World History", units: 3, instructor: "Dr. Sofia Ramos", days: ["Mon", "Wed"], startTime: "13:00", endTime: "14:30", capacity: 35 },
  { id: "course-6", code: "PSY101", title: "Introduction to Psychology", units: 3, instructor: "Dr. Liam Flores", days: ["Tue", "Thu"], startTime: "13:00", endTime: "14:30", capacity: 30 },
  { id: "course-7", code: "PE104", title: "Fitness and Wellness", units: 2, instructor: "Coach Sam Cruz", days: ["Fri"], startTime: "09:00", endTime: "11:00", capacity: 1 },
  { id: "course-8", code: "SCI105", title: "Environmental Science", units: 3, instructor: "Dr. Ava Mendoza", days: ["Fri"], startTime: "13:00", endTime: "16:00", capacity: 24 },
];

const enrollments: Enrollment[] = [
  { id: "enr-1", studentId: "student-1", courseId: "course-1", status: "Approved", createdAt: "2025-06-02T08:15:00.000Z" },
  { id: "enr-2", studentId: "student-2", courseId: "course-2", status: "Pending", createdAt: "2025-06-03T09:30:00.000Z" },
  { id: "enr-3", studentId: "student-3", courseId: "course-3", status: "Approved", createdAt: "2025-06-01T11:00:00.000Z" },
  { id: "enr-4", studentId: "student-4", courseId: "course-6", status: "Pending", createdAt: "2025-06-04T13:20:00.000Z" },
  { id: "enr-5", studentId: "student-5", courseId: "course-7", status: "Approved", createdAt: "2025-06-02T14:10:00.000Z" },
  { id: "enr-6", studentId: "student-2", courseId: "course-4", status: "Approved", createdAt: "2025-06-01T10:00:00.000Z" },
];

export function sampleData(): AppData {
  return JSON.parse(JSON.stringify({ users, courses, enrollments })) as AppData;
}

function validData(value: unknown): value is AppData {
  if (!value || typeof value !== "object") return false;
  const data = value as AppData;
  return Array.isArray(data.users) && Array.isArray(data.courses) && Array.isArray(data.enrollments);
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return sampleData();
    const parsed: unknown = JSON.parse(raw);
    return validData(parsed) ? parsed : sampleData();
  } catch {
    return sampleData();
  }
}

export function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function isActive(enrollment: Enrollment) {
  return ACTIVE_STATUSES.includes(enrollment.status);
}

export function overlaps(a: Course, b: Course) {
  const sameDay = a.days.some((day) => b.days.includes(day));
  return sameDay && a.startTime < b.endTime && b.startTime < a.endTime;
}

export function formatTime(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(
    new Date(2025, 0, 1, hour, minute),
  );
}

export function slotsUsed(courseId: string, allEnrollments: Enrollment[]) {
  return allEnrollments.filter((enrollment) => enrollment.courseId === courseId && isActive(enrollment)).length;
}

export function enrollmentBlockReason(
  studentId: string,
  course: Course,
  data: AppData,
): string | null {
  const active = data.enrollments.filter((enrollment) => enrollment.studentId === studentId && isActive(enrollment));
  if (active.some((enrollment) => enrollment.courseId === course.id)) {
    return "You already have an active enrollment for this course.";
  }
  if (slotsUsed(course.id, data.enrollments) >= course.capacity) {
    return `${course.code} has reached its student limit (${course.capacity} of ${course.capacity} slots taken). Please choose another course or check again later.`;
  }
  const activeCourses = active
    .map((enrollment) => data.courses.find((item) => item.id === enrollment.courseId))
    .filter((item): item is Course => Boolean(item));
  const conflict = activeCourses.find((item) => overlaps(item, course));
  if (conflict) {
    return `${course.code} overlaps with your class ${conflict.code} (${conflict.days.join("/")} ${formatTime(conflict.startTime)}–${formatTime(conflict.endTime)}).`;
  }
  const totalUnits = activeCourses.reduce((sum, item) => sum + item.units, 0);
  if (totalUnits + course.units > 24) {
    return `Adding ${course.code} would exceed the 24-unit limit. You currently have ${totalUnits} units.`;
  }
  return null;
}
