import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Activity, Users, UserCog, Stethoscope, Heart, Search, Home } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { doctorAPI } from "@/services/api";
import { Link } from "react-router-dom";

interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  specialization?: string;
  department?: string;
}

interface SpecialtyUsers {
  doctors: User[];
  nurses: User[];
  patients: User[];
}

const UserControlPanel = () => {
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>("");
  const [users, setUsers] = useState<SpecialtyUsers>({ doctors: [], nurses: [], patients: [] });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchSpecializations();
  }, []);

  const fetchSpecializations = async () => {
    try {
      const data = await doctorAPI.getSpecializations();
      setSpecializations(data);
      if (data.length > 0) {
        setSelectedSpecialty(data[0]);
      }
    } catch (error) {
      console.error('Error fetching specializations:', error);
      toast({
        title: "خطأ",
        description: "فشل تحميل التخصصات",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    if (selectedSpecialty) {
      fetchUsersBySpecialty(selectedSpecialty);
    }
  }, [selectedSpecialty]);

  const fetchUsersBySpecialty = async (specialty: string) => {
    setIsLoading(true);
    try {
      const data = await doctorAPI.getUsersBySpecialty(specialty);
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users by specialty:', error);
      toast({
        title: "خطأ",
        description: "فشل تحميل المستخدمين",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Activity className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">ميدتراك</h1>
              <p className="text-xs text-muted-foreground">لوحة تحكم المستخدمين</p>
            </div>
          </div>
          <Link to="/">
            <Button variant="outline" size="sm">
              <Home className="h-4 w-4 mr-2" />
              الرئيسية
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle>تصفية حسب التخصص</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
              <SelectTrigger className="w-full md:w-96">
                <SelectValue placeholder="اختر التخصص" />
              </SelectTrigger>
              <SelectContent>
                {specializations.map((spec) => (
                  <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {selectedSpecialty && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="flex items-center gap-3 pt-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                  <UserCog className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">الأطباء</p>
                  <p className="text-2xl font-bold text-foreground">{users.doctors.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-3 pt-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                  <Heart className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">الممرضات</p>
                  <p className="text-2xl font-bold text-foreground">{users.nurses.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-3 pt-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10">
                  <Users className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">المرضى</p>
                  <p className="text-2xl font-bold text-foreground">{users.patients.length}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {isLoading ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">جاري التحميل...</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>المستخدمون في تخصص: {selectedSpecialty}</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="doctors">
                <TabsList>
                  <TabsTrigger value="doctors">
                    <Stethoscope className="h-4 w-4 mr-2" />
                    الأطباء ({users.doctors.length})
                  </TabsTrigger>
                  <TabsTrigger value="nurses">
                    <Heart className="h-4 w-4 mr-2" />
                    الممرضات ({users.nurses.length})
                  </TabsTrigger>
                  <TabsTrigger value="patients">
                    <Users className="h-4 w-4 mr-2" />
                    المرضى ({users.patients.length})
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="doctors" className="mt-4">
                  {users.doctors.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      لا يوجد أطباء في هذا التخصص
                    </div>
                  ) : (
                    <div className="divide-y">
                      {users.doctors.map((doctor) => (
                        <div key={doctor.id} className="flex items-center justify-between py-3">
                          <div>
                            <p className="font-medium text-foreground">{doctor.name}</p>
                            <p className="text-sm text-muted-foreground">{doctor.email} · {doctor.phone || 'غير محدد'}</p>
                            <Badge variant="outline" className="mt-1">{doctor.specialization}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="nurses" className="mt-4">
                  {users.nurses.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      لا يوجد ممرضات في هذا القسم
                    </div>
                  ) : (
                    <div className="divide-y">
                      {users.nurses.map((nurse) => (
                        <div key={nurse.id} className="flex items-center justify-between py-3">
                          <div>
                            <p className="font-medium text-foreground">{nurse.name}</p>
                            <p className="text-sm text-muted-foreground">{nurse.email} · {nurse.phone || 'غير محدد'}</p>
                            <Badge variant="outline" className="mt-1">{nurse.department}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="patients" className="mt-4">
                  {users.patients.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      لا يوجد مرضى مرتبطين بهذا التخصص
                    </div>
                  ) : (
                    <div className="divide-y">
                      {users.patients.map((patient) => (
                        <div key={patient.id} className="flex items-center justify-between py-3">
                          <div>
                            <p className="font-medium text-foreground">{patient.name}</p>
                            <p className="text-sm text-muted-foreground">{patient.email} · {patient.phone || 'غير محدد'}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default UserControlPanel;
