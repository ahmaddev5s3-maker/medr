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
  AlertCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { authAPI, doctorAPI } from "@/services/api";
import Navbar from "@/components/Navbar";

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
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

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
        throw new Error('Doctor ID is missing');
      }

      console.log('Updating doctor profile for ID:', doctorId);
      
      await doctorAPI.updateProfile(doctorId, profileForm);

      // Refresh doctor data
      await fetchDoctorData(doctorId);
      setIsEditing(false);

      toast({
        title: "نجاح",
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

      <div className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header with Stats */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                <Stethoscope className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">{doctor.fullName}</h1>
                <p className="text-muted-foreground">ملف الطبيب</p>
              </div>
            </div>
            {canEditProfile && (
              <Button
                onClick={() => setIsEditing(!isEditing)}
                variant={isEditing ? "outline" : "default"}
              >
                {isEditing ? (
                  <>
                    <User className="h-4 w-4 mr-2" />
                    إلغاء
                  </>
                ) : (
                  <>
                    <Edit className="h-4 w-4 mr-2" />
                    تعديل الملف الشخصي
                  </>
                )}
              </Button>
            )}
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">إجمالي المرضى</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{doctor.patientCount || 0}</div>
                <p className="text-xs text-muted-foreground">المرضى المكلّفون حالياً</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">المواعيد النهائية القادمة</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{doctor.upcomingDeadlines?.length || 0}</div>
                <p className="text-xs text-muted-foreground">مهام تحتاج إلى متابعة</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">التخصص</CardTitle>
                <Award className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg font-semibold">{doctor.profileData?.specialization || "غير محدد"}</div>
                <p className="text-xs text-muted-foreground">التخصص الطبي</p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="profile">الملف الشخصي</TabsTrigger>
              <TabsTrigger value="deadlines">المواعيد النهائية</TabsTrigger>
              <TabsTrigger value="medical">طبي</TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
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
                      <Input
                        id="specialization"
                        value={profileForm.specialization}
                        onChange={(e) => setProfileForm({ ...profileForm, specialization: e.target.value })}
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
            </TabsContent>

            {/* Deadlines Tab */}
            <TabsContent value="deadlines">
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
            </TabsContent>

            {/* Medical Tab */}
            <TabsContent value="medical">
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
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Activity className="h-5 w-5 mr-2" />
                      التكامل الطبي
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {canAddIntegrations && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="integrationPatient">المريض</Label>
                            <Select
                              value={newIntegration.patientId}
                              onValueChange={(value) => {
                                const selectedPatient = patients.find(
                                  (patient) => patient.id === parseInt(value, 10)
                                );
                                setNewIntegration({
                                  ...newIntegration,
                                  patientId: value,
                                  patientName: selectedPatient?.name || ""
                                });
                              }}
                            >
                              <SelectTrigger id="integrationPatient">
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
                            <Label htmlFor="integrationTitle">العنوان</Label>
                            <Input
                              id="integrationTitle"
                              placeholder="عنوان التكامل"
                              value={newIntegration.title}
                              onChange={(e) => setNewIntegration({ ...newIntegration, title: e.target.value })}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="integrationDescription">الوصف</Label>
                          <Textarea
                            id="integrationDescription"
                            placeholder="وصف التكامل..."
                            value={newIntegration.description}
                            onChange={(e) => setNewIntegration({ ...newIntegration, description: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="integrationStatus">الحالة</Label>
                          <Select
                            value={newIntegration.status}
                            onValueChange={(value) => setNewIntegration({ ...newIntegration, status: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="اختر الحالة" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">قيد الانتظار</SelectItem>
                              <SelectItem value="in-progress">قيد التنفيذ</SelectItem>
                              <SelectItem value="completed">مكتمل</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Button onClick={handleAddMedicalIntegration}>
                          <Plus className="h-4 w-4 mr-2" />
                          إضافة تكامل
                        </Button>
                      </div>
                    )}

                    <div className="space-y-4">
                      {medicalIntegrations.map((integration) => (
                        <div key={integration.id} className="p-4 border rounded-lg">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-semibold">{integration.title}</h3>
                            <Badge variant={integration.status === 'completed' ? 'default' : integration.status === 'in-progress' ? 'secondary' : 'outline'}>
                              {integration.status}
                            </Badge>
                          </div>
                          {integration.patientName && (
                            <p className="text-sm text-muted-foreground mb-2">المريض: {integration.patientName}</p>
                          )}
                          <p className="text-sm text-muted-foreground mb-2">{integration.description}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(integration.createdAt).toLocaleString()}
                          </p>
                        </div>
                      ))}
                      {medicalIntegrations.length === 0 && (
                        <p className="text-muted-foreground text-center py-8">
                          لا توجد تكاملات طبية بعد
                        </p>
                      )}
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

export default DoctorProfile;
