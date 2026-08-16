import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { patientAPI } from "@/services/api";
import Navbar from "@/components/Navbar";

interface MedicalReport {
  reportId: number;
  title: string;
  content: string;
  recommendations: string;
  createdBy: string;
  createdAt: string;
}

const Reports = () => {
  const { user } = useAuth();
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();

  const { toast } = useToast();

  const [medicalReports, setMedicalReports] = useState<MedicalReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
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

    fetchReports();
  }, [patientId, user?.role, user?.userId, navigate]);

  const fetchReports = async () => {
    try {
      const id = patientId ? parseInt(patientId) : (user?.userId || 1);
      const reportsData = await patientAPI.getReports(id);
      setMedicalReports(reportsData);
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast({
        title: "خطأ",
        description: "فشل جلب التقارير الطبية",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddReport = async () => {
    try {
      const id = patientId ? parseInt(patientId) : (user?.userId || 1);
      await patientAPI.addReport(id, newReport);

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

  const canAddReports = user?.role === 'doctor' || user?.role === 'admin';

  if (isLoading) {
    return <div className="flex justify-center items-center h-screen">جارٍ التحميل...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center space-x-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
              <FileText className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">التقارير الطبية</h1>
              <p className="text-muted-foreground">التقارير والتوصيات الطبية المفصلة</p>
            </div>
          </div>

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
                      placeholder="أدخل محتوى التقرير..."
                      rows={6}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reportRecommendations">التوصيات</Label>
                    <Textarea
                      id="reportRecommendations"
                      value={newReport.recommendations}
                      onChange={(e) => setNewReport({ ...newReport, recommendations: e.target.value })}
                      placeholder="أدخل التوصيات..."
                      rows={3}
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
                <CardDescription>
                  التقارير والتوصيات الطبية المفصلة
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {medicalReports.map((report) => (
                    <div key={report.reportId} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-medium">{report.title}</h3>
                          <p className="text-xs text-muted-foreground">بواسطة: {report.createdBy}</p>
                        </div>
                        <span className="text-sm text-muted-foreground">{report.createdAt}</span>
                      </div>
                      <p className="text-sm mb-2">{report.content}</p>
                      {report.recommendations && (
                        <p className="text-xs text-muted-foreground">
                          <strong>التوصيات:</strong> {report.recommendations}
                        </p>
                      )}
                    </div>
                  ))}
                  {medicalReports.length === 0 && (
                    <p className="text-muted-foreground text-center py-8">
                      لا توجد تقارير طبية حتى الآن
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
