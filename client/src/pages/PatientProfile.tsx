import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
  TestTube,
  Heart,
  Stethoscope,
  UserCheck,
  Clock,
  CalendarPlus,
  X
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { patientAPI, authAPI, appointmentsAPI } from "@/services/api";
import Navbar from "@/components/Navbar";
import { getSpecialtiesForDisease, getSpecialtyNamesArForDisease, isDoctorMatchForDisease, getDiseaseNameAr } from "@/data/diseaseSpecialtyMapping";

interface PatientProfile {
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  profileData?: {
    birthDate?: string;
    gender?: string;
    bloodType?: string;
    chronicDiseases?: string;
    age?: string;
    weight?: string;
    height?: string;
  };
}

interface LabTest {
  resultId: number;
  patientId: number;
  testName: string;
  testValue: string;
  unit: string;
  testDate: string;
  addedByNurseId: number;
  department?: string;
  certifications?: string;
  shift?: string;
  yearsExperience?: number;
  nurseName?: string;
}

interface MedicalNote {
  noteId: number;
  content: string;
  createdBy: string;
  createdAt: string;
  role: string;
}

interface MedicalReport {
  reportId: number;
  title: string;
  content: string;
  recommendations: string;
  createdBy: string;
  createdAt: string;
}

interface MedicalIntegration {
  id: number;
  patientId: number;
  title: string;
  description: string;
  status: string;
  patientName?: string;
  createdBy: string;
  createdAt: string;
}

const PatientProfile = () => {
  const { user } = useAuth();
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();

  const { toast } = useToast();

  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [labTests, setLabTests] = useState<LabTest[]>([]);
  const [medicalNotes, setMedicalNotes] = useState<MedicalNote[]>([]);
  const [medicalReports, setMedicalReports] = useState<MedicalReport[]>([]);
  const [medicalIntegrations, setMedicalIntegrations] = useState<MedicalIntegration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [doctors, setDoctors] = useState<Array<{ id: number; name: string; email: string; specialization?: string }>>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [appointmentDialogOpen, setAppointmentDialogOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentDescription, setAppointmentDescription] = useState("");

  // Form states
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    birthDate: "",
    gender: "",
    bloodType: "",
    chronicDiseases: "",
    age: "",
    weight: "",
    height: ""
  });

  const [newLabTest, setNewLabTest] = useState({
    testName: "",
    testValue: "",
    unit: ""
  });

  const [newNote, setNewNote] = useState({
    content: ""
  });

  const [newReport, setNewReport] = useState({
    title: "",
    content: "",
    recommendations: ""
  });

  useEffect(() => {
    if (user?.role === "patient" && patientId && parseInt(patientId, 10) !== user.userId) {
      toast({
        title: "تم رفض الوصول",
        description: "لا يمكنك عرض ملفات المستخدمين الآخرين. يمكنك فقط عرض ملفك الشخصي.",
        variant: "destructive",
      });
      navigate("/patient_profile", { replace: true });
      return;
    }

    fetchPatientData();
    fetchPatientAppointments();
  }, [patientId, user?.role, user?.userId, navigate]);

  // Fetch doctors when patient data changes (to filter based on disease)
  useEffect(() => {
    if (patient) {
      fetchDoctors();
    }
  }, [patient]);

  const fetchDoctors = async () => {
    try {
      const users = await authAPI.getAllUsers();
      const allDoctors = users.doctors || [];
      
      // Filter doctors based on patient's chronic diseases
      const patientDisease = patient?.profileData?.chronicDiseases || "none";
      
      // Separate doctors into recommended and others
      const recommendedDoctors = allDoctors.filter((doctor: any) => 
        isDoctorMatchForDisease(doctor.specialization, patientDisease)
      );
      
      const otherDoctors = allDoctors.filter((doctor: any) => 
        !isDoctorMatchForDisease(doctor.specialization, patientDisease)
      );
      
      // Combine with recommended doctors first
      setDoctors([...recommendedDoctors, ...otherDoctors]);
    } catch (error) {
      console.error('Error fetching doctors list:', error);
    }
  };

  const fetchPatientAppointments = async () => {
    try {
      const currentPatientId = patientId ? parseInt(patientId) : (user?.userId || 1);
      const appointmentsData = await appointmentsAPI.getPatientAppointments(currentPatientId);
      setAppointments(appointmentsData);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const fetchPatientData = async () => {
    try {
      const id = patientId ? parseInt(patientId) : (user?.userId || 1);
      
      // Fetch all data in parallel
      const [patientData, labTestsData, notesData, reportsData, integrationsData] = await Promise.all([
        patientAPI.getProfile(id),
        patientAPI.getLabTests(id),
        patientAPI.getNotes(id),
        patientAPI.getReports(id),
        patientAPI.getIntegrations(id)
      ]);

      setPatient(patientData);
      setLabTests(labTestsData);
      setMedicalNotes(notesData);
      setMedicalReports(reportsData);
      setMedicalIntegrations(integrationsData);
      
      if (patientData) {
        setProfileForm({
          fullName: patientData.fullName || "",
          email: patientData.email || "",
          phone: patientData.phone || "",
          birthDate: patientData.profileData?.birthDate || "",
          gender: patientData.profileData?.gender || "",
          bloodType: patientData.profileData?.bloodType || "",
          chronicDiseases: patientData.profileData?.chronicDiseases || "",
          age: patientData.profileData?.age?.toString() || "",
          weight: patientData.profileData?.weight?.toString() || "",
          height: patientData.profileData?.height?.toString() || ""
        });
      }
    } catch (error) {
      console.error('Error in fetchPatientData:', error);
      toast({
        title: "خطأ",
        description: "فشل جلب بيانات المريض",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleProfileUpdate = async () => {
    try {
      const id = patientId ? parseInt(patientId) : (user?.userId || 1);
      await patientAPI.updateProfile(id, profileForm);

      // Refresh patient data
      const updatedPatient = await patientAPI.getProfile(id);
      setPatient(updatedPatient);

      toast({
        title: "نجاح",
        description: "تم تحديث الملف الشخصي بنجاح",
      });
      setIsEditing(false);
    } catch (error) {
      toast({
        title: "خطأ",
        description: "فشل تحديث الملف الشخصي",
        variant: "destructive",
      });
    }
  };

  const handleAddLabTest = async () => {
    try {
      const id = patientId ? parseInt(patientId) : (user?.userId || 1);
      await patientAPI.addLabTest(id, newLabTest);

      // Refresh lab tests
      const updatedTests = await patientAPI.getLabTests(id);
      setLabTests(updatedTests);

      toast({
        title: "نجاح",
        description: "تمت إضافة التحليل بنجاح",
      });
      setNewLabTest({ testName: "", testValue: "", unit: "" });
    } catch (error) {
      toast({
        title: "خطأ",
        description: "فشلت إضافة التحليل",
        variant: "destructive",
      });
    }
  };

  const handleAddNote = async () => {
    try {
      const id = patientId ? parseInt(patientId) : (user?.userId || 1);
      await patientAPI.addNote(id, newNote);

      // Refresh notes
      const updatedNotes = await patientAPI.getNotes(id);
      setMedicalNotes(updatedNotes);

      toast({
        title: "نجاح",
        description: "تمت إضافة الملاحظة الطبية بنجاح",
      });
      setNewNote({ content: "" });
    } catch (error) {
      toast({
        title: "خطأ",
        description: "فشلت إضافة الملاحظة الطبية",
        variant: "destructive",
      });
    }
  };

  const handleAddReport = async () => {
    try {
      const id = patientId ? parseInt(patientId) : (user?.userId || 1);
      await patientAPI.addReport(id, newReport);

      // Refresh reports
      const updatedReports = await patientAPI.getReports(id);
      setMedicalReports(updatedReports);

      toast({
        title: "نجاح",
        description: "تمت إضافة التقرير الطبي بنجاح",
      });
      setNewReport({ title: "", content: "", recommendations: "" });
    } catch (error) {
      toast({
        title: "خطأ",
        description: "فشلت إضافة التقرير الطبي",
        variant: "destructive",
      });
    }
  };

  const handleBookAppointment = async () => {
    if (!selectedDoctor || !appointmentDate) {
      toast({
        title: "خطأ",
        description: "يرجى اختيار الطبيب والتاريخ",
        variant: "destructive",
      });
      return;
    }

    try {
      const currentPatientId = patientId ? parseInt(patientId) : (user?.userId || 1);
      
      // Create appointment object
      const appointmentData = {
        patientId: currentPatientId,
        patientName: patient?.fullName,
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        requestedDate: appointmentDate,
        description: appointmentDescription,
        status: 'pending'
      };

      await appointmentsAPI.createAppointment(appointmentData);

      toast({
        title: "تم إرسال طلب الموعد",
        description: `تم إرسال طلب موعد مع ${selectedDoctor.name} في ${appointmentDate}`,
      });

      // Reset form and close dialog
      setSelectedDoctor(null);
      setAppointmentDate("");
      setAppointmentDescription("");
      setAppointmentDialogOpen(false);
      
      // Refresh appointments list
      fetchPatientAppointments();
    } catch (error) {
      console.error('Error booking appointment:', error);
      toast({
        title: "خطأ",
        description: "فشل إرسال طلب الموعد",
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

  const isOwnProfile = !patientId || user?.userId === parseInt(patientId);
  const canEditProfile = (isOwnProfile && user?.role === 'patient') || user?.role === 'nurse' || user?.role === 'admin';
  const canAddLabTests = user?.role === 'nurse' || user?.role === 'admin';
  const canAddNotes = user?.role === 'doctor' || user?.role === 'nurse' || user?.role === 'admin';
  const canAddReports = user?.role === 'doctor' || user?.role === 'admin';

  if (isLoading) {
    return <div className="flex justify-center items-center h-screen">جارٍ التحميل...</div>;
  }

  if (!patient) {
    return <div className="flex justify-center items-center h-screen">المريض غير موجود</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                <User className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">{patient.fullName}</h1>
                <p className="text-muted-foreground">الملف الشخصي للمريض</p>
              </div>
            </div>
            {canEditProfile && (
              <Button
                variant={isEditing ? "default" : "outline"}
                onClick={() => isEditing ? handleProfileUpdate() : setIsEditing(true)}
              >
                {isEditing ? <Save className="h-4 w-4 mr-2" /> : <Edit className="h-4 w-4 mr-2" />}
                {isEditing ? "حفظ التغييرات" : "تعديل الملف الشخصي"}
              </Button>
            )}
          </div>

          {/* Patient Data Section */}
          <Card className="shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-primary/10">
            <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5">
              <CardTitle className="flex items-center text-2xl">
                <User className="h-6 w-6 mr-2 text-primary" />
                المعلومات الشخصية
              </CardTitle>
              <CardDescription className="text-base">
                {isEditing ? "تعديل معلومات المريض" : "عرض معلومات المريض"}
              </CardDescription>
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
                <div className="space-y-2">
                  <Label htmlFor="phone">رقم الهاتف</Label>
                  <Input
                    id="phone"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="birthDate">تاريخ الميلاد</Label>
                  <Input
                    id="birthDate"
                    type="date"
                    value={profileForm.birthDate}
                    onChange={(e) => setProfileForm({ ...profileForm, birthDate: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">الجنس</Label>
                  <Select
                    value={profileForm.gender}
                    onValueChange={(value) => setProfileForm({ ...profileForm, gender: value })}
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">ذكر</SelectItem>
                      <SelectItem value="Female">أنثى</SelectItem>
                      <SelectItem value="Other">أخرى</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bloodType">فصيلة الدم</Label>
                  <Select
                    value={profileForm.bloodType}
                    onValueChange={(value) => setProfileForm({ ...profileForm, bloodType: value })}
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">العمر</Label>
                  <Input
                    id="age"
                    type="number"
                    value={profileForm.age}
                    onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })}
                    disabled={!isEditing}
                    placeholder="العمر"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weight">الوزن (كجم)</Label>
                  <Input
                    id="weight"
                    type="number"
                    value={profileForm.weight}
                    onChange={(e) => setProfileForm({ ...profileForm, weight: e.target.value })}
                    disabled={!isEditing}
                    placeholder="الوزن بالكيلوجرام"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="height">الطول (سم)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={profileForm.height}
                    onChange={(e) => setProfileForm({ ...profileForm, height: e.target.value })}
                    disabled={!isEditing}
                    placeholder="الطول بالسنتيمتر"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="chronicDiseases">الأمراض المزمنة</Label>
                  <Select
                    value={profileForm.chronicDiseases}
                    onValueChange={(value) => setProfileForm({ ...profileForm, chronicDiseases: value })}
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الأمراض المزمنة (إن وجدت)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">لا يوجد</SelectItem>
                      {/* Cardiology */}
                      <SelectItem value="diabetes">السكري</SelectItem>
                      <SelectItem value="hypertension">ضغط الدم المرتفع</SelectItem>
                      <SelectItem value="heart_disease">أمراض القلب</SelectItem>
                      <SelectItem value="heart_failure">قصور القلب</SelectItem>
                      <SelectItem value="arrhythmia">اضطراب النبض</SelectItem>
                      <SelectItem value="coronary_artery_disease">تصلب الشرايين</SelectItem>
                      <SelectItem value="angina">الذبحة الصدرية</SelectItem>
                      <SelectItem value="myocardial_infarction">احتشاء عضلة القلب</SelectItem>
                      {/* Respiratory */}
                      <SelectItem value="asthma">الربو</SelectItem>
                      <SelectItem value="copd">الانسداد الرئوي المزمن (COPD)</SelectItem>
                      <SelectItem value="pulmonary_fibrosis">تليف الرئة</SelectItem>
                      <SelectItem value="sleep_apnea">توقف التنفس أثناء النوم</SelectItem>
                      {/* Neurology */}
                      <SelectItem value="epilepsy">الصرع</SelectItem>
                      <SelectItem value="stroke">الجلطة الدماغية</SelectItem>
                      <SelectItem value="migraine">الصداع النصفي</SelectItem>
                      <SelectItem value="parkinsons">مرض باركنسون</SelectItem>
                      <SelectItem value="multiple_sclerosis">التصلب المتعدد</SelectItem>
                      <SelectItem value="alzheimers">مرض الزهايمر</SelectItem>
                      {/* Endocrinology */}
                      <SelectItem value="thyroid_disorder">اضطرابات الغدة الدرقية</SelectItem>
                      <SelectItem value="hypothyroidism">قصور الغدة الدرقية</SelectItem>
                      <SelectItem value="hyperthyroidism">فرط نشاط الغدة الدرقية</SelectItem>
                      <SelectItem value="obesity">السمنة</SelectItem>
                      <SelectItem value="metabolic_syndrome">متلازمة التمثيل الغذائي</SelectItem>
                      {/* Gastroenterology */}
                      <SelectItem value="liver_disease">أمراض الكبد</SelectItem>
                      <SelectItem value="hepatitis">التهاب الكبد</SelectItem>
                      <SelectItem value="cirrhosis">تليف الكبد</SelectItem>
                      <SelectItem value="ibs">متلازمة القولون العصبي</SelectItem>
                      <SelectItem value="crohns">مرض كرون</SelectItem>
                      <SelectItem value="ulcerative_colitis">التهاب القولون التقرحي</SelectItem>
                      <SelectItem value="gerd">ارتجاع المريء</SelectItem>
                      <SelectItem value="gastritis">التهاب المعدة</SelectItem>
                      <SelectItem value="peptic_ulcer">قرحة المعدة</SelectItem>
                      {/* Nephrology */}
                      <SelectItem value="kidney_disease">أمراض الكلى</SelectItem>
                      <SelectItem value="chronic_kidney_disease">الفشل الكلوي المزمن</SelectItem>
                      <SelectItem value="kidney_stones">حصوات الكلى</SelectItem>
                      <SelectItem value="nephrotic_syndrome">متلازمة النفروز</SelectItem>
                      {/* Rheumatology */}
                      <SelectItem value="arthritis">التهاب المفاصل</SelectItem>
                      <SelectItem value="rheumatoid_arthritis">التهاب المفاصل الروماتويدي</SelectItem>
                      <SelectItem value="osteoarthritis">خشونة المفاصل</SelectItem>
                      <SelectItem value="lupus">الذئبة الحمامية</SelectItem>
                      <SelectItem value="gout">النقرس</SelectItem>
                      <SelectItem value="fibromyalgia">الألم العضلي الليفي</SelectItem>
                      {/* Hematology */}
                      <SelectItem value="anemia">فقر الدم</SelectItem>
                      <SelectItem value="sickle_cell">فقر الدم المنجلي</SelectItem>
                      <SelectItem value="thalassemia">الثلاسيميا</SelectItem>
                      <SelectItem value="hemophilia">الناعور</SelectItem>
                      <SelectItem value="leukemia">سرطان الدم</SelectItem>
                      {/* Dermatology */}
                      <SelectItem value="psoriasis">الصدفية</SelectItem>
                      <SelectItem value="eczema">الأكزيما</SelectItem>
                      <SelectItem value="vitiligo">البهاق</SelectItem>
                      <SelectItem value="acne">حب الشباب</SelectItem>
                      {/* Oncology */}
                      <SelectItem value="cancer">السرطان</SelectItem>
                      <SelectItem value="breast_cancer">سرطان الثدي</SelectItem>
                      <SelectItem value="lung_cancer">سرطان الرئة</SelectItem>
                      <SelectItem value="colon_cancer">سرطان القولون</SelectItem>
                      <SelectItem value="prostate_cancer">سرطان البروستاتا</SelectItem>
                      {/* Psychiatry */}
                      <SelectItem value="depression">الاكتئاب</SelectItem>
                      <SelectItem value="anxiety">القلق</SelectItem>
                      <SelectItem value="bipolar_disorder">اضطراب ثنائي القطب</SelectItem>
                      <SelectItem value="schizophrenia">الفصام</SelectItem>
                      <SelectItem value="ocd">الوسواس القهري</SelectItem>
                      {/* Ophthalmology */}
                      <SelectItem value="glaucoma">الجلوكوما</SelectItem>
                      <SelectItem value="cataract">إعتام عدسة العين</SelectItem>
                      <SelectItem value="diabetic_retinopathy">اعتلال الشبكية السكري</SelectItem>
                      <SelectItem value="macular_degeneration">تنكس البقعة الصفراء</SelectItem>
                      {/* ENT */}
                      <SelectItem value="sinusitis">التهاب الجيوب الأنفية</SelectItem>
                      <SelectItem value="allergic_rhinitis">التهاب الأنف التحسسي</SelectItem>
                      <SelectItem value="tonsillitis">التهاب اللوزتين</SelectItem>
                      <SelectItem value="vertigo">الدوخة</SelectItem>
                      {/* Gynecology */}
                      <SelectItem value="pcos">متلازمة تكيس المبايض</SelectItem>
                      <SelectItem value="endometriosis">التهاب بطانة الرحم</SelectItem>
                      <SelectItem value="fibroids">الأورام الليفية الرحمية</SelectItem>
                      <SelectItem value="menopause">سن اليأس</SelectItem>
                      {/* Orthopedics */}
                      <SelectItem value="osteoporosis">هشاشة العظام</SelectItem>
                      <SelectItem value="scoliosis">الجنف</SelectItem>
                      <SelectItem value="herniated_disc">انزلاق غضروفي</SelectItem>
                      {/* Infectious */}
                      <SelectItem value="hepatitis_b">التهاب الكبد ب</SelectItem>
                      <SelectItem value="hepatitis_c">التهاب الكبد ج</SelectItem>
                      <SelectItem value="hiv">فيروس نقص المناعة</SelectItem>
                      <SelectItem value="tuberculosis">السل</SelectItem>
                      {/* Other */}
                      <SelectItem value="autoimmune_disease">أمراض المناعة الذاتية</SelectItem>
                      <SelectItem value="cystic_fibrosis">التليف الكيسي</SelectItem>
                      <SelectItem value="other">أخرى</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>

    </div>
  );
};

export default PatientProfile;
