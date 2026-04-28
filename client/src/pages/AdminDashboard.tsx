import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, Shield, Search, Users, UserCog, Pencil } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const mockUsers = {
  patients: [
    { id: "1", name: "فاطمة الراشد", email: "fatima@email.com", phone: "+966 555 1234", status: "نشط" },
    { id: "2", name: "عمر خليل", email: "omar@email.com", phone: "+966 555 5678", status: "نشط" },
    { id: "3", name: "سارة منصور", email: "sara@email.com", phone: "+966 555 9012", status: "غير نشط" },
  ],
  doctors: [
    { id: "d1", name: "د. أحمد حسن", email: "ahmed@hospital.com", specialization: "أمراض القلب", status: "نشط" },
    { id: "d2", name: "د. ليلى نور", email: "layla@hospital.com", specialization: "الغدد الصماء", status: "نشط" },
  ],
};

const AdminDashboard = () => {
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  const handleEdit = (name: string) => {
    toast({ title: "تعديل المستخدم", description: `تعديل ${name} — قم بتوصيل Lovable Cloud لتفعيل هذه الميزة.` });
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
              <p className="text-xs text-muted-foreground">لوحة الإدارة</p>
            </div>
          </div>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Shield className="h-3 w-3" /> مدير النظام
          </Badge>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: "إجمالي المستخدمين", value: "29", icon: Users },
            { label: "المرضى", value: "24", icon: Users },
            { label: "الأطباء", value: "5", icon: UserCog },
            { label: "الجلسات النشطة", value: "12", icon: Activity },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="flex items-center gap-3 pt-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <s.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  <p className="text-2xl font-bold text-foreground">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>إدارة المستخدمين</CardTitle>
            <div className="relative w-64">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input placeholder="ابحث عن مستخدم..." className="pr-9" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="patients">
              <TabsList>
                <TabsTrigger value="patients">المرضى</TabsTrigger>
                <TabsTrigger value="doctors">الأطباء</TabsTrigger>
              </TabsList>
              <TabsContent value="patients" className="mt-4">
                <div className="divide-y">
                  {mockUsers.patients.filter((u) => u.name.includes(search)).map((u) => (
                    <div key={u.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="font-medium text-foreground">{u.name}</p>
                        <p className="text-sm text-muted-foreground">{u.email} · {u.phone}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={u.status === "نشط" ? "default" : "secondary"}>{u.status}</Badge>
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(u.name)}><Pencil className="h-4 w-4" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="doctors" className="mt-4">
                <div className="divide-y">
                  {mockUsers.doctors.filter((u) => u.name.includes(search)).map((u) => (
                    <div key={u.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="font-medium text-foreground">{u.name}</p>
                        <p className="text-sm text-muted-foreground">{u.email} · {u.specialization}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="default">{u.status}</Badge>
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(u.name)}><Pencil className="h-4 w-4" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default AdminDashboard;
