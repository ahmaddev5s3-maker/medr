import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, BarChart3, FileText, Shield, Stethoscope, UserCheck, Search, CalendarPlus, Heart, TestTube, Clock, User, ChevronDown } from "lucide-react";
import Navbar from "@/components/Navbar";
import NewsTicker from "@/components/NewsTicker";
import { useAuth } from "@/contexts/AuthContext";
import { authAPI, patientAPI } from "@/services/api";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { isDoctorMatchForDisease, getDiseaseNameAr, getSpecialtyNamesArForDisease } from "@/data/diseaseSpecialtyMapping";

const Homepage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<{
    patients: Array<{ id: number; name: string; email: string }>;
    nurses: Array<{ id: number; name: string; email: string }>;
    doctors: Array<{ id: number; name: string; email: string; specialization?: string }>;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchRole, setSearchRole] = useState("all");
  const [patientProfile, setPatientProfile] = useState<any>(null);
  const [recommendedDoctors, setRecommendedDoctors] = useState<Array<{ id: number; name: string; email: string; specialization?: string }>>([]);
  
  // Typing animation for hospital name
  const [typedText, setTypedText] = useState("");
  const fullText = "مستشفى اللاذقية ميدتراك";
  
  useEffect(() => {
    let index = 0;
    
    const startTyping = () => {
      index = 0;
      setTypedText("");
      
      const typingInterval = setInterval(() => {
        if (index < fullText.length) {
          setTypedText(fullText.substring(0, index + 1));
          index++;
        } else {
          clearInterval(typingInterval);
        }
      }, 200); // Speed of typing (200ms per character - slower)
    };
    
    // Start typing immediately
    startTyping();
    
    // Repeat every minute (60000ms)
    const repeatInterval = setInterval(() => {
      startTyping();
    }, 60000);
    
    return () => {
      clearInterval(repeatInterval);
    };
  }, []);

  useEffect(() => {
    fetchUsers();
    if (user?.role === 'patient') {
      fetchPatientProfile();
    }
  }, [user]);

  const fetchPatientProfile = async () => {
    try {
      if (user?.userId) {
        const profile = await patientAPI.getProfile(user.userId);
        setPatientProfile(profile);

        // Get recommended doctors based on chronic disease using centralized mapping
        if (profile.profileData?.chronicDiseases && profile.profileData.chronicDiseases !== 'none') {
          const usersData = await authAPI.getAllUsers();
          const patientDisease = profile.profileData.chronicDiseases;
          
          // Filter doctors that match the patient's disease
          const recommended = usersData.doctors.filter(
            (doctor: any) => isDoctorMatchForDisease(doctor.specialization, patientDisease)
          );
          setRecommendedDoctors(recommended);
        }
      }
    } catch (error) {
      console.error('Error fetching patient profile:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const usersData = await authAPI.getAllUsers();
      setUsers(usersData);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = users?.patients?.filter(
    (patient) =>
      (searchRole === "all" || searchRole === "patient") &&
      (patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.email.toLowerCase().includes(searchTerm.toLowerCase())),
  ) || [];

  const filteredNurses = users?.nurses?.filter(
    (nurse) =>
      (searchRole === "all" || searchRole === "nurse") &&
      (nurse.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        nurse.email.toLowerCase().includes(searchTerm.toLowerCase())),
  ) || [];

  const filteredDoctors = users?.doctors?.filter(
    (doctor) =>
      (searchRole === "all" || searchRole === "doctor") &&
      (doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.email.toLowerCase().includes(searchTerm.toLowerCase())),
  ) || [];

  const handleBlockedProfileClick = () => {
    toast({
      title: "تم رفض الوصول",
      description: "لا يمكنك عرض ملفات المستخدمين الآخرين. يمكنك فقط عرض ملفك الشخصي.",
      variant: "destructive",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex min-h-[calc(100vh-64px)] items-center justify-center">
          <div className="text-center">جارٍ تحميل المستخدمين...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Navigation Header */}
      <nav className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b shadow-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-8 py-2">
            <a href="#hero" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              الرئيسية
            </a>
           
            <a href="#medical-record" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              الملف الطبي
            </a>
            <a href="#about" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              من نحن
            </a>
            <a href="#footer" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              تواصل معنا
            </a>
          </div>
        </div>
      </nav>

      <NewsTicker />

      <section id="hero" className="hero-section w-full space-y-6 px-4 py-48 text-center sm:px-6 lg:px-8 shadow-2xl">
        <div className="hero-background">
          <video autoPlay loop muted playsInline>
            <source src="/d1061a241ad17679c33caac7c957a5d2.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="hero-content">
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            <span className="text-white">
              {typedText}
              <span className="animate-pulse">|</span>
            </span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-white">
            منصة مستشفى اللاذقية للرعاية الصحية الاحترافية لتتبع الاستجابة للعلاج، وتوحيد السجلات الطبية، وتمكين التواصل السلس بين الطبيب والمريض.
          </p>
          <button
            onClick={() => {
              const nextSection = user && user.role === 'patient' && recommendedDoctors.length > 0
                ? document.getElementById('recommended-doctors')
                : user && user.role === 'patient'
                ? document.getElementById('medical-record')
                : user && (user.role === 'doctor' || user.role === 'nurse')
                ? document.getElementById('user-control-panel')
                : document.getElementById('about');
              if (nextSection) {
                nextSection.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="mt-8 p-4 rounded-full bg-white/20 hover:bg-white/30 transition-all duration-300 animate-bounce"
          >
            <ChevronDown className="h-10 w-10 text-white" />
          </button>
        </div>
      </section>

      {user && user.role === 'patient' && recommendedDoctors.length > 0 && (
        <section id="recommended-doctors" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <h2 className="mb-2 text-center text-3xl font-bold">الأطباء الموصى بهم</h2>
          <p className="mb-6 text-center text-muted-foreground">
            بناءً على حالتك الصحية: {patientProfile?.profileData?.chronicDiseases ? getDiseaseNameAr(patientProfile.profileData.chronicDiseases) : ''}
          </p>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {recommendedDoctors.map((doctor) => {
              const patientDisease = patientProfile?.profileData?.chronicDiseases || "none";
              const specialtyNames = getSpecialtyNamesArForDisease(patientDisease);
              
              return (
                <Card key={doctor.id} className="transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20 border-blue-200">
                  <CardHeader className="bg-blue-50 dark:bg-blue-900/20">
                    <CardTitle className="flex items-center text-blue-700 dark:text-blue-300">
                      <Stethoscope className="mr-2 h-5 w-5" />
                      {doctor.name}
                      <Badge className="mr-2 bg-blue-500">موصى به</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">{doctor.email}</p>
                      {doctor.specialization && (
                        <Badge variant="secondary" className="mt-2">
                          {doctor.specialization}
                        </Badge>
                      )}
                      {patientDisease !== "none" && (
                        <p className="text-xs text-blue-600 mt-2">
                          متخصص في: {specialtyNames.join("، ")}
                        </p>
                      )}
                      <Link 
                        to={`/patient_profile`}
                        className="mt-4 block w-full"
                      >
                        <Button className="w-full" size="sm">
                          <CalendarPlus className="mr-2 h-4 w-4" />
                          حجز موعد
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {user && user.role === 'patient' && (
        <section id="medical-record" className="w-full px-20 py-60 sm:px-6 lg:px-8">
          <h2 className="mb-6 text-center text-3xl font-bold">ملفك الطبي</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <Link to="/patient/profile" className="block">
              <Card className="transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20 h-full">
                <CardHeader>
                  <CardTitle className="flex items-center text-blue-700 dark:text-blue-300">
                    <User className="mr-2 h-5 w-5" />
                    الملف الشخصي
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">عرض وتحديث معلوماتك الشخصية والطبية</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/patient/lab-tests" className="block">
              <Card className="transition-colors hover:bg-green-50 dark:hover:bg-green-900/20 h-full">
                <CardHeader>
                  <CardTitle className="flex items-center text-green-700 dark:text-green-300">
                    <TestTube className="mr-2 h-5 w-5" />
                    التحاليل
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">عرض نتائج التحاليل المخبرية والفحوصات</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/patient/medical-notes" className="block">
              <Card className="transition-colors hover:bg-purple-50 dark:hover:bg-purple-900/20 h-full">
                <CardHeader>
                  <CardTitle className="flex items-center text-purple-700 dark:text-purple-300">
                    <FileText className="mr-2 h-5 w-5" />
                    الملاحظات الطبية
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">ملاحظات وتوصيات الأطباء والممرضين</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/patient/reports" className="block">
              <Card className="transition-colors hover:bg-orange-50 dark:hover:bg-orange-900/20 h-full">
                <CardHeader>
                  <CardTitle className="flex items-center text-orange-700 dark:text-orange-300">
                    <FileText className="mr-2 h-5 w-5" />
                    التقارير الطبية
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">التقارير والتوصيات الطبية المفصلة</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/patient/vitals" className="block">
              <Card className="transition-colors hover:bg-red-50 dark:hover:bg-red-900/20 h-full">
                <CardHeader>
                  <CardTitle className="flex items-center text-red-700 dark:text-red-300">
                    <Heart className="mr-2 h-5 w-5" />
                    العلامات الحيوية
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">متابعة المؤشرات الحيوية والصحية</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/patient/appointments" className="block">
              <Card className="transition-colors hover:bg-cyan-50 dark:hover:bg-cyan-900/20 h-full">
                <CardHeader>
                  <CardTitle className="flex items-center text-cyan-700 dark:text-cyan-300">
                    <Clock className="mr-2 h-5 w-5" />
                    المواعيد
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">إدارة وحجز المواعيد الطبية</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/patient/doctors" className="block">
              <Card className="transition-colors hover:bg-indigo-50 dark:hover:bg-indigo-900/20 h-full">
                <CardHeader>
                  <CardTitle className="flex items-center text-indigo-700 dark:text-indigo-300">
                    <Stethoscope className="mr-2 h-5 w-5" />
                    الأطباء
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">عرض الأطباء المتخصصين وحجز المواعيد</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </section>
      )}

      {user && user.role !== 'patient' && users && (
        <section id="user-control-panel" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 pt-20">
          <div className="mb-8">
            <div className="mb-6">
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="ابحث بالاسم أو البريد الإلكتروني..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4"
                  />
                </div>
                <select
                  value={searchRole}
                  onChange={(e) => setSearchRole(e.target.value)}
                  className="rounded-md border px-3 py-2"
                >
                  <option value="all">جميع المستخدمين</option>
                  <option value="patient">المرضى فقط</option>
                  <option value="nurse">الممرضون فقط</option>
                  <option value="doctor">الأطباء فقط</option>
                </select>
              </div>
            </div>

            <h2 className="mb-6 text-center text-3xl font-bold">لوحة تحكم المستخدمين</h2>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <Card>
                <CardHeader className="bg-blue-50 dark:bg-blue-900/20">
                  <CardTitle className="flex items-center text-blue-700 dark:text-blue-300">
                    <UserCheck className="mr-2 h-5 w-5" />
                    <span className="text-primary">المرضى</span> ({filteredPatients.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="max-h-96 space-y-3 overflow-y-auto">
                    {filteredPatients.length === 0 ? (
                      <p className="text-center text-muted-foreground">لا يوجد مرضى حالياً</p>
                    ) : (
                      filteredPatients.map((patient) => (
                        <Link key={patient.id} to={`/patient/${patient.id}`} className="block">
                          <div className="rounded-lg border p-3 transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer">
                            <div className="flex items-center justify-between">
                              <div>
                                {user.role === "patient" ? (
                                  <button
                                    type="button"
                                    onClick={handleBlockedProfileClick}
                                    className="text-left transition-colors hover:text-primary"
                                  >
                                    <p className="font-medium">{patient.name}</p>
                                    <p className="text-sm text-muted-foreground">{patient.email}</p>
                                  </button>
                                ) : (
                                  <div className="transition-colors hover:text-primary">
                                    <p className="font-medium">{patient.name}</p>
                                    <p className="text-sm text-muted-foreground">{patient.email}</p>
                                  </div>
                                )}
                              </div>
                              <Badge variant="secondary">ID: {patient.id}</Badge>
                            </div>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="bg-green-50 dark:bg-green-900/20">
                  <CardTitle className="flex items-center text-green-700 dark:text-green-300">
                    <Stethoscope className="mr-2 h-5 w-5" />
                    <span className="text-primary">الممرضون</span> ({filteredNurses.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="max-h-96 space-y-3 overflow-y-auto">
                    {users.nurses.length === 0 ? (
                      <p className="text-center text-muted-foreground">لا يوجد ممرضون حالياً</p>
                    ) : (
                      filteredNurses.map((nurse) => (
                        <Link key={nurse.id} to={`/nurse/${nurse.id}`} className="block">
                          <div className="rounded-lg border p-3 transition-colors hover:bg-green-50 dark:hover:bg-green-900/20 cursor-pointer">
                            <div className="flex items-center justify-between">
                              <div>
                                {user.role === "patient" ? (
                                  <button
                                    type="button"
                                    onClick={handleBlockedProfileClick}
                                    className="text-left transition-colors hover:text-primary"
                                  >
                                    <p className="font-medium">{nurse.name}</p>
                                    <p className="text-sm text-muted-foreground">{nurse.email}</p>
                                  </button>
                                ) : (
                                  <div className="transition-colors hover:text-primary">
                                    <p className="font-medium">{nurse.name}</p>
                                    <p className="text-sm text-muted-foreground">{nurse.email}</p>
                                  </div>
                                )}
                              </div>
                              <Badge variant="secondary">ID: {nurse.id}</Badge>
                            </div>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="bg-purple-50 dark:bg-purple-900/20">
                  <CardTitle className="flex items-center text-purple-700 dark:text-purple-300">
                    <Activity className="mr-2 h-5 w-5" />
                    <span className="text-primary">الأطباء</span> ({filteredDoctors.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="max-h-96 space-y-3 overflow-y-auto">
                    {users.doctors.length === 0 ? (
                      <p className="text-center text-muted-foreground">لا يوجد أطباء حالياً</p>
                    ) : (
                      filteredDoctors.map((doctor) => (
                        <Link key={doctor.id} to={`/doctor/${doctor.id}`} className="block">
                          <div className="rounded-lg border p-3 transition-colors hover:bg-purple-50 dark:hover:bg-purple-900/20 cursor-pointer">
                            <div className="flex items-center justify-between">
                              <div>
                                {user.role === "patient" ? (
                                  <button
                                    type="button"
                                    onClick={handleBlockedProfileClick}
                                    className="text-left transition-colors hover:text-primary"
                                  >
                                    <p className="font-medium">{doctor.name}</p>
                                    <p className="text-sm text-muted-foreground">{doctor.email}</p>
                                  </button>
                                ) : (
                                  <div className="transition-colors hover:text-primary">
                                    <p className="font-medium">{doctor.name}</p>
                                    <p className="text-sm text-muted-foreground">{doctor.email}</p>
                                  </div>
                                )}
                              </div>
                              <Badge variant="secondary">ID: {doctor.id}</Badge>
                            </div>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      )}

      {/* {!user && (
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            <Card className="space-y-3 rounded-xl border bg-card p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <BarChart3 className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">تتبع الصحة</h3>
              <p className="text-sm text-muted-foreground">سجّل المؤشرات الحيوية اليومية وتابع الاستجابة للعلاج من خلال رسوم بيانية ديناميكية.</p>
            </Card>

            <Card className="space-y-3 rounded-xl border bg-card p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">وصفات رقمية</h3>
              <p className="text-sm text-muted-foreground">يترك الأطباء ملاحظات سريرية ووصفات طبية مباشرة على ملفك الشخصي.</p>
            </Card>

            <Card className="space-y-3 rounded-xl border bg-card p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">سجلات آمنة</h3>
              <p className="text-sm text-muted-foreground">التحكم بالوصول حسب الأدوار يضمن خصوصية وحماية بياناتك الطبية.</p>
            </Card>
          </div>
        </section>
      )} */}

      {/* About Section */}
      <section id="about" className="bg-muted/50 pb-40 pt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">من نحن</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              مستشفى اللاذقية ميدتراك هو منصة طبية متطورة تهدف إلى تحسين جودة الرعاية الصحية من خلال التكنولوجيا الحديثة
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary mx-auto mb-4">
                <Stethoscope className="h-8 w-8 text-primary-foreground" />
              </div>
              <h3 className="font-semibold mb-2">أطباء متخصصون</h3>
              <p className="text-sm text-muted-foreground">فريق من الأطباء ذوي الخبرة في مختلف التخصصات الطبية</p>
            </div>
            <div className="text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary mx-auto mb-4">
                <Heart className="h-8 w-8 text-primary-foreground" />
              </div>
              <h3 className="font-semibold mb-2">رعاية شاملة</h3>
              <p className="text-sm text-muted-foreground">خدمات طبية متكاملة تشمل التشخيص والعلاج والمتابعة</p>
            </div>
            <div className="text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary mx-auto mb-4">
                <Shield className="h-8 w-8 text-primary-foreground" />
              </div>
              <h3 className="font-semibold mb-2">خصوصية تامة</h3>
              <p className="text-sm text-muted-foreground">نظام أمان متطور لحماية بياناتك الطبية والشخصية</p>
            </div>
            <div className="text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary mx-auto mb-4">
                <Activity className="h-8 w-8 text-primary-foreground" />
              </div>
              <h3 className="font-semibold mb-2">تكنولوجيا حديثة</h3>
              <p className="text-sm text-muted-foreground">أحدث الأجهزة والأنظمة الطبية لتشخيص دقيق وعلاج فعال</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="footer" className="bg-primary text-primary-foreground py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <h3 className="font-bold text-lg mb-4">مستشفى اللاذقية ميدتراك</h3>
              <p className="text-sm text-primary-foreground/80">
                منصة طبية متكاملة تقدم خدمات الرعاية الصحية بأعلى معايير الجودة والاحترافية
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">روابط سريعة</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/" className="text-primary-foreground/80 hover:text-primary-foreground">الرئيسية</Link></li>
                <li><Link to="/login" className="text-primary-foreground/80 hover:text-primary-foreground">تسجيل الدخول</Link></li>
                <li><Link to="/register" className="text-primary-foreground/80 hover:text-primary-foreground">التسجيل</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">الخدمات</h4>
              <ul className="space-y-2 text-sm">
                <li><span className="text-primary-foreground/80">العيادات الخارجية</span></li>
                <li><span className="text-primary-foreground/80">التحاليل المخبرية</span></li>
                <li><span className="text-primary-foreground/80">الأشعة</span></li>
                <li><span className="text-primary-foreground/80">الإقامة الداخلية</span></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">تواصل معنا</h4>
              <ul className="space-y-2 text-sm">
                <li className="text-primary-foreground/80">📍 اللاذقية، سوريا</li>
                <li className="text-primary-foreground/80">📞  563 678 67 963+</li>
                <li className="text-primary-foreground/80">✉️ info@latakia-hospital.com</li>
                <li className="text-primary-foreground/80">⏰ 24/7 خدمة طارئة</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-primary-foreground/20 mt-8 pt-8 text-center text-sm text-primary-foreground/60">
            <p>© 2026 مستشفى اللاذقية ميدتراك. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Homepage;
