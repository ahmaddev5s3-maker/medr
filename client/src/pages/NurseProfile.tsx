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
  Stethoscope
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { nurseAPI, patientAPI } from "@/services/api";
import Navbar from "@/components/Navbar";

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

  // Form states
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    medicalId: "",
    department: "",
    certifications: "",
    shift: "",
    yearsExperience: ""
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
  }, [nurseId, user?.role, user?.userId, navigate]);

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
          department: nurseData.profileData?.department || "",
          certifications: nurseData.profileData?.certifications || "",
          shift: nurseData.profileData?.shift || "",
          yearsExperience: nurseData.profileData?.yearsExperience?.toString() || ""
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

      <div className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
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
                {isEditing ? "حفظ التغييرات" : "تعديل الملف الشخصي"}
              </Button>
            )}
          </div>

          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="profile">الملف الشخصي</TabsTrigger>
              <TabsTrigger value="lab-results">نتائج التحاليل</TabsTrigger>
              <TabsTrigger value="vital-signs">العلامات الحيوية</TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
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
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="vital-signs">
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
            </TabsContent>

            {/* Lab Results Tab */}
            <TabsContent value="lab-results">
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
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default NurseProfile;
