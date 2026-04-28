import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Activity, User, Mail, Lock, Phone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const Register = () => {
  const [role, setRole] = useState<"patient" | "doctor" | "admin" | "nurse">("patient");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const formData = new FormData(e.currentTarget);

      const firstName = formData.get("firstName") as string;
      const middleName = formData.get("middleName") as string;
      const lastName = formData.get("lastName") as string;
      const email = formData.get("email") as string;
      const phone = formData.get("phone") as string;
      const password = formData.get("password") as string;
      const age = formData.get("age") as string;
      const bloodType = formData.get("bloodType") as string;
      const weight = formData.get("weight") as string;
      const height = formData.get("height") as string;
      const medicalId = formData.get("medicalId") as string;
      const specialization = formData.get("specialization") as string;
      const certifications = formData.get("certifications") as string;
      const department = formData.get("department") as string;
      const shift = formData.get("shift") as string;
      const yearsExperience = formData.get("yearsExperience") as string;

      if (!firstName || !middleName || !lastName || !email || !phone || !password) {
        toast({
          title: "خطأ",
          description: "يرجى تعبئة جميع الحقول المطلوبة",
          variant: "destructive",
        });
        return;
      }

      const fullName = `${firstName} ${middleName} ${lastName}`;

      const registerData = {
        firstName,
        middleName,
        lastName,
        fullName,
        email,
        password,
        role,
        phone,
        ...(role === "patient" && {
          age,
          bloodType,
          weight,
          height,
        }),
        ...(role === "doctor" && {
          medicalId,
          specialization,
          certifications,
        }),
        ...(role === "nurse" && {
          medicalId,
          department,
          certifications,
          shift,
          yearsExperience,
        }),
      };

      await register(registerData);

      toast({
        title: "تم إنشاء الحساب بنجاح",
        description: `أهلاً بك في ميدتراك مستشفى اللاذقية! تم إنشاء حسابك كـ ${role === "patient" ? "مريض" : role === "doctor" ? "طبيب" : "ممرض"}.`,
      });

      navigate(".././login");
    } catch (error: any) {
      console.error("Registration error:", error);
      toast({
        title: "فشل التسجيل",
        description: error.response?.data?.error || "حدث خطأ أثناء التسجيل. حاول مرة أخرى.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center justify-center px-4 py-8">
        <Card className="w-full max-w-lg">
          <CardHeader className="space-y-2 text-center">
            <div className="flex justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                <Activity className="h-6 w-6 text-primary-foreground" />
              </div>
            </div>
            <CardTitle className="text-2xl">إنشاء حساب جديد</CardTitle>
            <CardDescription>انضم إلى ميدتراك مستشفى اللاذقية كمريض أو طبيب أو ممرض</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label>أنا</Label>
                <Select value={role} onValueChange={(value) => setRole(value as "patient" | "doctor" | "nurse")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="patient">مريض</SelectItem>
                    <SelectItem value="doctor">طبيب</SelectItem>
                    <SelectItem value="nurse">ممرض</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">الاسم الأول</Label>
                  <div className="relative">
                    <User className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input id="firstName" name="firstName" placeholder="الاسم الأول" className="pr-9" required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="middleName">الاسم الأوسط</Label>
                  <div className="relative">
                    <User className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input id="middleName" name="middleName" placeholder="الاسم الأوسط" className="pr-9" required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">الاسم الأخير</Label>
                  <div className="relative">
                    <User className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input id="lastName" name="lastName" placeholder="الاسم الأخير" className="pr-9" required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <div className="relative">
                    <Mail className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input id="email" name="email" type="email" placeholder="البريد الإلكتروني" className="pr-9" required />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">رقم الهاتف</Label>
                <div className="relative">
                  <Phone className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input id="phone" name="phone" type="tel" placeholder="+963 5XX XXX XXXX" className="pr-9" required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">الجنس</Label>
                <Select name="gender">
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الجنس" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">ذكر</SelectItem>
                    <SelectItem value="Female">أنثى</SelectItem>
                    <SelectItem value="Other">أخرى</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {role === "patient" && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="age">العمر</Label>
                    <Input id="age" name="age" type="number" placeholder="العمر" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bloodType">فصيلة الدم</Label>
                    <Select name="bloodType">
                      <SelectTrigger><SelectValue placeholder="اختر" /></SelectTrigger>
                      <SelectContent>
                        {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bt) => (
                          <SelectItem key={bt} value={bt}>{bt}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="weight">الوزن (كجم)</Label>
                    <Input id="weight" name="weight" type="number" placeholder="كجم" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="height">الطول (سم)</Label>
                    <Input id="height" name="height" type="number" placeholder="سم" />
                  </div>
                </div>
              )}

              {role === "doctor" && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="medicalId">الرقم الطبي / الترخيص</Label>
                    <Input id="medicalId" name="medicalId" placeholder="رقم الترخيص" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="specialization">التخصص</Label>
                    <Input id="specialization" name="specialization" placeholder="مثال: أمراض القلب" required />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor="certifications">الشهادات</Label>
                    <Input id="certifications" name="certifications" placeholder="شهادات البورد" />
                  </div>
                </div>
              )}

              {role === "nurse" && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="medicalId">الرقم الطبي / الترخيص</Label>
                    <Input id="medicalId" name="medicalId" placeholder="رقم الترخيص" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">القسم</Label>
                    <Input id="department" name="department" placeholder="مثال: العناية المركزة" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="shift">الوردية</Label>
                    <Select name="shift" required>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر الوردية" />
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
                    <Input id="yearsExperience" name="yearsExperience" type="number" placeholder="سنوات الخبرة" required />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor="certifications">الشهادات</Label>
                    <Input id="certifications" name="certifications" placeholder="شهادات البورد" />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="password">كلمة المرور</Label>
                <div className="relative">
                  <Lock className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input id="password" name="password" type="password" placeholder="••••••••" className="pr-9" required />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "جارٍ التسجيل..." : "إنشاء الحساب"}
              </Button>
            </form>
            <div className="mt-6 text-center text-sm text-muted-foreground">
              لديك حساب بالفعل؟{" "}
              <Link to="/login" className="font-medium text-primary hover:underline">
                سجّل الدخول
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Register;
