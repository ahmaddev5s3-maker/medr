import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Link, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Homepage from "./pages/Homepage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import PatientRecord from "./pages/PatientRecord";
import NotFound from "./pages/NotFound";
import PatientProfile from "./pages/PatientProfile";
import NurseProfile from "./pages/NurseProfile";
import DoctorProfile from "./pages/DoctorProfile";
import Profile from "./pages/patient/Profile";
import LabTests from "./pages/patient/LabTests";
import MedicalNotes from "./pages/patient/MedicalNotes";
import Reports from "./pages/patient/Reports";
import Vitals from "./pages/patient/Vitals";
import Appointments from "./pages/patient/Appointments";
import UserControlPanel from "./pages/UserControlPanel";
import Doctors from "./pages/patient/Doctors";
import NewsTicker from "./components/NewsTicker";

const queryClient = new QueryClient();

const quickLinks = [
  { path: "/", label: "الرئيسية", roles: ["patient", "doctor", "nurse", "admin", null] },
  { path: "/login", label: "تسجيل الدخول", roles: [null] },
  { path: "/register", label: "التسجيل", roles: [null] },
  { path: "/doctor", label: "لوحة الطبيب", roles: ["doctor", "admin"] },
  { path: "/admin", label: "لوحة المشرف", roles: ["admin"] },
  { path: "/patient_profile", label: "الملف الشخصي", roles: ["patient", "doctor", "nurse", "admin"] },
  { path: "/patient/1", label: "سجل المريض", roles: ["doctor", "nurse", "admin"] },
];

const QuickNav = () => {
  const location = useLocation();
  const { user } = useAuth();
  
  const filteredLinks = quickLinks.filter(link => 
    link.roles.includes(user?.role || null)
  );

  if (filteredLinks.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-2 rounded-full border bg-card px-4 py-2 shadow-lg">
      {filteredLinks.map((l) => (
        <Link
          key={l.path}
          to={l.path}
          className={`rounded-full px-3 py-1 text-xs transition-colors ${
            location.pathname === l.path
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          {/* <QuickNav /> */}
          <Routes>
            <Route path="/" element={<Homepage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/doctor" element={<Homepage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/patient_profile" element={<PatientProfile />} />
            <Route path="/nurse_profile" element={<NurseProfile />} />
            <Route path="/doctor_profile" element={<DoctorProfile />} />
            <Route path="/doctor/:id" element={<DoctorProfile />} />
            <Route path="/nurse/:id" element={<NurseProfile />} />
            <Route path="/patient/:id" element={<PatientRecord />} />
            <Route path="/patient/profile" element={<Profile />} />
            <Route path="/patient/profile/:patientId" element={<Profile />} />
            <Route path="/patient/lab-tests" element={<LabTests />} />
            <Route path="/patient/lab-tests/:patientId" element={<LabTests />} />
            <Route path="/patient/medical-notes" element={<MedicalNotes />} />
            <Route path="/patient/medical-notes/:patientId" element={<MedicalNotes />} />
            <Route path="/patient/reports" element={<Reports />} />
            <Route path="/patient/reports/:patientId" element={<Reports />} />
            <Route path="/patient/vitals" element={<Vitals />} />
            <Route path="/patient/vitals/:patientId" element={<Vitals />} />
            <Route path="/patient/appointments" element={<Appointments />} />
            <Route path="/patient/appointments/:patientId" element={<Appointments />} />
            <Route path="/patient/doctors" element={<Doctors />} />
            <Route path="/patient/doctors/:patientId" element={<Doctors />} />
            <Route path="/user-control-panel" element={<UserControlPanel />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
