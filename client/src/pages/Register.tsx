import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Activity, User, Mail, Lock, Phone, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { authAPI } from "@/services/api";
import {
  validateEmail,
  validatePassword,
  validatePhone,
  validateName,
  validateAge,
  validateWeight,
  validateHeight,
  validateMedicalId,
  validateYearsExperience
} from "@/lib/validation";

const Register = () => {
  const [role, setRole] = useState<"patient" | "doctor" | "admin" | "nurse">("patient");
  const [gender, setGender] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { register } = useAuth();
  const navigate = useNavigate();

  // Validation errors state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);

  const handleBlur = (fieldName: string, value: string, validator: (val: string) => any) => {
    setTouched(prev => ({ ...prev, [fieldName]: true }));
    const result = validator(value);
    if (!result.isValid) {
      setErrors(prev => ({ ...prev, [fieldName]: result.errorAr }));
    } else {
      setErrors(prev => ({ ...prev, [fieldName]: '' }));
    }
  };

  const handleEmailBlur = async (email: string) => {
    // First validate email format
    handleBlur('email', email, validateEmail);
    
    // If email format is valid, check if it exists in database
    const emailValidation = validateEmail(email);
    if (emailValidation.isValid) {
      setIsCheckingEmail(true);
      try {
        const result = await authAPI.checkEmail(email);
        if (result.exists) {
          setErrors(prev => ({ ...prev, email: result.errorAr || 'البريد الإلكتروني مسجل بالفعل' }));
        }
      } catch (error) {
        console.error('Error checking email:', error);
      } finally {
        setIsCheckingEmail(false);
      }
    }
  };

  const renderError = (fieldName: string) => {
    if (touched[fieldName] && errors[fieldName]) {
      return (
        <div className="flex items-center gap-1 text-sm text-destructive mt-1">
          <AlertCircle className="h-3 w-3" />
          <span>{errors[fieldName]}</span>
        </div>
      );
    }
    return null;
  };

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
      const gender = formData.get("gender") as string;
      const age = formData.get("age") as string;
      const bloodType = formData.get("bloodType") as string;
      const weight = formData.get("weight") as string;
      const height = formData.get("height") as string;
      const chronicDiseases = formData.get("chronicDiseases") as string;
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
          gender: gender || "Male",
          age,
          bloodType,
          weight,
          height,
          chronicDiseases,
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

      console.log('=== Client Registration Data ===');
      console.log('Register data being sent:', JSON.stringify(registerData, null, 2));

      await register(registerData);

      toast({
        title: "تم إنشاء الحساب بنجاح",
        description: `أهلاً بك في ميدتراك مستشفى اللاذقية! تم إنشاء حسابك كـ ${role === "patient" ? "مريض" : role === "doctor" ? "طبيب" : "ممرض"}.`,
      });

      navigate(".././login");
    } catch (error: any) {
      console.error("=== Client Registration Error ===");
      console.error("Error details:", JSON.stringify(error, null, 2));
      console.error("Error response:", error.response?.data);
      console.error("Error message:", error.message);
      console.error("Error status:", error.response?.status);
      
      // Handle validation errors
      if (error.response?.data?.details) {
        const errorDetails = error.response.data.details;
        const errorDetailsAr = error.response.data.detailsAr || errorDetails;
        
        toast({
          title: "فشل التسجيل",
          description: errorDetailsAr.join('\n'),
          variant: "destructive",
        });
      } else {
        toast({
          title: "فشل التسجيل",
          description: error.response?.data?.errorAr || error.response?.data?.error || "حدث خطأ أثناء التسجيل. حاول مرة أخرى.",
          variant: "destructive",
        });
      }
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
                    <Input 
                      id="firstName" 
                      name="firstName" 
                      placeholder="الاسم الأول" 
                      className="pr-9" 
                      required 
                      onBlur={(e) => handleBlur('firstName', e.target.value, (val) => validateName(val, 'الاسم الأول'))}
                    />
                  </div>
                  {renderError('firstName')}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="middleName">الاسم الأوسط</Label>
                  <div className="relative">
                    <User className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="middleName" 
                      name="middleName" 
                      placeholder="الاسم الأوسط" 
                      className="pr-9" 
                      required 
                      onBlur={(e) => handleBlur('middleName', e.target.value, (val) => validateName(val, 'الاسم الأوسط'))}
                    />
                  </div>
                  {renderError('middleName')}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">الاسم الأخير</Label>
                  <div className="relative">
                    <User className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="lastName" 
                      name="lastName" 
                      placeholder="الاسم الأخير" 
                      className="pr-9" 
                      required 
                      onBlur={(e) => handleBlur('lastName', e.target.value, (val) => validateName(val, 'الاسم الأخير'))}
                    />
                  </div>
                  {renderError('lastName')}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <div className="relative">
                    <Mail className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="email" 
                      name="email" 
                      type="email" 
                      placeholder="example@gmail.com" 
                      className="pr-9" 
                      required 
                      onBlur={(e) => handleEmailBlur(e.target.value)}
                      disabled={isCheckingEmail}
                    />
                  </div>
                  {renderError('email')}
                  {isCheckingEmail && (
                    <div className="text-sm text-muted-foreground mt-1">جاري التحقق من البريد الإلكتروني...</div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">رقم الهاتف</Label>
                <div className="relative">
                  <Phone className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="phone" 
                    name="phone" 
                    type="tel" 
                    placeholder="09XXXXXXXX" 
                    className="pr-9" 
                    required 
                    onBlur={(e) => handleBlur('phone', e.target.value, validatePhone)}
                  />
                </div>
                {renderError('phone')}
              </div>

              {role === "patient" && (
                <div className="space-y-2">
                  <Label htmlFor="gender">الجنس</Label>
                  <Select name="gender" value={gender} onValueChange={setGender}>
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
              )}

              {role === "patient" && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="age">العمر</Label>
                    <Input 
                      id="age" 
                      name="age" 
                      type="number" 
                      placeholder="العمر" 
                      required 
                      onBlur={(e) => handleBlur('age', e.target.value, validateAge)}
                    />
                    {renderError('age')}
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
                    <Input 
                      id="weight" 
                      name="weight" 
                      type="number" 
                      placeholder="كجم" 
                      onBlur={(e) => handleBlur('weight', e.target.value, validateWeight)}
                    />
                    {renderError('weight')}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="height">الطول (سم)</Label>
                    <Input 
                      id="height" 
                      name="height" 
                      type="number" 
                      placeholder="سم" 
                      onBlur={(e) => handleBlur('height', e.target.value, validateHeight)}
                    />
                    {renderError('height')}
                  </div>
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor="chronicDiseases">الأمراض المزمنة</Label>
                    <Select name="chronicDiseases">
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
              )}

              {role === "doctor" && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="medicalId">الرقم الطبي / الترخيص</Label>
                    <Input 
                      id="medicalId" 
                      name="medicalId" 
                      placeholder="رقم الترخيص" 
                      required 
                      onBlur={(e) => handleBlur('medicalId', e.target.value, validateMedicalId)}
                    />
                    {renderError('medicalId')}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="specialization">التخصص</Label>
                    <Select name="specialization" required>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر التخصص" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="أمراض القلب">أمراض القلب</SelectItem>
                        <SelectItem value="أمراض الأعصاب">أمراض الأعصاب</SelectItem>
                        <SelectItem value="طب الأطفال">طب الأطفال</SelectItem>
                        <SelectItem value="الجلدية">الجلدية</SelectItem>
                        <SelectItem value="العظام">العظام</SelectItem>
                        <SelectItem value="النسائية والتوليد">النسائية والتوليد</SelectItem>
                        <SelectItem value="العيون">العيون</SelectItem>
                        <SelectItem value="الأنف والأذن والحنجرة">الأنف والأذن والحنجرة</SelectItem>
                        <SelectItem value="الطب النفسي">الطب النفسي</SelectItem>
                        <SelectItem value="المسالك البولية">المسالك البولية</SelectItem>
                        <SelectItem value="الجهاز الهضمي">الجهاز الهضمي</SelectItem>
                        <SelectItem value="الصدرية">الصدرية</SelectItem>
                        <SelectItem value="الكلى">الكلى</SelectItem>
                        <SelectItem value="الغدد الصماء">الغدد الصماء</SelectItem>
                        <SelectItem value="الروماتيزم">الروماتيزم</SelectItem>
                        <SelectItem value="الأورام">الأورام</SelectItem>
                        <SelectItem value="أمراض الدم">أمراض الدم</SelectItem>
                        <SelectItem value="الأمراض المعدية">الأمراض المعدية</SelectItem>
                        <SelectItem value="الجراحة العامة">الجراحة العامة</SelectItem>
                        <SelectItem value="جراحة الأعصاب">جراحة الأعصاب</SelectItem>
                        <SelectItem value="جراحة القلب">جراحة القلب</SelectItem>
                        <SelectItem value="الجراحة التجميلية">الجراحة التجميلية</SelectItem>
                        <SelectItem value="جراحة العظام">جراحة العظام</SelectItem>
                        <SelectItem value="vascular_surgery">جراحة الأوعية</SelectItem>
                        <SelectItem value="pediatric_surgery">جراحة الأطفال</SelectItem>
                        <SelectItem value="general_medicine">الطب الباطني العام</SelectItem>
                        <SelectItem value="family_medicine">طب الأسرة</SelectItem>
                        <SelectItem value="emergency_medicine">طب الطوارئ</SelectItem>
                        <SelectItem value="anesthesiology">التخدير</SelectItem>
                        <SelectItem value="radiology">الأشعة</SelectItem>
                        <SelectItem value="pathology">علم الأمراض</SelectItem>
                        <SelectItem value="forensic_medicine">الطب الشرعي</SelectItem>
                        <SelectItem value="other">أخرى</SelectItem>
                      </SelectContent>
                    </Select>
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
                    <Input 
                      id="medicalId" 
                      name="medicalId" 
                      placeholder="رقم الترخيص" 
                      required 
                      onBlur={(e) => handleBlur('medicalId', e.target.value, validateMedicalId)}
                    />
                    {renderError('medicalId')}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">القسم</Label>
                    <Select name="department" required>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر القسم" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="icu">العناية المركزة</SelectItem>
                        <SelectItem value="emergency">الطوارئ</SelectItem>
                        <SelectItem value="surgery">الجراحة</SelectItem>
                        <SelectItem value="pediatrics">طب الأطفال</SelectItem>
                        <SelectItem value="cardiology">أمراض القلب</SelectItem>
                        <SelectItem value="neurology">أمراض الأعصاب</SelectItem>
                        <SelectItem value="orthopedics">العظام</SelectItem>
                        <SelectItem value="oncology">الأورام</SelectItem>
                        <SelectItem value="gynecology">النسائية والتوليد</SelectItem>
                        <SelectItem value="dialysis">الغسيل الكلوي</SelectItem>
                        <SelectItem value="radiology">الأشعة</SelectItem>
                        <SelectItem value="laboratory">المختبر</SelectItem>
                        <SelectItem value="pharmacy">الصيدلية</SelectItem>
                        <SelectItem value="internal_medicine">الطب الباطني</SelectItem>
                        <SelectItem value="general_ward">الجناح العام</SelectItem>
                        <SelectItem value="rehabilitation">إعادة التأهيل</SelectItem>
                        <SelectItem value="palliative_care">الرعاية التلطيفية</SelectItem>
                        <SelectItem value="neonatal">حديثي الولادة</SelectItem>
                        <SelectItem value="burn_unit">وحدة الحروق</SelectItem>
                        <SelectItem value="infection_control">مكافحة العدوى</SelectItem>
                        <SelectItem value="quality_assurance">ضمان الجودة</SelectItem>
                        <SelectItem value="training">التدريب والتعليم</SelectItem>
                        <SelectItem value="administration">الإدارة</SelectItem>
                        <SelectItem value="other">أخرى</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="shift">الوردية</Label>
                    <Select name="shift" required>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر الوردية" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Morning">النهار</SelectItem>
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
                      name="yearsExperience" 
                      type="number" 
                      placeholder="سنوات الخبرة" 
                      required 
                      onBlur={(e) => handleBlur('yearsExperience', e.target.value, validateYearsExperience)}
                    />
                    {renderError('yearsExperience')}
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
                  <Input 
                    id="password" 
                    name="password" 
                    type="password" 
                    placeholder="••••••••" 
                    className="pr-9" 
                    required 
                    onBlur={(e) => handleBlur('password', e.target.value, validatePassword)}
                  />
                </div>
                {renderError('password')}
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
