import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, BarChart3, FileText, Shield, Stethoscope, UserCheck, Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/contexts/AuthContext";
import { authAPI } from "@/services/api";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

const Homepage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<{
    patients: Array<{ id: number; name: string; email: string }>;
    nurses: Array<{ id: number; name: string; email: string }>;
    doctors: Array<{ id: number; name: string; email: string }>;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchRole, setSearchRole] = useState("all");

  useEffect(() => {
    fetchUsers();
  }, []);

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

      <section className="mx-auto max-w-7xl space-y-6 px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          <span className="text-primary">مستشفى اللاذقية</span> ميدتراك
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
          منصة مستشفى اللاذقية للرعاية الصحية الاحترافية لتتبع الاستجابة للعلاج، وتوحيد السجلات الطبية، وتمكين التواصل السلس بين الطبيب والمريض.
        </p>
      </section>

      {user && users && (
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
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
                        <div key={patient.id} className="rounded-lg border p-3 transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20">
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
                                <Link to={`/patient/${patient.id}`} className="transition-colors hover:text-primary">
                                  <p className="font-medium">{patient.name}</p>
                                  <p className="text-sm text-muted-foreground">{patient.email}</p>
                                </Link>
                              )}
                            </div>
                            <Badge variant="secondary">ID: {patient.id}</Badge>
                          </div>
                        </div>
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
                        <div key={nurse.id} className="rounded-lg border p-3 transition-colors hover:bg-green-50 dark:hover:bg-green-900/20">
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
                                <Link to={`/nurse/${nurse.id}`} className="transition-colors hover:text-primary">
                                  <p className="font-medium">{nurse.name}</p>
                                  <p className="text-sm text-muted-foreground">{nurse.email}</p>
                                </Link>
                              )}
                            </div>
                            <Badge variant="secondary">ID: {nurse.id}</Badge>
                          </div>
                        </div>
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
                        <div key={doctor.id} className="rounded-lg border p-3 transition-colors hover:bg-purple-50 dark:hover:bg-purple-900/20">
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
                                <Link to={`/doctor/${doctor.id}`} className="transition-colors hover:text-primary">
                                  <p className="font-medium">{doctor.name}</p>
                                  <p className="text-sm text-muted-foreground">{doctor.email}</p>
                                </Link>
                              )}
                            </div>
                            <Badge variant="secondary">ID: {doctor.id}</Badge>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      )}

      {!user && (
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
      )}
    </div>
  );
};

export default Homepage;
