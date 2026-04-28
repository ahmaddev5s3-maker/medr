import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Activity, Users, Search, ChevronLeft } from "lucide-react";

const mockPatients = [
  { id: "1", name: "فاطمة الراشد", age: 45, condition: "سكري النوع الثاني", lastVisit: "2025-03-28", status: "نشط" },
  { id: "2", name: "عمر خليل", age: 62, condition: "ارتفاع ضغط الدم", lastVisit: "2025-03-25", status: "نشط" },
  { id: "3", name: "سارة منصور", age: 33, condition: "الربو", lastVisit: "2025-03-20", status: "مستقر" },
  { id: "4", name: "علي حسن", age: 55, condition: "قصور القلب", lastVisit: "2025-03-18", status: "حرج" },
];

const statusColor: Record<string, string> = {
  نشط: "bg-primary/10 text-primary",
  مستقر: "bg-accent/10 text-accent",
  حرج: "bg-destructive/10 text-destructive",
};

const DoctorDashboard = () => {
  const [search, setSearch] = useState("");
  const filtered = mockPatients.filter((p) => p.name.includes(search));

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
              <p className="text-xs text-muted-foreground">لوحة تحكم الطبيب</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/patient/1">
              <Button variant="outline" size="sm">عرض سجل المريض</Button>
            </Link>
            <span className="text-sm text-muted-foreground">د. أحمد حسن</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: "إجمالي المرضى", value: "24" },
            { label: "الحالات النشطة", value: "18" },
            { label: "الحالات الحرجة", value: "3" },
            { label: "مواعيد اليوم", value: "6" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-bold text-foreground">{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              مرضاي
            </CardTitle>
            <div className="relative w-64">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="ابحث عن مريض..."
                className="pr-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {filtered.map((p) => (
                <Link
                  to={`/patient/${p.id}`}
                  key={p.id}
                  className="flex items-center justify-between rounded-lg px-2 py-4 transition-colors hover:bg-muted/50"
                >
                  <div className="space-y-1">
                    <p className="font-medium text-foreground">{p.name}</p>
                    <p className="text-sm text-muted-foreground">{p.condition} · العمر {p.age}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className={statusColor[p.status]}>
                      {p.status}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{p.lastVisit}</span>
                    <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default DoctorDashboard;
