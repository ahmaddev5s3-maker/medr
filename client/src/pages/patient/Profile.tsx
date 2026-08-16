import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, Edit, Save } from "lucide-react";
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

const Profile = () => {
  const { user } = useAuth();
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();

  const { toast } = useToast();

  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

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
  }, [patientId, user?.role, user?.userId, navigate]);

  const fetchPatientData = async () => {
    try {
      const id = patientId ? parseInt(patientId) : (user?.userId || 1);
      
      const patientData = await patientAPI.getProfile(id);
      setPatient(patientData);
      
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

  const isOwnProfile = !patientId || user?.userId === parseInt(patientId);
  const canEditProfile = (isOwnProfile && user?.role === 'patient') || user?.role === 'nurse' || user?.role === 'admin';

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

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="h-5 w-5 mr-2" />
                المعلومات الشخصية
              </CardTitle>
              <CardDescription>
                عرض وتحديث معلوماتك الشخصية والطبية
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
                    <SelectItem value="diabetes">السكري</SelectItem>
                    <SelectItem value="hypertension">ضغط الدم المرتفع</SelectItem>
                    <SelectItem value="heart_disease">أمراض القلب</SelectItem>
                    <SelectItem value="asthma">الربو</SelectItem>
                    <SelectItem value="arthritis">التهاب المفاصل</SelectItem>
                    <SelectItem value="kidney_disease">أمراض الكلى</SelectItem>
                    <SelectItem value="liver_disease">أمراض الكبد</SelectItem>
                    <SelectItem value="thyroid_disorder">اضطرابات الغدة الدرقية</SelectItem>
                    <SelectItem value="cancer">السرطان</SelectItem>
                    <SelectItem value="copd">الانسداد الرئوي المزمن (COPD)</SelectItem>
                    <SelectItem value="depression">الاكتئاب</SelectItem>
                    <SelectItem value="anxiety">القلق</SelectItem>
                    <SelectItem value="epilepsy">الصرع</SelectItem>
                    <SelectItem value="stroke">الجلطة</SelectItem>
                    <SelectItem value="psoriasis">الصدفية</SelectItem>
                    <SelectItem value="eczema">الأكزيما</SelectItem>
                    <SelectItem value="vitiligo">البهاق</SelectItem>
                    <SelectItem value="acne">حب الشباب</SelectItem>
                    <SelectItem value="other">أخرى</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
