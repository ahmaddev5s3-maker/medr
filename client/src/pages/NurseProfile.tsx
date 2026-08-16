import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  Trash2,
  Stethoscope,
  Printer,
  Users,
  ArrowLeft
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { nurseAPI, patientAPI, authAPI } from "@/services/api";
import Navbar from "@/components/Navbar";
import PrintablePatientData from "@/components/PrintablePatientData";

interface LabResult {
  resultId: number;
  patientId: number;
  testName: string;
  testValue: string;
  unit: string;
  testDate: string;
}

interface NurseProfile {
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  profileData: {
    medicalId?: string;
    specialization?: string;
    department?: string;
    certifications?: string;
    shift?: string;
    yearsExperience?: number;
  } | null;
  labResults: LabResult[];
}

const getTodayDate = () => new Date().toISOString().split("T")[0];

const labTestOptions = [
  "CBC",
  "Glucose",
  "Hemoglobin",
  "HbA1c",
  "Creatinine",
  "Urea",
  "Cholesterol",
  "Triglycerides",
  "Sodium",
  "Potassium",
];

const emptyVitalForm = {
  patientId: "",
  temperature: "",
  bloodPressure: "",
  heartRate: "",
  respiratoryRate: "",
  oxygenSaturation: "",
  weight: "",
  height: "",
  recordedAt: ""
};

interface VitalSign {
  vitalId: number;
  patientId: number;
  temperature?: string;
  bloodPressure: string;
  heartRate?: string;
  respiratoryRate?: string;
  oxygenSaturation?: string;
  weight?: string;
  height?: string;
  recordedAt: string;
}


const NurseProfile = () => {
  const { nurseId } = useParams<{ nurseId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [nurse, setNurse] = useState<NurseProfile | null>(null);
  const [labResults, setLabResults] = useState<LabResult[]>([]);
  const [vitalSigns, setVitalSigns] = useState<VitalSign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [patients, setPatients] = useState<Array<{ id: number; name: string; email: string }>>([]);
  const [printDialogOpen, setPrintDialogOpen] = useState(false);
  const [selectedPatientForPrint, setSelectedPatientForPrint] = useState<any>(null);
  const [patientDataForPrint, setPatientDataForPrint] = useState<any>(null);

  // Form states
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    medicalId: "",
    specialization: "",
    department: "",
    certifications: "",
    shift: "",
    yearsExperience: "",
    gender: ""
  });

  const [newLabResult, setNewLabResult] = useState({
    patientId: "",
    testName: "",
    testValue: "",
    unit: "",
    testDate: getTodayDate()
  });

  const [editingResult, setEditingResult] = useState<number | null>(null);
  const [editingVitalId, setEditingVitalId] = useState<number | null>(null);
  const [vitalForm, setVitalForm] = useState(emptyVitalForm);

  useEffect(() => {
    if (user?.role === "patient") {
      toast({
        title: "تم رفض الوصول",
        description: "لا يمكنك عرض ملفات المستخدمين الآخرين. يمكنك فقط عرض ملفك الشخصي.",
        variant: "destructive",
      });
      navigate("/patient_profile", { replace: true });
      return;
    }

    fetchNurseData();
    fetchPatients();
  }, [nurseId, user?.role, user?.userId, navigate]);

  const fetchPatients = async () => {
    try {
      const users = await authAPI.getAllUsers();
      setPatients(users.patients || []);
    } catch (error) {
      console.error('Error fetching patients list:', error);
    }
  };

  const fetchNurseData = async () => {
    try {
      // Use current user ID if no nurseId in URL, otherwise use URL parameter
      const id = nurseId ? parseInt(nurseId) : (user?.userId || 1);
      console.log('Fetching nurse data for ID:', id);

      const nurseData = await nurseAPI.getProfile(id);
      console.log('Received nurse data:', nurseData);

      setNurse(nurseData);
      setLabResults(nurseData.labResults || []);

      if (nurseData) {
        setProfileForm({
          fullName: nurseData.fullName || "",
          email: nurseData.email || "",
          phone: nurseData.phone || "",
          medicalId: nurseData.profileData?.medicalId || "",
          specialization: nurseData.profileData?.specialization || "",
          department: nurseData.profileData?.department || "",
          certifications: nurseData.profileData?.certifications || "",
          shift: nurseData.profileData?.shift || "",
          yearsExperience: nurseData.profileData?.yearsExperience?.toString() || "",
          gender: nurseData.profileData?.gender || ""
        });
      }
    } catch (error) {
      console.error('Error fetching nurse data:', error);
      toast({
        title: "خطأ",
        description: "فشل جلب بيانات الممرض",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const refreshVitalSigns = async (patientId: number) => {
    try {
      const vitals = await patientAPI.getVitals(patientId);
      setVitalSigns(Array.isArray(vitals) ? vitals : []);
    } catch (error) {
      console.error('Error refreshing vital signs:', error);
    }
  };

  const applyPatientMeasurements = async (patientId: string, preserveExisting = false) => {
    if (!patientId) return;

    try {
      const patient = await patientAPI.getProfile(parseInt(patientId, 10));
      const nextWeight = patient?.profileData?.weight?.toString() || "";
      const nextHeight = patient?.profileData?.height?.toString() || "";

      setVitalForm((current) => ({
        ...current,
        patientId,
        weight: preserveExisting && current.weight ? current.weight : nextWeight,
        height: preserveExisting && current.height ? current.height : nextHeight
      }));
    } catch (error) {
      console.error('Error loading patient measurements:', error);
    }
  };

  const handleProfileUpdate = async () => {
    try {
      const id = nurseId ? parseInt(nurseId) : (user?.userId || 1);
      console.log('Updating nurse profile for ID:', id);

      await nurseAPI.updateProfile(id, profileForm);

      // Refresh nurse data
      const updatedNurse = await nurseAPI.getProfile(id);
      setNurse(updatedNurse);

      setIsEditing(false);
      toast({
        title: "نجاح",
        description: "تم تحديث الملف الشخصي بنجاح",
      });
    } catch (error) {
      console.error('Error updating nurse profile:', error);
      toast({
        title: "خطأ",
        description: "فشل تحديث الملف الشخصي",
        variant: "destructive",
      });
    }
  };

  const handleAddLabResult = async () => {
    try {
      const patientId = parseInt(newLabResult.patientId, 10);
      if (Number.isNaN(patientId)) {
        toast({
          title: "خطأ",
          description: "يرجى إدخال رقم مريض صحيح",
          variant: "destructive",
        });
        return;
      }

      const id = nurseId ? parseInt(nurseId) : (user?.userId || 1);
      console.log('Adding lab result for nurse ID:', id);

      await nurseAPI.addLabResult(id, {
        patientId,
        testName: newLabResult.testName,
        testValue: newLabResult.testValue,
        unit: newLabResult.unit,
        testDate: newLabResult.testDate || getTodayDate()
      });

      // Refresh lab results
      const updatedNurse = await nurseAPI.getProfile(id);
      setLabResults(updatedNurse.labResults || []);

      // Reset form
      setNewLabResult({
        patientId: "",
        testName: "",
        testValue: "",
        unit: "",
        testDate: getTodayDate()
      });

      toast({
        title: "نجاح",
        description: "تمت إضافة نتيجة التحليل بنجاح",
      });
    } catch (error) {
      console.error('Error adding lab result:', error);
      toast({
        title: "خطأ",
        description: "فشلت إضافة نتيجة التحليل",
        variant: "destructive",
      });
    }
  };

  const handleUpdateLabResult = async (resultId: number) => {
    try {
      const id = nurseId ? parseInt(nurseId) : (user?.userId || 1);
      const result = labResults.find(r => r.resultId === resultId);

      if (!result) return;

      await nurseAPI.updateLabResult(id, resultId, {
        testName: result.testName,
        testValue: result.testValue,
        unit: result.unit,
        testDate: result.testDate
      });

      setEditingResult(null);
      toast({
        title: "نجاح",
        description: "تم تحديث نتيجة التحليل بنجاح",
      });
    } catch (error) {
      console.error('Error updating lab result:', error);
      toast({
        title: "خطأ",
        description: "فشل تحديث نتيجة التحليل",
        variant: "destructive",
      });
    }
  };

  const handleDeleteLabResult = async (resultId: number) => {
    try {
      const id = nurseId ? parseInt(nurseId) : (user?.userId || 1);

      await nurseAPI.deleteLabResult(id, resultId);

      // Refresh lab results
      const updatedNurse = await nurseAPI.getProfile(id);
      setLabResults(updatedNurse.labResults || []);

      toast({
        title: "نجاح",
        description: "تم حذف نتيجة التحليل بنجاح",
      });
    } catch (error) {
      console.error('Error deleting lab result:', error);
      toast({
        title: "خطأ",
        description: "فشل حذف نتيجة التحليل",
        variant: "destructive",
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

  const handleAddVitalSigns = async () => {
    try {
      const patientId = parseInt(vitalForm.patientId, 10);
      if (Number.isNaN(patientId)) {
        toast({
          title: "خطأ",
          description: "يرجى إدخال رقم مريض صحيح",
          variant: "destructive",
        });
        return;
      }

      const id = nurseId ? parseInt(nurseId) : (user?.userId || 1);

      await nurseAPI.addVitalSigns(id, {
        patientId,
        temperature: vitalForm.temperature,
        bloodPressure: vitalForm.bloodPressure,
        heartRate: vitalForm.heartRate,
        respiratoryRate: vitalForm.respiratoryRate,
        oxygenSaturation: vitalForm.oxygenSaturation,
        weight: vitalForm.weight,
        height: vitalForm.height
      });

      await refreshVitalSigns(patientId);
      setVitalForm(emptyVitalForm);

      toast({
        title: "نجاح",
        description: "تمت إضافة العلامات الحيوية بنجاح",
      });
    } catch (error) {
      console.error('Error adding vital signs:', error);
      toast({
        title: "خطأ",
        description: "فشلت إضافة العلامات الحيوية",
        variant: "destructive",
      });
    }
  };

  const handleUpdateVitalSigns = async () => {
    if (!editingVitalId) return;

    try {
      const patientId = parseInt(vitalForm.patientId, 10);
      if (Number.isNaN(patientId)) {
        toast({
          title: "خطأ",
          description: "يرجى إدخال رقم مريض صحيح",
          variant: "destructive",
        });
        return;
      }

      const id = nurseId ? parseInt(nurseId) : (user?.userId || 1);

      await nurseAPI.updateVitalSigns(id, editingVitalId, {
        temperature: vitalForm.temperature,
        bloodPressure: vitalForm.bloodPressure,
        heartRate: vitalForm.heartRate,
        respiratoryRate: vitalForm.respiratoryRate,
        oxygenSaturation: vitalForm.oxygenSaturation,
        weight: vitalForm.weight,
        height: vitalForm.height,
        recordedAt: vitalForm.recordedAt
      });

      await refreshVitalSigns(patientId);
      setEditingVitalId(null);

      toast({
        title: "نجاح",
        description: "تم تحديث العلامات الحيوية بنجاح",
      });
    } catch (error) {
      console.error('Error updating vital signs:', error);
      toast({
        title: "خطأ",
        description: "فشل تحديث العلامات الحيوية",
        variant: "destructive",
      });
    }
  };

  const isOwnProfile = !nurseId || user?.userId === parseInt(nurseId || "0");
  const canEditProfile = isOwnProfile && user?.role === 'nurse';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="p-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center">جارٍ التحميل...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!nurse) {
    return (
      <div className="min-h-screen bg-background">
        <div className="p-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center">الممرض غير موجود</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden lg:block w-64 bg-muted/50 border-r p-6 space-y-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Stethoscope className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h2 className="font-semibold">{nurse?.fullName}</h2>
              <p className="text-xs text-muted-foreground">ملف الممرض</p>
            </div>
          </div>

          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                activeTab === 'profile' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
              }`}
            >
              <User className="h-4 w-4" />
              <span className="text-sm">الملف الشخصي</span>
            </button>
            <button
              onClick={() => setActiveTab('lab-results')}
              className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                activeTab === 'lab-results' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
              }`}
            >
              <TestTube className="h-4 w-4" />
              <span className="text-sm">نتائج التحاليل</span>
            </button>
            <button
              onClick={() => setActiveTab('vital-signs')}
              className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                activeTab === 'vital-signs' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
              }`}
            >
              <Activity className="h-4 w-4" />
              <span className="text-sm">العلامات الحيوية</span>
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
          </nav>

          {canEditProfile && (
            <div className="space-y-2">
              {isEditing ? (
                <>
                  <Button
                    onClick={handleProfileUpdate}
                    className="w-full"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    حفظ التغييرات
                  </Button>
                  <Button
                    onClick={() => setIsEditing(false)}
                    variant="outline"
                    className="w-full"
                  >
                    <User className="h-4 w-4 mr-2" />
                    إلغاء
                  </Button>
                </>
              ) : (
                <Button
                  onClick={() => setIsEditing(true)}
                  className="w-full"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  تعديل الملف
                </Button>
              )}
            </div>
          )}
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
                  <h1 className="text-3xl font-bold">{nurse.fullName}</h1>
                  <p className="text-muted-foreground">ملف الممرض</p>
                </div>
              </div>
              {canEditProfile && (
                <Button
                  variant={isEditing ? "default" : "outline"}
                  onClick={() => isEditing ? handleProfileUpdate() : setIsEditing(true)}
                >
                  {isEditing ? <Save className="h-4 w-4 mr-2" /> : <Edit className="h-4 w-4 mr-2" />}
                  {isEditing ? "حفظ التغييرات" : "تعديل"}
                </Button>
              )}
            </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-primary/10">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20">
                <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">إجمالي المرضى</CardTitle>
                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">{patients.length || 0}</div>
                <p className="text-xs text-muted-foreground">المرضى المكلّفون حالياً</p>
              </CardContent>
            </Card>

            <Card className="shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-primary/10">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20">
                <CardTitle className="text-sm font-medium text-green-700 dark:text-green-300">نتائج التحاليل</CardTitle>
                <TestTube className="h-4 w-4 text-green-600 dark:text-green-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-900 dark:text-green-100">{labResults.length || 0}</div>
                <p className="text-xs text-muted-foreground">التحاليل المسجلة</p>
              </CardContent>
            </Card>

            <Card className="shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-primary/10">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20">
                <CardTitle className="text-sm font-medium text-purple-700 dark:text-purple-300">القسم</CardTitle>
                <Activity className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </CardHeader>
              <CardContent>
                <div className="text-lg font-semibold text-purple-900 dark:text-purple-100">{nurse.profileData?.department || "غير محدد"}</div>
                <p className="text-xs text-muted-foreground">القسم الطبي</p>
              </CardContent>
            </Card>
          </div>

          {/* Tab Content */}
          {activeTab === 'profile' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  المعلومات الشخصية
                </CardTitle>
                <CardDescription>
                  {isEditing ? "تعديل معلومات الممرض" : "عرض معلومات الممرض"}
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
                      <Label htmlFor="department">القسم</Label>
                      <Input
                        id="department"
                        value={profileForm.department}
                        onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                        disabled={!isEditing}
                        placeholder="مثال: الإسعاف، العناية المركزة، الأطفال"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="medicalId">الرقم الطبي</Label>
                      <Input
                        id="medicalId"
                        value={profileForm.medicalId}
                        onChange={(e) => setProfileForm({ ...profileForm, medicalId: e.target.value })}
                        disabled={!isEditing}
                        placeholder="رقم الترخيص الطبي"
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
                      <Label htmlFor="shift">الوردية</Label>
                      <Select
                        value={profileForm.shift}
                        onValueChange={(value) => setProfileForm({ ...profileForm, shift: value })}
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Day">النهار</SelectItem>
                          <SelectItem value="Night">الليل</SelectItem>
                          <SelectItem value="Evening">المساء</SelectItem>
                          <SelectItem value="Rotating">دورية</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="yearsExperience">سنوات الخبرة</Label>
                      <Input
                        id="yearsExperience"
                        type="number"
                        value={profileForm.yearsExperience}
                        onChange={(e) => setProfileForm({ ...profileForm, yearsExperience: e.target.value })}
                        disabled={!isEditing}
                        placeholder="سنوات الخبرة"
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
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="certifications">الشهادات</Label>
                    <Textarea
                      id="certifications"
                      value={profileForm.certifications}
                      onChange={(e) => setProfileForm({ ...profileForm, certifications: e.target.value })}
                      disabled={!isEditing}
                      placeholder="اذكر الشهادات والمؤهلات"
                      rows={4}
                    />
                  </div>
                  {canEditProfile && (
                    <div className="flex gap-2 pt-4">
                      {isEditing ? (
                        <>
                          <Button variant="outline" onClick={() => setIsEditing(false)}>
                            إلغاء
                          </Button>
                          <Button onClick={handleProfileUpdate}>
                            <Save className="h-4 w-4 mr-2" />
                            حفظ التغييرات
                          </Button>
                        </>
                      ) : (
                        <Button onClick={() => setIsEditing(true)}>
                          <Edit className="h-4 w-4 mr-2" />
                          تعديل
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {activeTab === 'vital-signs' && (
              <div className="space-y-6">
                {canEditProfile && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Activity className="h-5 w-5 mr-2" />
                        {editingVitalId ? "تحديث العلامات الحيوية" : "إضافة العلامات الحيوية"}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="vitalPatient">رقم المريض  </Label>
                          <Input
                            id="vitalPatient"
                            type="number"
                            value={vitalForm.patientId}
                            onChange={(e) => setVitalForm({ ...vitalForm, patientId: e.target.value })}
                            onBlur={async () => {
                              const patientId = parseInt(vitalForm.patientId, 10);
                              if (Number.isNaN(patientId)) return;

                              await refreshVitalSigns(patientId);
                              await applyPatientMeasurements(vitalForm.patientId, Boolean(editingVitalId));
                            }}
                            placeholder="أدخل رقم المريض"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="temperature">الحرارة</Label>
                          <Input
                            id="temperature"
                            value={vitalForm.temperature}
                            onChange={(e) => setVitalForm({ ...vitalForm, temperature: e.target.value })}
                            placeholder="مثال: 37.0"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="bloodPressure">ضغط الدم</Label>
                          <Input
                            id="bloodPressure"
                            value={vitalForm.bloodPressure}
                            onChange={(e) => setVitalForm({ ...vitalForm, bloodPressure: e.target.value })}
                            placeholder="مثال: 120/80"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="heartRate">معدل النبض</Label>
                          <Input
                            id="heartRate"
                            value={vitalForm.heartRate}
                            onChange={(e) => setVitalForm({ ...vitalForm, heartRate: e.target.value })}
                            placeholder="مثال: 72"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="respiratoryRate">معدل التنفس</Label>
                          <Input
                            id="respiratoryRate"
                            value={vitalForm.respiratoryRate}
                            onChange={(e) => setVitalForm({ ...vitalForm, respiratoryRate: e.target.value })}
                            placeholder="مثال: 18"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="oxygenSaturation">تشبع الأكسجين</Label>
                          <Input
                            id="oxygenSaturation"
                            value={vitalForm.oxygenSaturation}
                            onChange={(e) => setVitalForm({ ...vitalForm, oxygenSaturation: e.target.value })}
                            placeholder="مثال: 98"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="weight">الوزن</Label>
                          <Input
                            id="weight"
                            value={vitalForm.weight}
                            disabled
                            readOnly
                            placeholder="يتم تعبئته تلقائياً من ملف المريض"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="height">الطول</Label>
                          <Input
                            id="height"
                            value={vitalForm.height}
                            disabled
                            readOnly
                            placeholder="يتم تعبئته تلقائياً من ملف المريض"
                          />
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        يتم حفظ وقت التسجيل تلقائياً بالوقت الحالي. ويتم جلب الوزن والطول من ملف المريض.
                      </p>
                      <div className="flex gap-2">
                        <Button onClick={editingVitalId ? handleUpdateVitalSigns : handleAddVitalSigns}>
                          <Plus className="h-4 w-4 mr-2" />
                          {editingVitalId ? "تحديث العلامات الحيوية" : "إضافة العلامات الحيوية"}
                        </Button>
                        {editingVitalId && (
                          <Button
                            variant="outline"
                            onClick={() => {
                              setEditingVitalId(null);
                              setVitalForm({
                                ...emptyVitalForm,
                                patientId: vitalForm.patientId
                              });
                              void applyPatientMeasurements(vitalForm.patientId);
                            }}
                          >
                            إلغاء
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle>العلامات الحيوية المسجلة</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {vitalSigns.map((vital) => (
                        <div key={vital.vitalId} className="p-4 border rounded-lg flex items-center justify-between">
                          <div>
                            <p className="font-medium">BP {vital.bloodPressure} | HR {vital.heartRate || "-"}</p>
                            <p className="text-sm text-muted-foreground">
                              Temp {vital.temperature || "-"} | RR {vital.respiratoryRate || "-"} | O2 {vital.oxygenSaturation || "-"}
                            </p>
                            <p className="text-xs text-muted-foreground">{vital.recordedAt}</p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditingVitalId(vital.vitalId);
                              setVitalForm({
                                patientId: vital.patientId.toString(),
                                temperature: vital.temperature || "",
                                bloodPressure: vital.bloodPressure || "",
                                heartRate: vital.heartRate || "",
                                respiratoryRate: vital.respiratoryRate || "",
                                oxygenSaturation: vital.oxygenSaturation || "",
                                weight: vital.weight || "",
                                height: vital.height || "",
                                recordedAt: vital.recordedAt ? new Date(vital.recordedAt).toISOString().slice(0, 16) : ""
                              });
                              void applyPatientMeasurements(vital.patientId.toString(), true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                      {vitalSigns.length === 0 && (
                        <p className="text-muted-foreground">اختر مريضاً لعرض أو إضافة العلامات الحيوية.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeTab === 'lab-results' && (
              <div className="space-y-6">
                {canEditProfile && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <TestTube className="h-5 w-5 mr-2" />
                        إضافة نتيجة تحليل جديدة
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="patientId">رقم المريض</Label>
                          <Input
                            id="patientId"
                            type="number"
                            value={newLabResult.patientId}
                            onChange={(e) => setNewLabResult({ ...newLabResult, patientId: e.target.value })}
                            placeholder="رقم المريض"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="testDate">تاريخ التحليل</Label>
                          <Input
                            id="testDate"
                            type="date"
                            value={newLabResult.testDate}
                            onChange={(e) => setNewLabResult({ ...newLabResult, testDate: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="testName">اسم التحليل</Label>
                          <Select
                            value={newLabResult.testName}
                            onValueChange={(value) => setNewLabResult({ ...newLabResult, testName: value })}
                          >
                            <SelectTrigger id="testName">
                              <SelectValue placeholder="اختر اسم التحليل" />
                            </SelectTrigger>
                            <SelectContent>
                              {labTestOptions.map((testName) => (
                                <SelectItem key={testName} value={testName}>
                                  {testName}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="testValue">القيمة</Label>
                          <Input
                            id="testValue"
                            value={newLabResult.testValue}
                            onChange={(e) => setNewLabResult({ ...newLabResult, testValue: e.target.value })}
                            placeholder="قيمة التحليل"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="unit">الوحدة</Label>
                          <Input
                            id="unit"
                            value={newLabResult.unit}
                            onChange={(e) => setNewLabResult({ ...newLabResult, unit: e.target.value })}
                            placeholder="مثال: mg/dL, g/dL"
                          />
                        </div>
                      </div>
                      <Button onClick={handleAddLabResult}>
                        <Plus className="h-4 w-4 mr-2" />
                        إضافة نتيجة تحليل
                      </Button>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle>نتائج التحاليل</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {labResults.map((result) => (
                        <div key={result.resultId} className="p-4 border rounded-lg">
                          {editingResult === result.resultId ? (
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>اسم التحليل</Label>
                                  <Input
                                    value={result.testName}
                                    onChange={(e) => {
                                      const updated = labResults.map(r =>
                                        r.resultId === result.resultId
                                          ? { ...r, testName: e.target.value }
                                          : r
                                      );
                                      setLabResults(updated);
                                    }}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>القيمة</Label>
                                  <Input
                                    value={result.testValue}
                                    onChange={(e) => {
                                      const updated = labResults.map(r =>
                                        r.resultId === result.resultId
                                          ? { ...r, testValue: e.target.value }
                                          : r
                                      );
                                      setLabResults(updated);
                                    }}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>الوحدة</Label>
                                  <Input
                                    value={result.unit}
                                    onChange={(e) => {
                                      const updated = labResults.map(r =>
                                        r.resultId === result.resultId
                                          ? { ...r, unit: e.target.value }
                                          : r
                                      );
                                      setLabResults(updated);
                                    }}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>تاريخ التحليل</Label>
                                  <Input
                                    type="date"
                                    value={result.testDate}
                                    onChange={(e) => {
                                      const updated = labResults.map(r =>
                                        r.resultId === result.resultId
                                          ? { ...r, testDate: e.target.value }
                                          : r
                                      );
                                      setLabResults(updated);
                                    }}
                                  />
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <Button onClick={() => handleUpdateLabResult(result.resultId)}>
                                  <Save className="h-4 w-4 mr-2" />
                                  حفظ
                                </Button>
                                <Button variant="outline" onClick={() => setEditingResult(null)}>
                                  إلغاء
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <TestTube className="h-5 w-5 text-muted-foreground" />
                                <div>
                                  <p className="font-medium">{result.testName}</p>
                                  <p className="text-sm text-muted-foreground">
                                    رقم المريض: {result.patientId} | {result.testDate}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-4">
                                <div className="text-right">
                                  <p className="font-medium">{result.testValue} {result.unit}</p>
                                </div>
                                {canEditProfile && (
                                  <div className="flex space-x-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => setEditingResult(result.resultId)}
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleDeleteLabResult(result.resultId)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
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
    </div>
  );
};

export default NurseProfile;
