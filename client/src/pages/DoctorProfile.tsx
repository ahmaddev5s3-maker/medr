import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  User,
  Phone,
  Mail,
  Calendar,
  Activity,
  FileText,
  Plus,
  Edit,
  Save,
  Stethoscope,
  Heart,
  UserCheck,
  Users,
  Clock,
  Award,
  AlertCircle,
  Printer,
  Check,
  X,
  ArrowLeft,
  Home
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { authAPI, doctorAPI, patientAPI, appointmentsAPI } from "@/services/api";
import Navbar from "@/components/Navbar";
import PrintablePatientData from "@/components/PrintablePatientData";
import { getDiseasesForSpecialization } from "@/data/specializationDiseases";

// All available chronic diseases
const ALL_DISEASES = [
  { value: "none", label: "لا يوجد" },
  { value: "diabetes", label: "السكري" },
  { value: "hypertension", label: "ضغط الدم المرتفع" },
  { value: "heart_disease", label: "أمراض القلب" },
  { value: "heart_failure", label: "قصور القلب" },
  { value: "arrhythmia", label: "اضطراب النبض" },
  { value: "coronary_artery_disease", label: "تصلب الشرايين" },
  { value: "angina", label: "الذبحة الصدرية" },
  { value: "myocardial_infarction", label: "احتشاء عضلة القلب" },
  { value: "asthma", label: "الربو" },
  { value: "copd", label: "الانسداد الرئوي المزمن (COPD)" },
  { value: "pulmonary_fibrosis", label: "تليف الرئة" },
  { value: "sleep_apnea", label: "توقف التنفس أثناء النوم" },
  { value: "epilepsy", label: "الصرع" },
  { value: "stroke", label: "الجلطة الدماغية" },
  { value: "migraine", label: "الصداع النصفي" },
  { value: "parkinsons", label: "مرض باركنسون" },
  { value: "multiple_sclerosis", label: "التصلب المتعدد" },
  { value: "alzheimers", label: "مرض الزهايمر" },
  { value: "thyroid_disorder", label: "اضطرابات الغدة الدرقية" },
  { value: "hypothyroidism", label: "قصور الغدة الدرقية" },
  { value: "hyperthyroidism", label: "فرط نشاط الغدة الدرقية" },
  { value: "obesity", label: "السمنة" },
  { value: "metabolic_syndrome", label: "متلازمة التمثيل الغذائي" },
  { value: "liver_disease", label: "أمراض الكبد" },
  { value: "hepatitis", label: "التهاب الكبد" },
  { value: "cirrhosis", label: "تليف الكبد" },
  { value: "ibs", label: "متلازمة القولون العصبي" },
  { value: "crohns", label: "مرض كرون" },
  { value: "ulcerative_colitis", label: "التهاب القولون التقرحي" },
  { value: "gerd", label: "ارتجاع المريء" },
  { value: "gastritis", label: "التهاب المعدة" },
  { value: "peptic_ulcer", label: "قرحة المعدة" },
  { value: "kidney_disease", label: "أمراض الكلى" },
  { value: "chronic_kidney_disease", label: "الفشل الكلوي المزمن" },
  { value: "kidney_stones", label: "حصوات الكلى" },
  { value: "nephrotic_syndrome", label: "متلازمة النفروز" },
  { value: "arthritis", label: "التهاب المفاصل" },
  { value: "rheumatoid_arthritis", label: "التهاب المفاصل الروماتويدي" },
  { value: "osteoarthritis", label: "خشونة المفاصل" },
  { value: "lupus", label: "الذئبة الحمامية" },
  { value: "gout", label: "النقرس" },
  { value: "fibromyalgia", label: "الألم العضلي الليفي" },
  { value: "anemia", label: "فقر الدم" },
  { value: "sickle_cell", label: "فقر الدم المنجلي" },
  { value: "thalassemia", label: "الثلاسيميا" },
  { value: "hemophilia", label: "الناعور" },
  { value: "leukemia", label: "سرطان الدم" },
  { value: "psoriasis", label: "الصدفية" },
  { value: "eczema", label: "الأكزيما" },
  { value: "vitiligo", label: "البهاق" },
  { value: "acne", label: "حب الشباب" },
  { value: "cancer", label: "السرطان" },
  { value: "breast_cancer", label: "سرطان الثدي" },
  { value: "lung_cancer", label: "سرطان الرئة" },
  { value: "colon_cancer", label: "سرطان القولون" },
  { value: "prostate_cancer", label: "سرطان البروستاتا" },
  { value: "depression", label: "الاكتئاب" },
  { value: "anxiety", label: "القلق" },
  { value: "bipolar_disorder", label: "اضطراب ثنائي القطب" },
  { value: "schizophrenia", label: "الفصام" },
  { value: "ocd", label: "الوسواس القهري" },
  { value: "glaucoma", label: "الجلوكوما" },
  { value: "cataract", label: "إعتام عدسة العين" },
  { value: "diabetic_retinopathy", label: "اعتلال الشبكية السكري" },
  { value: "macular_degeneration", label: "تنكس البقعة الصفراء" },
  { value: "sinusitis", label: "التهاب الجيوب الأنفية" },
  { value: "allergic_rhinitis", label: "التهاب الأنف التحسسي" },
  { value: "tonsillitis", label: "التهاب اللوزتين" },
  { value: "vertigo", label: "الدوخة" },
  { value: "pcos", label: "متلازمة تكيس المبايض" },
  { value: "endometriosis", label: "التهاب بطانة الرحم" },
  { value: "fibroids", label: "الأورام الليفية الرحمية" },
  { value: "menopause", label: "سن اليأس" },
  { value: "osteoporosis", label: "هشاشة العظام" },
  { value: "scoliosis", label: "الجنف" },
  { value: "herniated_disc", label: "انزلاق غضروفي" },
  { value: "hepatitis_b", label: "التهاب الكبد ب" },
  { value: "hepatitis_c", label: "التهاب الكبد ج" },
  { value: "hiv", label: "فيروس نقص المناعة" },
  { value: "tuberculosis", label: "السل" },
  { value: "autoimmune_disease", label: "أمراض المناعة الذاتية" },
  { value: "cystic_fibrosis", label: "التليف الكيسي" },
  { value: "other", label: "أخرى" }
];

interface DoctorProfile {
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  profileData?: {
    medicalId?: string;
    specialization?: string;
    certifications?: string;
    gender?: string;
  };
  patientCount?: number;
  upcomingDeadlines?: Array<{
    id: number;
    title: string;
    date: string;
    type: string;
  }>;
  patientAssignments?: Array<{
    assignmentId: number;
    patientId: number;
    patientName: string;
    status: string;
  }>;
}

interface MedicalNote {
  noteId: number;
  patientId?: number;
  patientName?: string;
  content: string;
  createdBy: string;
  createdAt: string;
  role: string;
}

interface MedicalIntegration {
  id: number;
  patientId?: number;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  patientName?: string;
}

interface PatientOption {
  id: number;
  name: string;
  email: string;
}

const DoctorProfile = () => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [patients, setPatients] = useState<PatientOption[]>([]);
  const [medicalNotes, setMedicalNotes] = useState<MedicalNote[]>([]);
  const [medicalIntegrations, setMedicalIntegrations] = useState<MedicalIntegration[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [printDialogOpen, setPrintDialogOpen] = useState(false);
  const [selectedPatientForPrint, setSelectedPatientForPrint] = useState<any>(null);
  const [patientDataForPrint, setPatientDataForPrint] = useState<any>(null);
  const [appointmentTimeDialogOpen, setAppointmentTimeDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [confirmedTime, setConfirmedTime] = useState("");

  // Form states
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    medicalId: "",
    specialization: "",
    certifications: "",
    gender: ""
  });

  const [newNote, setNewNote] = useState({
    patientId: "",
    content: ""
  });

  const [newIntegration, setNewIntegration] = useState({
    title: "",
    description: "",
    patientId: "",
    patientName: "",
    status: "pending"
  });

  const [specializationDiseases, setSpecializationDiseases] = useState<{ value: string; label: string }[]>([]);
  const [isEditingDiseases, setIsEditingDiseases] = useState(false);
  const [availableDiseases, setAvailableDiseases] = useState<{ value: string; label: string }[]>([]);

  useEffect(() => {
    if (isAuthLoading) {
      return;
    }

    if (user?.role === "patient") {
      toast({
        title: "تم رفض الوصول",
        description: "لا يمكنك عرض ملفات المستخدمين الآخرين. يمكنك فقط عرض ملفك الشخصي.",
        variant: "destructive",
      });
      navigate("/patient_profile", { replace: true });
      return;
    }

    const resolvedDoctorId = id ? parseInt(id, 10) : user?.userId;

    if (!resolvedDoctorId || Number.isNaN(resolvedDoctorId)) {
      setIsLoading(false);
      return;
    }

    fetchDoctorData(resolvedDoctorId);
  }, [id, user?.role, user?.userId, isAuthLoading, navigate]);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const users = await authAPI.getAllUsers();
        setPatients(users.patients || []);
      } catch (error) {
        console.error('Error fetching patients list:', error);
      }
    };

    if (!isAuthLoading) {
      fetchPatients();
    }
  }, [isAuthLoading]);

  const fetchDoctorData = async (doctorId: number) => {
    try {
      setIsLoading(true);
      console.log('Fetching doctor data for ID:', doctorId);
      
      const doctorData = await doctorAPI.getProfile(doctorId);
      console.log('Received doctor data:', doctorData);

      setDoctor(doctorData);

      // Fetch additional data
      const notesData = await doctorAPI.getMedicalNotes(doctorId);
      setMedicalNotes(notesData);

      const integrationsData = await doctorAPI.getMedicalIntegrations(doctorId);
      setMedicalIntegrations(integrationsData);

      // Fetch appointments
      const appointmentsData = await appointmentsAPI.getDoctorAppointments(doctorId);
      setAppointments(appointmentsData);

      if (doctorData) {
        setProfileForm({
          fullName: doctorData.fullName || "",
          email: doctorData.email || "",
          phone: doctorData.phone || "",
          medicalId: doctorData.profileData?.medicalId || "",
          specialization: doctorData.profileData?.specialization || "",
          certifications: doctorData.profileData?.certifications || "",
          gender: doctorData.profileData?.gender || ""
        });

        // Fetch diseases for this specialization from database
        if (doctorData.profileData?.specialization) {
          try {
            const diseases = await doctorAPI.getDiseasesForSpecialization(doctorData.profileData.specialization);
            setSpecializationDiseases(diseases);
          } catch (error) {
            console.error('Error fetching diseases for specialization:', error);
            // Fallback to local data if API fails
            setSpecializationDiseases(getDiseasesForSpecialization(doctorData.profileData.specialization));
          }
        }
      }
    } catch (error) {
      console.error('Error fetching doctor data:', error);
      toast({
        title: "خطأ",
        description: "فشل تحميل ملف الطبيب",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      const doctorId = id ? parseInt(id, 10) : user?.userId;
      if (!doctorId || Number.isNaN(doctorId)) {
        return;
      }

      await doctorAPI.updateProfile(doctorId, profileForm);

      // Refresh doctor data
      await fetchDoctorData(doctorId);
      setIsEditing(false);

      toast({
        title: "تم التحديث",
        description: "تم تحديث الملف الشخصي بنجاح"
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "خطأ",
        description: "فشل تحديث الملف الشخصي",
        variant: "destructive"
      });
    }
  };

  const handleSaveDiseases = async () => {
    try {
      const doctorId = id ? parseInt(id, 10) : user?.userId;
      if (!doctorId || Number.isNaN(doctorId)) {
        return;
      }

      await doctorAPI.updateDiseasesForSpecialization(profileForm.specialization, specializationDiseases);
      
      setIsEditingDiseases(false);
      
      toast({
        title: "تم التحديث",
        description: "تم تحديث الأمراض المعالجة بنجاح"
      });
    } catch (error) {
      console.error('Error updating diseases:', error);
      toast({
        title: "خطأ",
        description: "فشل تحديث الأمراض المعالجة",
        variant: "destructive"
      });
    }
  };

  const toggleDisease = (disease: { value: string; label: string }) => {
    const exists = specializationDiseases.some(d => d.value === disease.value);
    if (exists) {
      setSpecializationDiseases(specializationDiseases.filter(d => d.value !== disease.value));
    } else {
      setSpecializationDiseases([...specializationDiseases, disease]);
    }
  };

  const handleAddMedicalNote = async () => {
    if (!newNote.content.trim() || !newNote.patientId) return;

    try {
      const doctorId = id ? parseInt(id, 10) : user?.userId;
      if (!doctorId || Number.isNaN(doctorId)) {
        throw new Error('Doctor ID is missing');
      }

      console.log('Adding medical note for doctor ID:', doctorId);
      
      await doctorAPI.addMedicalNote(doctorId, {
        content: newNote.content,
        patientId: parseInt(newNote.patientId, 10)
      });

      // Refresh medical notes
      const updatedNotes = await doctorAPI.getMedicalNotes(doctorId);
      setMedicalNotes(updatedNotes);
      setNewNote({ patientId: "", content: "" });

      toast({
        title: "نجاح",
        description: "تمت إضافة الملاحظة الطبية بنجاح"
      });
    } catch (error) {
      console.error('Error adding medical note:', error);
      toast({
        title: "خطأ",
        description: "فشلت إضافة الملاحظة الطبية",
        variant: "destructive"
      });
    }
  };

  const handleAddMedicalIntegration = async () => {
    if (!newIntegration.title.trim() || !newIntegration.description.trim() || !newIntegration.patientId) return;

    try {
      const doctorId = id ? parseInt(id, 10) : user?.userId;
      if (!doctorId || Number.isNaN(doctorId)) {
        throw new Error('Doctor ID is missing');
      }

      console.log('Adding medical integration for doctor ID:', doctorId);
      
      const selectedPatient = patients.find(
        (patient) => patient.id === parseInt(newIntegration.patientId, 10)
      );

      await doctorAPI.addMedicalIntegration(doctorId, {
        title: newIntegration.title,
        description: newIntegration.description,
        patientId: parseInt(newIntegration.patientId, 10),
        patientName: selectedPatient?.name || newIntegration.patientName,
        status: newIntegration.status
      });

      // Refresh medical integrations
      const updatedIntegrations = await doctorAPI.getMedicalIntegrations(doctorId);
      setMedicalIntegrations(updatedIntegrations);
      setNewIntegration({ title: "", description: "", patientId: "", patientName: "", status: "pending" });

      toast({
        title: "نجاح",
        description: "تمت إضافة التكامل الطبي بنجاح"
      });
    } catch (error) {
      console.error('Error adding medical integration:', error);
      toast({
        title: "خطأ",
        description: "فشلت إضافة التكامل الطبي",
        variant: "destructive"
      });
    }
  };

  const handlePrintPatientData = async (patientId: number) => {
    try {
      const patientData = await patientAPI.getProfile(patientId);
      const labTests = await patientAPI.getLabTests(patientId);
      const notes = await patientAPI.getNotes(patientId);
      const reports = await patientAPI.getReports(patientId);
      const vitals = await patientAPI.getVitals(patientId);
      
      setPatientDataForPrint({
        patient: patientData,
        labTests,
        medicalNotes: notes,
        medicalReports: reports,
        vitalSigns: Array.isArray(vitals) ? vitals : [],
        printedBy: user?.fullName || 'غير معروف',
        printedDate: new Date().toISOString()
      });
      setSelectedPatientForPrint(patients.find(p => p.id === patientId));
      setPrintDialogOpen(true);
    } catch (error) {
      console.error('Error fetching patient data for print:', error);
      toast({
        title: "خطأ",
        description: "فشل تحميل بيانات المريض للطباعة",
        variant: "destructive"
      });
    }
  };

  const handlePrint = () => {
    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast({
        title: "خطأ",
        description: "فشل فتح نافذة الطباعة",
        variant: "destructive"
      });
      return;
    }

    // Get the printable content
    const printableContent = document.querySelector('.printable-content');
    if (!printableContent) {
      printWindow.close();
      return;
    }

    // Write the content to the new window with full styling
    printWindow.document.write(`
      <!DOCTYPE html>
      <html dir="rtl">
      <head>
        <meta charset="UTF-8">
        <title>طباعة بيانات المريض</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            padding: 20px;
            background: white;
            color: #1f2937;
            line-height: 1.5;
          }
          .p-8 {
            padding: 2rem;
          }
          .bg-white {
            background-color: white;
          }
          .text-black {
            color: black;
          }
          .max-w-4xl {
            max-width: 56rem;
            margin: 0 auto;
          }
          .text-center {
            text-align: center;
          }
          .mb-8 {
            margin-bottom: 2rem;
          }
          .border-b-2 {
            border-bottom-width: 2px;
          }
          .border-gray-300 {
            border-color: #d1d5db;
          }
          .pb-4 {
            padding-bottom: 1rem;
          }
          .text-3xl {
            font-size: 1.875rem;
            line-height: 2.25rem;
          }
          .font-bold {
            font-weight: 700;
          }
          .mb-2 {
            margin-bottom: 0.5rem;
          }
          .text-xl {
            font-size: 1.25rem;
            line-height: 1.75rem;
          }
          .font-semibold {
            font-weight: 600;
          }
          .mb-1 {
            margin-bottom: 0.25rem;
          }
          .text-sm {
            font-size: 0.875rem;
            line-height: 1.25rem;
          }
          .text-gray-600 {
            color: #4b5563;
          }
          .mb-6 {
            margin-bottom: 1.5rem;
          }
          .border-2 {
            border-width: 2px;
          }
          .card, [class*="Card"] {
            border: 2px solid #d1d5db;
            border-radius: 0.5rem;
            margin-bottom: 1.5rem;
            page-break-inside: avoid;
            background: white;
          }
          .bg-gray-100 {
            background-color: #f3f4f6;
          }
          .border-b {
            border-bottom-width: 1px;
          }
          .p-4 {
            padding: 1rem;
          }
          .text-lg {
            font-size: 1.125rem;
            line-height: 1.75rem;
          }
          .flex {
            display: flex;
          }
          .items-center {
            align-items: center;
          }
          .ml-2 {
            margin-left: 0.5rem;
          }
          .h-5 {
            height: 1.25rem;
          }
          .w-5 {
            width: 1.25rem;
          }
          .grid {
            display: grid;
          }
          .grid-cols-2 {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .gap-4 {
            gap: 1rem;
          }
          .items-start {
            align-items: flex-start;
          }
          .min-w-\\[120px\\] {
            min-width: 120px;
          }
          .space-y-4 > * + * {
            margin-top: 1rem;
          }
          .bg-gray-50 {
            background-color: #f9fafb;
          }
          .rounded {
            border-radius: 0.25rem;
          }
          .border {
            border-width: 1px;
          }
          .border-gray-200 {
            border-color: #e5e7eb;
          }
          .mb-4 {
            margin-bottom: 1rem;
          }
          .pt-4 {
            padding-top: 1rem;
          }
          .border-t {
            border-top-width: 1px;
          }
          .last-mb-0:last-child {
            margin-bottom: 0;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 1rem;
          }
          th, td {
            border: 1px solid #e5e7eb;
            padding: 0.75rem;
            text-align: right;
          }
          th {
            background-color: #f3f4f6;
            font-weight: 600;
          }
          .badge {
            display: inline-block;
            padding: 0.25rem 0.5rem;
            border: 1px solid #d1d5db;
            border-radius: 0.25rem;
            font-size: 0.875rem;
          }
          .h-8 {
            height: 2rem;
          }
          .relative {
            position: relative;
          }
          .overflow-hidden {
            overflow: hidden;
          }
          .absolute {
            position: absolute;
          }
          .bottom-0 {
            bottom: 0;
          }
          .hover-bg-blue-600:hover {
            background-color: #2563eb;
          }
          .hover-bg-red-600:hover {
            background-color: #dc2626;
          }
          .hover-bg-orange-600:hover {
            background-color: #ea580c;
          }
          .hover-bg-green-600:hover {
            background-color: #16a34a;
          }
          .transition-colors {
            transition-property: color, background-color, border-color;
            transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
            transition-duration: 150ms;
          }
          @media print {
            body {
              padding: 0;
            }
            .card, [class*="Card"] {
              break-inside: avoid;
              page-break-inside: avoid;
            }
          }
        </style>
      </head>
      <body>
        ${printableContent.innerHTML}
      </body>
      </html>
    `);

    printWindow.document.close();
    
    // Wait for the content to load, then print
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const handleAcceptAppointment = async (appointment: any) => {
    setSelectedAppointment(appointment);
    setAppointmentTimeDialogOpen(true);
  };

  const handleRejectAppointment = async (appointmentId: number) => {
    try {
      await appointmentsAPI.rejectAppointment(appointmentId);
      
      // Update local state
      setAppointments(appointments.map(apt => 
        apt.id === appointmentId ? { ...apt, status: 'rejected' } : apt
      ));
      
      toast({
        title: "تم رفض الموعد",
        description: "تم رفض طلب الموعد بنجاح",
      });
    } catch (error) {
      console.error('Error rejecting appointment:', error);
      toast({
        title: "خطأ",
        description: "فشل رفض الموعد",
        variant: "destructive",
      });
    }
  };

  const handleCancelAppointment = async (appointmentId: number) => {
    try {
      await appointmentsAPI.cancelAppointment(appointmentId);
      
      // Update local state
      setAppointments(appointments.map(apt => 
        apt.id === appointmentId ? { ...apt, status: 'canceled' } : apt
      ));
      
      toast({
        title: "تم إلغاء الموعد",
        description: "تم إلغاء الموعد بنجاح",
      });
    } catch (error) {
      console.error('Error canceling appointment:', error);
      toast({
        title: "خطأ",
        description: "فشل إلغاء الموعد",
        variant: "destructive",
      });
    }
  };

  const handleEditTime = async (appointment: any) => {
    setSelectedAppointment(appointment);
    setConfirmedTime(appointment.confirmedTime || "");
    setAppointmentTimeDialogOpen(true);
  };

  const handleConfirmAppointmentTime = async () => {
    if (!confirmedTime) {
      toast({
        title: "خطأ",
        description: "يرجى تحديد وقت الموعد",
        variant: "destructive",
      });
      return;
    }

    try {
      const confirmedDate = selectedAppointment.requestedDate || selectedAppointment.confirmedDate || null;

      console.log('Sending appointment confirmation:', {
        appointmentId: selectedAppointment.id,
        confirmedTime,
        confirmedDate
      });

      await appointmentsAPI.acceptAppointment(
        selectedAppointment.id,
        confirmedTime,
        confirmedDate
      );

      // Update local state
      setAppointments(appointments.map(apt =>
        apt.id === selectedAppointment.id 
          ? { ...apt, status: 'confirmed', confirmedTime, confirmedDate }
          : apt
      ));

      toast({
        title: selectedAppointment?.status === 'confirmed' ? "تم تعديل وقت الموعد" : "تم تأكيد الموعد",
        description: `تم ${selectedAppointment?.status === 'confirmed' ? 'تعديل' : 'تأكيد'} الموعد في ${selectedAppointment.confirmedDate || selectedAppointment.requestedDate} الساعة ${confirmedTime}`,
      });

      setAppointmentTimeDialogOpen(false);
      setSelectedAppointment(null);
      setConfirmedTime("");
    } catch (error: any) {
      console.error('Error confirming appointment:', error);
      console.error('Error response:', error.response?.data);
      toast({
        title: "خطأ",
        description: error.response?.data?.error || "فشل تأكيد الموعد",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
          <div className="text-center">جارٍ تحميل ملف الطبيب...</div>
        </div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
          <div className="text-center">الطبيب غير موجود</div>
        </div>
      </div>
    );
  }

  const canEditProfile = user?.userId === doctor.userId || user?.role === 'admin';
  const canAddNotes = user?.role === 'doctor' || user?.role === 'admin';
  const canAddIntegrations = user?.role === 'doctor' || user?.role === 'admin';

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-card border-r min-h-screen p-4 hidden lg:block">
          <div className="space-y-4">
            <div className="flex items-center space-x-3 p-3 rounded-lg bg-primary/10">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Stethoscope className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <p className="font-semibold text-sm">{doctor.fullName}</p>
                <p className="text-xs text-muted-foreground">طبيب</p>
              </div>
            </div>

            <nav className="space-y-2">
              <Link to="/">
                <button className="w-full flex items-center space-x-3 p-3 rounded-lg transition-colors hover:bg-muted">
                  <Home className="h-4 w-4" />
                  <span className="text-sm">الرئيسية</span>
                </button>
              </Link>
              <button
                onClick={() => setActiveTab('profile')}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                  activeTab === 'profile' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                }`}
              >
                <User className="h-4 w-4" />
                <span className="text-sm">الملف الشخصي</span>
              </button>
              {/* <button
                onClick={() => setActiveTab('deadlines')}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                  activeTab === 'deadlines' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                }`}
              >
                <Clock className="h-4 w-4" />
                <span className="text-sm">المواعيد النهائية</span>
              </button> */}
              <button
                onClick={() => setActiveTab('medical')}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                  activeTab === 'medical' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                }`}
              >
                <Activity className="h-4 w-4" />
                <span className="text-sm">طبي</span>
              </button>
              <button
                onClick={() => setActiveTab('patients')}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                  activeTab === 'patients' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                }`}
              >
                <Users className="h-4 w-4" />
                <span className="text-sm">المرضى</span>
              </button>
              <button
                onClick={() => setActiveTab('appointments')}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                  activeTab === 'appointments' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                }`}
              >
                <Calendar className="h-4 w-4" />
                <span className="text-sm">المواعيد</span>
              </button>
            </nav>

            {canEditProfile && (
              <Button
                onClick={() => setIsEditing(!isEditing)}
                variant={isEditing ? "outline" : "default"}
                className="w-full"
              >
                {isEditing ? (
                  <>
                    <User className="h-4 w-4 mr-2" />
                    إلغاء
                  </>
                ) : (
                  <>
                    <Edit className="h-4 w-4 mr-2" />
                    تعديل الملف
                  </>
                )}
              </Button>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Mobile Header */}
            <div className="flex items-center justify-between lg:hidden">
              <div className="flex items-center space-x-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    navigate("/");
                    setTimeout(() => {
                      const element = document.getElementById('user-control-panel');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }, 100);
                  }}
                  className="mr-2"
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                  <Stethoscope className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold">{doctor.fullName}</h1>
                  <p className="text-muted-foreground">ملف الطبيب</p>
                </div>
              </div>
            </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-primary/10">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20">
                <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">إجمالي المرضى</CardTitle>
                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">{doctor.patientCount || 0}</div>
                <p className="text-xs text-muted-foreground">المرضى المكلّفون حالياً</p>
              </CardContent>
            </Card>

            <Card className="shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-primary/10">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20">
                <CardTitle className="text-sm font-medium text-orange-700 dark:text-orange-300">المواعيد النهائية القادمة</CardTitle>
                <Clock className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-900 dark:text-orange-100">{doctor.upcomingDeadlines?.length || 0}</div>
                <p className="text-xs text-muted-foreground">مهام تحتاج إلى متابعة</p>
              </CardContent>
            </Card>

            <Card className="shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-primary/10">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20">
                <CardTitle className="text-sm font-medium text-purple-700 dark:text-purple-300">التخصص</CardTitle>
                <Award className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </CardHeader>
              <CardContent>
                <div className="text-lg font-semibold text-purple-900 dark:text-purple-100">{doctor.profileData?.specialization || "غير محدد"}</div>
                <p className="text-xs text-muted-foreground">التخصص الطبي</p>
              </CardContent>
            </Card>

            {doctor.profileData?.specialization && (
              <Card className="shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-primary/10">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20">
                  <CardTitle className="text-sm font-medium text-green-700 dark:text-green-300">الأمراض المعالجة</CardTitle>
                  <Heart className="h-4 w-4 text-green-600 dark:text-green-400" />
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {getDiseasesForSpecialization(doctor.profileData.specialization).map((disease) => (
                      <Badge key={disease.value} variant="secondary" className="text-xs">
                        {disease.label}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">الأمراض التي يمكن لهذا التخصص علاجها</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Tab Content */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Basic Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <User className="h-5 w-5 mr-2" />
                      المعلومات الأساسية
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullName">الاسم الكامل</Label>
                        <Input
                          id="fullName"
                          value={profileForm.fullName}
                          onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                          disabled={!isEditing}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">البريد الإلكتروني</Label>
                        <Input
                          id="email"
                          type="email"
                          value={profileForm.email}
                          onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                          disabled={!isEditing}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">رقم الهاتف</Label>
                      <Input
                        id="phone"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        disabled={!isEditing}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Professional Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Award className="h-5 w-5 mr-2" />
                      المعلومات المهنية
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="medicalId">الترخيص الطبي</Label>
                      <Input
                        id="medicalId"
                        value={profileForm.medicalId}
                        onChange={(e) => setProfileForm({ ...profileForm, medicalId: e.target.value })}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="specialization">التخصص</Label>
                      <Select
                        value={profileForm.specialization}
                        onValueChange={(value) => setProfileForm({ ...profileForm, specialization: value })}
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر التخصص" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="أمراض القلب">أمراض القلب</SelectItem>
                          <SelectItem value="الغدد الصماء">الغدد الصماء</SelectItem>
                          <SelectItem value="الجهاز الهضمي">الجهاز الهضمي</SelectItem>
                          <SelectItem value="الجهاز التنفسي">الجهاز التنفسي</SelectItem>
                          <SelectItem value="الأعصاب">الأعصاب</SelectItem>
                          <SelectItem value="الجراحة العامة">الجراحة العامة</SelectItem>
                          <SelectItem value="طب الأطفال">طب الأطفال</SelectItem>
                          <SelectItem value="النساء والتوليد">النساء والتوليد</SelectItem>
                          <SelectItem value="العظام">العظام</SelectItem>
                          <SelectItem value="الجلدية">الجلدية</SelectItem>
                          <SelectItem value="العيون">العيون</SelectItem>
                          <SelectItem value="الأذن والأنف والحنجرة">الأذن والأنف والحنجرة</SelectItem>
                          <SelectItem value="الطب النفسي">الطب النفسي</SelectItem>
                          <SelectItem value="الكلى">الكلى</SelectItem>
                          <SelectItem value="الأورام">الأورام</SelectItem>
                          <SelectItem value="الطب الباطني">الطب الباطني</SelectItem>
                          <SelectItem value="الطب العام">الطب العام</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gender">الجنس</Label>
                      <Select
                        value={profileForm.gender}
                        onValueChange={(value) => setProfileForm({ ...profileForm, gender: value })}
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر الجنس" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Male">ذكر</SelectItem>
                          <SelectItem value="Female">أنثى</SelectItem>
                          <SelectItem value="Other">أخرى</SelectItem>
                          <SelectItem value="Not specified">غير محدد</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="certifications">الشهادات</Label>
                      <Textarea
                        id="certifications"
                        value={profileForm.certifications}
                        onChange={(e) => setProfileForm({ ...profileForm, certifications: e.target.value })}
                        disabled={!isEditing}
                        placeholder="شهادات البورد، التدريبات الخاصة، وغيرها"
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Disease Association Section - Only visible when editing */}
              {isEditing && profileForm.specialization && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Heart className="h-5 w-5 mr-2" />
                        تعديل الأمراض المعالجة
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsEditingDiseases(!isEditingDiseases)}
                      >
                        {isEditingDiseases ? 'إغلاق' : 'تعديل'}
                      </Button>
                    </CardTitle>
                    <CardDescription>
                      حدد الأمراض التي يمكن لهذا التخصص علاجها
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {isEditingDiseases ? (
                      <div className="space-y-4">
                        <div className="max-h-96 overflow-y-auto border rounded-lg p-4">
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {ALL_DISEASES.filter(d => d.value !== 'none').map((disease) => (
                              <div
                                key={disease.value}
                                onClick={() => toggleDisease(disease)}
                                className={`p-2 rounded cursor-pointer border transition-colors ${
                                  specializationDiseases.some(d => d.value === disease.value)
                                    ? 'bg-primary text-primary-foreground border-primary'
                                    : 'bg-background hover:bg-muted'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <div className={`w-4 h-4 rounded border ${
                                    specializationDiseases.some(d => d.value === disease.value)
                                      ? 'bg-primary-foreground'
                                      : 'border-muted-foreground'
                                  }`} />
                                  <span className="text-sm">{disease.label}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="flex justify-end space-x-2">
                          <Button variant="outline" onClick={() => setIsEditingDiseases(false)}>
                            إلغاء
                          </Button>
                          <Button onClick={handleSaveDiseases}>
                            <Save className="h-4 w-4 mr-2" />
                            حفظ الأمراض
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {specializationDiseases.length > 0 ? (
                          specializationDiseases.map((disease) => (
                            <Badge key={disease.value} variant="secondary" className="text-sm">
                              {disease.label}
                            </Badge>
                          ))
                        ) : (
                          <p className="text-muted-foreground text-sm">لم يتم تحديد أي أمراض</p>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {isEditing && (
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsEditing(false)}>
                    إلغاء
                  </Button>
                  <Button onClick={handleUpdateProfile}>
                    <Save className="h-4 w-4 mr-2" />
                    حفظ التغييرات
                  </Button>
                </div>
              )}
            </div>
          )}
{/* 
          {activeTab === 'deadlines' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertCircle className="h-5 w-5 mr-2" />
                  المواعيد النهائية القادمة
                </CardTitle>
                <CardDescription>
                  المهام والمواعيد التي تتطلب الانتباه
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {doctor.upcomingDeadlines?.map((deadline) => (
                    <div key={deadline.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <Clock className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{deadline.title}</p>
                          <p className="text-sm text-muted-foreground">{deadline.type}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant={new Date(deadline.date) < new Date() ? 'destructive' : 'default'}>
                          {new Date(deadline.date) < new Date() ? 'متأخر' : 'قادم'}
                        </Badge>
                        <p className="text-sm text-muted-foreground mt-1">
                          {new Date(deadline.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  {(!doctor.upcomingDeadlines || doctor.upcomingDeadlines.length === 0) && (
                    <p className="text-muted-foreground text-center py-8">
                      لا توجد مواعيد نهائية قادمة
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )} */}

          {activeTab === 'medical' && (
            <div className="space-y-6">
              {/* Medical Notes Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="h-5 w-5 mr-2" />
                    الملاحظات الطبية
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {canAddNotes && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="notePatient">المريض</Label>
                        <Select
                          value={newNote.patientId}
                          onValueChange={(value) => setNewNote({ ...newNote, patientId: value })}
                        >
                          <SelectTrigger id="notePatient">
                            <SelectValue placeholder="اختر المريض" />
                          </SelectTrigger>
                          <SelectContent>
                            {patients.map((patient) => (
                              <SelectItem
                                key={patient.id}
                                value={patient.id.toString()}
                              >
                                {patient.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="noteContent">إضافة ملاحظة طبية</Label>
                        <Textarea
                          id="noteContent"
                          placeholder="أدخل الملاحظة الطبية..."
                          value={newNote.content}
                          onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                        />
                      </div>
                      <Button onClick={handleAddMedicalNote}>
                        <Plus className="h-4 w-4 mr-2" />
                        إضافة ملاحظة
                      </Button>
                    </div>
                  )}

                  <div className="space-y-4">
                    {medicalNotes.map((note) => (
                      <div key={note.noteId} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{note.createdBy}</Badge>
                            {note.patientName && <Badge variant="secondary">{note.patientName}</Badge>}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {new Date(note.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <p className="text-sm">{note.content}</p>
                      </div>
                    ))}
                    {medicalNotes.length === 0 && (
                      <p className="text-muted-foreground text-center py-8">
                        لا توجد ملاحظات طبية بعد
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Medical Integration Section */}
             
            </div>
          )}

          {activeTab === 'patients' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  قائمة المرضى
                </CardTitle>
                <CardDescription>
                  عرض وطباعة بيانات المرضى
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {patients.map((patient) => (
                    <div key={patient.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <User className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{patient.name}</p>
                          <p className="text-sm text-muted-foreground">{patient.email}</p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handlePrintPatientData(patient.id)}
                      >
                        <Printer className="h-4 w-4 mr-2" />
                        طباعة البيانات
                      </Button>
                    </div>
                  ))}
                  {patients.length === 0 && (
                    <p className="text-muted-foreground text-center py-8">
                      لا يوجد مرضى بعد
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'appointments' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  طلبات المواعيد
                </CardTitle>
                <CardDescription>
                  إدارة طلبات المواعيد من المرضى
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {appointments.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">
                      لا توجد طلبات مواعيد حالياً
                    </p>
                  ) : (
                    appointments.map((appointment) => (
                      <div key={appointment.id} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-4">
                            <User className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">{appointment.patientName}</p>
                              <p className="text-sm text-muted-foreground">التاريخ المطلوب: {appointment.requestedDate}</p>
                              {appointment.confirmedTime && (
                                <p className="text-sm text-muted-foreground">الوقت المؤكد: {appointment.confirmedTime}</p>
                              )}
                              {appointment.description && (
                                <p className="text-sm text-muted-foreground">الوصف: {appointment.description}</p>
                              )}
                            </div>
                          </div>
                          <Badge variant={
                            appointment.status === 'pending' ? 'outline' :
                            appointment.status === 'confirmed' ? 'default' :
                            appointment.status === 'canceled' ? 'secondary' : 'destructive'
                          }>
                            {appointment.status === 'pending' ? 'قيد الانتظار' :
                             appointment.status === 'confirmed' ? 'مؤكد' :
                             appointment.status === 'canceled' ? 'ملغي' : 'مرفوض'}
                          </Badge>
                        </div>
                        {appointment.status === 'pending' && (
                          <div className="flex gap-2 mt-4">
                            <Button
                              size="sm"
                              onClick={() => handleAcceptAppointment(appointment)}
                            >
                              <Check className="h-4 w-4 mr-2" />
                              قبول وتحديد الوقت
                            </Button>
                            <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleRejectAppointment(appointment.id)}
                              >
                                <X className="h-4 w-4 mr-2" />
                                رفض
                              </Button>
                            </div>
                          )}
                          {appointment.status === 'confirmed' && (
                            <>
                              <div className="flex gap-2 mt-4">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleEditTime(appointment)}
                                >
                                  <Edit className="h-4 w-4 mr-2" />
                                  تعديل الوقت
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleCancelAppointment(appointment.id)}
                                >
                                  <X className="h-4 w-4 mr-2" />
                                  إلغاء
                                </Button>
                              </div>
                              <div className="mt-4 p-2 bg-green-50 rounded-lg">
                                <p className="text-sm font-medium text-green-800">
                                  الموعد مؤكد في {appointment.confirmedDate} الساعة {appointment.confirmedTime}
                                </p>
                              </div>
                            </>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Print Dialog */}
      <Dialog open={printDialogOpen} onOpenChange={setPrintDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[95vh] overflow-y-auto print:max-w-none print:max-h-none print:overflow-visible print:p-0">
          <DialogHeader className="no-print">
            <DialogTitle>طباعة بيانات المريض</DialogTitle>
          </DialogHeader>
          <div className="mt-4 print:mt-0 print:p-8">
            {patientDataForPrint && (
              <>
                <div className="printable-content">
                  <PrintablePatientData {...patientDataForPrint} />
                </div>
                <div className="flex justify-end mt-4 space-x-2 no-print print:hidden">
                  <Button variant="outline" onClick={() => setPrintDialogOpen(false)}>
                    إغلاق
                  </Button>
                  <Button onClick={handlePrint}>
                    <Printer className="h-4 w-4 mr-2" />
                    طباعة
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Appointment Time Confirmation Dialog */}
      <Dialog open={appointmentTimeDialogOpen} onOpenChange={setAppointmentTimeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedAppointment?.status === 'confirmed' ? 'تعديل وقت الموعد' : 'تحديد وقت الموعد'} مع {selectedAppointment?.patientName}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>التاريخ</Label>
              <Input value={selectedAppointment?.confirmedDate || selectedAppointment?.requestedDate} disabled />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmedTime">وقت الموعد</Label>
              <Input
                id="confirmedTime"
                type="time"
                value={confirmedTime}
                onChange={(e) => setConfirmedTime(e.target.value)}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setAppointmentTimeDialogOpen(false)}>
                إلغاء
              </Button>
              <Button onClick={handleConfirmAppointmentTime}>
                <Check className="h-4 w-4 mr-2" />
                تأكيد الموعد
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DoctorProfile;
