import { subDays, format } from "date-fns";

export interface VitalEntry {
  date: string;
  bloodSugar: number;
  systolic: number;
  diastolic: number;
  heartRate: number;
  oxygenLevel: number;
}

export interface PrescriptionNote {
  id: string;
  date: string;
  doctorName: string;
  note: string;
  medications: string[];
}

export interface PatientProfile {
  id: string;
  fullName: string;
  age: number;
  weight: number;
  height: number;
  bloodType: string;
  phone: string;
  email: string;
}

const today = new Date();

export const mockPatient: PatientProfile = {
  id: "p-001",
  fullName: "سارة الراشد",
  age: 45,
  weight: 72,
  height: 165,
  bloodType: "A+",
  phone: "+966 50 123 4567",
  email: "sara.rashid@email.com",
};

export const mockVitals: VitalEntry[] = Array.from({ length: 30 }, (_, i) => {
  const date = subDays(today, 29 - i);
  return {
    date: format(date, "MMM dd"),
    bloodSugar: 90 + Math.round(Math.random() * 80),
    systolic: 110 + Math.round(Math.random() * 40),
    diastolic: 65 + Math.round(Math.random() * 25),
    heartRate: 60 + Math.round(Math.random() * 35),
    oxygenLevel: 94 + Math.round(Math.random() * 6),
  };
});

export const mockPrescriptions: PrescriptionNote[] = [
  {
    id: "rx-001",
    date: format(subDays(today, 2), "yyyy-MM-dd"),
    doctorName: "د. أحمد حسن",
    note: "المريضة تُظهر تحسناً في مستويات سكر الدم. يُنصح بالاستمرار في الأدوية الحالية والحفاظ على نظام غذائي منخفض الكربوهيدرات. المتابعة بعد أسبوعين.",
    medications: ["ميتفورمين 500 مجم - مرتين يومياً", "ليزينوبريل 10 مجم - مرة يومياً"],
  },
  {
    id: "rx-002",
    date: format(subDays(today, 10), "yyyy-MM-dd"),
    doctorName: "د. أحمد حسن",
    note: "الاستشارة الأولية. ضغط الدم مرتفع قليلاً. البدء بالأدوية مع التوصية بتغييرات في نمط الحياة تشمل المشي اليومي وتقليل الملح.",
    medications: ["ميتفورمين 500 مجم - مرتين يومياً", "ليزينوبريل 10 مجم - مرة يومياً", "أسبرين 81 مجم - مرة يومياً"],
  },
];
