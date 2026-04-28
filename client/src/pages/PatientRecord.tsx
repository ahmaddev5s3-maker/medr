import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Activity, ArrowRight, Edit, Plus, Save } from "lucide-react";
import { format } from "date-fns";
import PatientInfoCard from "@/components/dashboard/PatientInfoCard";
import VitalsChart from "@/components/dashboard/VitalsChart";
import PrescriptionNotes from "@/components/dashboard/PrescriptionNotes";
import { mockPrescriptions, type PatientProfile as DashboardPatientProfile, type VitalEntry } from "@/data/mockPatientData";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { patientAPI, nurseAPI } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface PatientProfileResponse {
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  profileData?: {
    age?: string;
    weight?: string;
    height?: string;
    bloodType?: string;
  };
}

interface VitalSignRecord {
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

const emptyVitalForm = {
  temperature: "",
  bloodPressure: "",
  heartRate: "",
  respiratoryRate: "",
  oxygenSaturation: "",
};

const PatientRecord = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [patient, setPatient] = useState<PatientProfileResponse | null>(null);
  const [vitals, setVitals] = useState<VitalSignRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingVitalId, setEditingVitalId] = useState<number | null>(null);
  const [vitalForm, setVitalForm] = useState(emptyVitalForm);

  const patientId = id ? parseInt(id, 10) : NaN;
  const canManageVitals = user?.role === "nurse" && !Number.isNaN(patientId);

  const loadPatientRecord = async () => {
    if (Number.isNaN(patientId)) return;

    setIsLoading(true);
    try {
      const [patientData, vitalsData] = await Promise.all([
        patientAPI.getProfile(patientId),
        patientAPI.getVitals(patientId),
      ]);

      setPatient(patientData);
      setVitals(vitalsData || []);
    } catch (error) {
      console.error("Error loading patient record:", error);
      toast({
        title: "خطأ",
        description: "فشل تحميل سجل المريض",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "patient" && patientId !== user.userId) {
      toast({
        title: "تم رفض الوصول",
        description: "لا يمكنك عرض ملفات المستخدمين الآخرين. يمكنك فقط عرض ملفك الشخصي.",
        variant: "destructive",
      });
      navigate("/patient_profile", { replace: true });
      return;
    }

    loadPatientRecord();
  }, [patientId, user?.role, user?.userId, navigate]);

  const chartVitals: VitalEntry[] = vitals
    .slice()
    .reverse()
    .map((vital) => {
      const [systolic = "0", diastolic = "0"] = (vital.bloodPressure || "").split("/");
      return {
        date: format(new Date(vital.recordedAt), "MMM dd"),
        bloodSugar: Number(vital.temperature || 0),
        systolic: Number(systolic),
        diastolic: Number(diastolic),
        heartRate: Number(vital.heartRate || 0),
        oxygenLevel: Number(vital.oxygenSaturation || 0),
      };
    });

  const dashboardPatient: DashboardPatientProfile | null = patient
    ? {
        id: String(patient.userId),
        fullName: patient.fullName,
        age: Number(patient.profileData?.age || 0),
        weight: Number(patient.profileData?.weight || 0),
        height: Number(patient.profileData?.height || 0),
        bloodType: patient.profileData?.bloodType || "Unknown",
        phone: patient.phone || "-",
        email: patient.email,
      }
    : null;

  const handleSaveVitals = async () => {
    if (!canManageVitals || !user?.userId) return;
    if (!vitalForm.bloodPressure.trim()) {
      toast({
        title: "خطأ",
        description: "ضغط الدم مطلوب",
        variant: "destructive",
      });
      return;
    }

    try {
      if (editingVitalId) {
        await nurseAPI.updateVitalSigns(user.userId, editingVitalId, {
          ...vitalForm,
          weight: patient.profileData?.weight?.toString() || "",
          height: patient.profileData?.height?.toString() || "",
        });
      } else {
        await nurseAPI.addVitalSigns(user.userId, {
          patientId,
          weight: patient.profileData?.weight?.toString() || "",
          height: patient.profileData?.height?.toString() || "",
          ...vitalForm,
        });
      }

      setEditingVitalId(null);
      setVitalForm(emptyVitalForm);
      await loadPatientRecord();

      toast({
        title: "نجاح",
        description: editingVitalId ? "تم تحديث العلامات الحيوية بنجاح" : "تمت إضافة العلامات الحيوية بنجاح",
      });
    } catch (error) {
      console.error("Error saving vital signs:", error);
      toast({
        title: "خطأ",
        description: "فشل حفظ العلامات الحيوية",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">جارٍ التحميل...</div>;
  }

  if (!patient || !dashboardPatient) {
    return <div className="min-h-screen flex items-center justify-center">المريض غير موجود</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to={user?.role === "nurse" ? "/nurse_profile" : "/doctor"}>
              <Button variant="ghost" size="icon">
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Activity className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">سجل المريض</h1>
              <p className="text-xs text-muted-foreground">العلامات الحيوية والملاحظات المباشرة للمريض</p>
            </div>
          </div>
          <div className="text-sm text-muted-foreground">
            {patient.fullName}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <PatientInfoCard patient={dashboardPatient} />

        {canManageVitals && (
          <Card>
            <CardHeader>
              <CardTitle>{editingVitalId ? "تحديث العلامات الحيوية" : "إضافة العلامات الحيوية"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="temperature">الحرارة</Label>
                  <Input id="temperature" value={vitalForm.temperature} onChange={(e) => setVitalForm({ ...vitalForm, temperature: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bloodPressure">ضغط الدم</Label>
                  <Input id="bloodPressure" value={vitalForm.bloodPressure} onChange={(e) => setVitalForm({ ...vitalForm, bloodPressure: e.target.value })} placeholder="120/80" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="heartRate">معدل النبض</Label>
                  <Input id="heartRate" value={vitalForm.heartRate} onChange={(e) => setVitalForm({ ...vitalForm, heartRate: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="respiratoryRate">معدل التنفس</Label>
                  <Input id="respiratoryRate" value={vitalForm.respiratoryRate} onChange={(e) => setVitalForm({ ...vitalForm, respiratoryRate: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="oxygenSaturation">تشبع الأكسجين</Label>
                  <Input id="oxygenSaturation" value={vitalForm.oxygenSaturation} onChange={(e) => setVitalForm({ ...vitalForm, oxygenSaturation: e.target.value })} />
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSaveVitals}>
                  {editingVitalId ? <Save className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                  {editingVitalId ? "تحديث العلامات الحيوية" : "إضافة العلامات الحيوية"}
                </Button>
                {editingVitalId && (
                  <Button variant="outline" onClick={() => {
                    setEditingVitalId(null);
                    setVitalForm(emptyVitalForm);
                  }}>
                    إلغاء
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {chartVitals.length > 0 && <VitalsChart vitals={chartVitals} />}

        <Card>
          <CardHeader>
            <CardTitle>آخر سجلات العلامات الحيوية</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {vitals.map((vital) => (
                <div key={vital.vitalId} className="p-4 border rounded-lg flex items-center justify-between">
                  <div>
                    <p className="font-medium">
                      BP {vital.bloodPressure} | HR {vital.heartRate || "-"} | Temp {vital.temperature || "-"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      RR {vital.respiratoryRate || "-"} | O2 {vital.oxygenSaturation || "-"} | W {vital.weight || "-"} | H {vital.height || "-"}
                    </p>
                    <p className="text-xs text-muted-foreground">{new Date(vital.recordedAt).toLocaleString()}</p>
                  </div>
                  {canManageVitals && (
                    <Button variant="outline" size="sm" onClick={() => {
                      setEditingVitalId(vital.vitalId);
                      setVitalForm({
                        temperature: vital.temperature || "",
                        bloodPressure: vital.bloodPressure || "",
                        heartRate: vital.heartRate || "",
                        respiratoryRate: vital.respiratoryRate || "",
                        oxygenSaturation: vital.oxygenSaturation || "",
                      });
                    }}>
                      <Edit className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              {vitals.length === 0 && (
                <p className="text-muted-foreground">لا توجد علامات حيوية مسجلة لهذا المريض بعد.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <PrescriptionNotes prescriptions={mockPrescriptions} />
      </main>
    </div>
  );
};

export default PatientRecord;
