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
  UserCheck
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { patientAPI } from "@/services/api";
import Navbar from "@/components/Navbar";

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
    console.log(patientId);
  }, [patientId, user?.role, user?.userId, navigate]);

  const fetchPatientData = async () => {
    try {
      console.log('fetchPatientData called');
      console.log('patientId from URL:', patientId);
      console.log('user from auth:', user);
      
      // Use current user ID if no patientId in URL, otherwise use URL parameter
      const id = patientId ? parseInt(patientId) : (user?.userId || 1);
      console.log('Final ID to fetch:', id);
      
      if (!id || id === 1) {
        console.warn('Using fallback ID 1 - this might indicate an issue');
      }
      
      // Fetch all data in parallel
      const [patientData, labTestsData, notesData, reportsData, integrationsData] = await Promise.all([
        patientAPI.getProfile(id),
        patientAPI.getLabTests(id),
        patientAPI.getNotes(id),
        patientAPI.getReports(id),
        patientAPI.getIntegrations(id)
      ]);
      
      console.log('Received patientData:', patientData);
      console.log('Received labTestsData:', labTestsData);
      console.log('Received notesData:', notesData);
      console.log('Received reportsData:', reportsData);
      console.log('Received integrationsData:', integrationsData);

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
      } else {
        console.error('No patient data received');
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
      console.log('Updating profile for ID:', id);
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
      console.log('Adding lab test for ID:', id);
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
      console.log('Adding note for ID:', id);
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
      console.log('Adding report for ID:', id);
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

          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="profile">الملف الشخصي</TabsTrigger>
              <TabsTrigger value="lab-tests">التحاليل</TabsTrigger>
              <TabsTrigger value="notes">الملاحظات الطبية</TabsTrigger>
              <TabsTrigger value="reports">التقارير</TabsTrigger>
              <TabsTrigger value="vitals">العلامات الحيوية</TabsTrigger>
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
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="chronicDiseases">الأمراض المزمنة</Label>
                    <Textarea
                      id="chronicDiseases"
                      value={profileForm.chronicDiseases}
                      onChange={(e) => setProfileForm({ ...profileForm, chronicDiseases: e.target.value })}
                      disabled={!isEditing}
                      placeholder="اذكر أي أمراض مزمنة أو حالات صحية"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Lab Tests Tab */}
            <TabsContent value="lab-tests">
              <div className="space-y-6">
                {canAddLabTests && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <TestTube className="h-5 w-5 mr-2" />
                        إضافة تحليل جديد
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="testName">اسم التحليل</Label>
                          <Input
                            id="testName"
                            value={newLabTest.testName}
                            onChange={(e) => setNewLabTest({ ...newLabTest, testName: e.target.value })}
                            placeholder="مثال: غلوكوز، هيموغلوبين"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="testValue">القيمة</Label>
                          <Input
                            id="testValue"
                            type="number"
                            value={newLabTest.testValue}
                            onChange={(e) => setNewLabTest({ ...newLabTest, testValue: e.target.value })}
                            placeholder="قيمة التحليل"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="unit">الوحدة</Label>
                          <Input
                            id="unit"
                            value={newLabTest.unit}
                            onChange={(e) => setNewLabTest({ ...newLabTest, unit: e.target.value })}
                            placeholder="مثال: mg/dL, g/dL"
                          />
                        </div>
                      </div>
                      <Button onClick={handleAddLabTest}>
                        <Plus className="h-4 w-4 mr-2" />
                        إضافة تحليل
                      </Button>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle>أحدث التحاليل</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {labTests.map((test) => (
                        <div key={test.resultId} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center space-x-4">
                            <TestTube className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">{test.testName}</p>
                              <p className="text-sm text-muted-foreground">{test.testDate}</p>
                              {test.department && (
                                <p className="text-xs text-blue-600">بواسطة: {test.nurseName || `الممرض ${test.addedByNurseId}`} ({test.department})</p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{test.testValue} {test.unit}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Medical Notes Tab */}
            <TabsContent value="notes">
              <div className="space-y-6">
                {canAddNotes && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <FileText className="h-5 w-5 mr-2" />
                        إضافة ملاحظة طبية
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="noteContent">محتوى الملاحظة</Label>
                        <Textarea
                          id="noteContent"
                          value={newNote.content}
                          onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                          placeholder="Enter medical note..."
                          rows={4}
                        />
                      </div>
                      <Button onClick={handleAddNote}>
                        <Plus className="h-4 w-4 mr-2" />
                        إضافة ملاحظة
                      </Button>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle>الملاحظات الطبية</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {medicalNotes.map((note) => (
                        <div key={note.noteId} className="p-4 border rounded-lg">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              {note.role === 'doctor' ? (
                                <Stethoscope className="h-4 w-4 text-blue-500" />
                              ) : (
                                <UserCheck className="h-4 w-4 text-green-500" />
                              )}
                              <span className="font-medium">{note.createdBy}</span>
                              <Badge variant="outline">{note.role}</Badge>
                            </div>
                            <span className="text-sm text-muted-foreground">{note.createdAt}</span>
                          </div>
                          <p className="text-sm">{note.content}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>التكاملات الطبية</CardTitle>
                    <CardDescription>
                      التكاملات المرتبطة بهذا المريض من قبل الطبيب
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {medicalIntegrations.map((integration) => (
                        <div key={integration.id} className="p-4 border rounded-lg">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-medium">{integration.title}</h3>
                              <p className="text-xs text-muted-foreground">بواسطة: {integration.createdBy}</p>
                            </div>
                            <Badge variant={integration.status === 'completed' ? 'default' : integration.status === 'in-progress' ? 'secondary' : 'outline'}>
                              {integration.status}
                            </Badge>
                          </div>
                          <p className="text-sm">{integration.description}</p>
                          <p className="text-xs text-muted-foreground mt-2">{integration.createdAt}</p>
                        </div>
                      ))}
                      {medicalIntegrations.length === 0 && (
                        <p className="text-muted-foreground text-sm">لا توجد تكاملات طبية لهذا المريض حتى الآن.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Medical Reports Tab */}
            <TabsContent value="reports">
              <div className="space-y-6">
                {canAddReports && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <FileText className="h-5 w-5 mr-2" />
                        إضافة تقرير طبي
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="reportTitle">عنوان التقرير</Label>
                        <Input
                          id="reportTitle"
                          value={newReport.title}
                          onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
                          placeholder="أدخل عنوان التقرير"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="reportContent">محتوى التقرير</Label>
                        <Textarea
                          id="reportContent"
                          value={newReport.content}
                          onChange={(e) => setNewReport({ ...newReport, content: e.target.value })}
                          placeholder="أدخل محتوى التقرير بالتفصيل..."
                          rows={6}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="recommendations">التوصيات</Label>
                        <Textarea
                          id="recommendations"
                          value={newReport.recommendations}
                          onChange={(e) => setNewReport({ ...newReport, recommendations: e.target.value })}
                          placeholder="أدخل التوصيات الطبية..."
                          rows={4}
                        />
                      </div>
                      <Button onClick={handleAddReport}>
                        <Plus className="h-4 w-4 mr-2" />
                        إضافة تقرير
                      </Button>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle>التقارير الطبية</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {medicalReports.map((report) => (
                        <div key={report.reportId} className="p-4 border rounded-lg">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-medium">{report.title}</h3>
                            <span className="text-sm text-muted-foreground">{report.createdAt}</span>
                          </div>
                          <p className="text-sm mb-2">{report.content}</p>
                          <div className="border-t pt-2">
                            <p className="text-sm font-medium text-blue-600">التوصيات:</p>
                            <p className="text-sm">{report.recommendations}</p>
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">بواسطة: {report.createdBy}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Vital Signs Tab */}
            <TabsContent value="vitals">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Heart className="h-5 w-5 mr-2" />
                    العلامات الحيوية
                  </CardTitle>
                  <CardDescription>
                    مراقبة العلامات الحيوية للمريض واتجاهاتها
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Heart className="h-4 w-4 text-red-500" />
                        <span className="text-sm font-medium">ضغط الدم</span>
                      </div>
                      <p className="text-2xl font-bold">120/80</p>
                      <p className="text-xs text-muted-foreground">mmHg</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Activity className="h-4 w-4 text-blue-500" />
                        <span className="text-sm font-medium">معدل النبض</span>
                      </div>
                      <p className="text-2xl font-bold">72</p>
                      <p className="text-xs text-muted-foreground">bpm</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Activity className="h-4 w-4 text-green-500" />
                        <span className="text-sm font-medium">سكر الدم</span>
                      </div>
                      <p className="text-2xl font-bold">95</p>
                      <p className="text-xs text-muted-foreground">mg/dL</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Activity className="h-4 w-4 text-purple-500" />
                        <span className="text-sm font-medium">مستوى الأكسجين</span>
                      </div>
                      <p className="text-2xl font-bold">98</p>
                      <p className="text-xs text-muted-foreground">%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default PatientProfile;
