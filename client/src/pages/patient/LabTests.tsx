import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TestTube, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { patientAPI } from "@/services/api";
import Navbar from "@/components/Navbar";

interface LabTest {
  resultId: number;
  patientId: number;
  testName: string;
  testValue: string;
  unit: string;
  testDate: string;
  addedByNurseId: number;
  department?: string;
  certifications?: string;
  shift?: string;
  yearsExperience?: number;
  nurseName?: string;
}

const LabTests = () => {
  const { user } = useAuth();
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();

  const { toast } = useToast();

  const [labTests, setLabTests] = useState<LabTest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newLabTest, setNewLabTest] = useState({
    testName: "",
    testValue: "",
    unit: ""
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

    fetchLabTests();
  }, [patientId, user?.role, user?.userId, navigate]);

  const fetchLabTests = async () => {
    try {
      const id = patientId ? parseInt(patientId) : (user?.userId || 1);
      const labTestsData = await patientAPI.getLabTests(id);
      setLabTests(labTestsData);
    } catch (error) {
      console.error('Error fetching lab tests:', error);
      toast({
        title: "خطأ",
        description: "فشل جلب التحاليل",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddLabTest = async () => {
    try {
      const id = patientId ? parseInt(patientId) : (user?.userId || 1);
      await patientAPI.addLabTest(id, newLabTest);

      const updatedTests = await patientAPI.getLabTests(id);
      setLabTests(updatedTests);

      toast({
        title: "نجاح",
        description: "تمت إضافة التحليل بنجاح",
      });
      setNewLabTest({ testName: "", testValue: "", unit: "" });
    } catch (error) {
      toast({
        title: "خطأ",
        description: "فشلت إضافة التحليل",
        variant: "destructive",
      });
    }
  };

  const canAddLabTests = user?.role === 'nurse' || user?.role === 'admin';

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
              <TestTube className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">التحاليل</h1>
              <p className="text-muted-foreground">عرض نتائج التحاليل المخبرية والفحوصات</p>
            </div>
          </div>

          <div className="space-y-6">
            {canAddLabTests && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TestTube className="h-5 w-5 mr-2" />
                    إضافة تحليل جديد
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="testName">اسم التحليل</Label>
                      <Input
                        id="testName"
                        value={newLabTest.testName}
                        onChange={(e) => setNewLabTest({ ...newLabTest, testName: e.target.value })}
                        placeholder="مثال: غلوكوز، هيموغلوبين"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="testValue">القيمة</Label>
                      <Input
                        id="testValue"
                        type="number"
                        value={newLabTest.testValue}
                        onChange={(e) => setNewLabTest({ ...newLabTest, testValue: e.target.value })}
                        placeholder="قيمة التحليل"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="unit">الوحدة</Label>
                      <Input
                        id="unit"
                        value={newLabTest.unit}
                        onChange={(e) => setNewLabTest({ ...newLabTest, unit: e.target.value })}
                        placeholder="مثال: mg/dL, g/dL"
                      />
                    </div>
                  </div>
                  <Button onClick={handleAddLabTest}>
                    <Plus className="h-4 w-4 mr-2" />
                    إضافة تحليل
                  </Button>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>أحدث التحاليل</CardTitle>
                <CardDescription>
                  عرض نتائج التحاليل المخبرية والفحوصات
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {labTests.map((test) => (
                    <div key={test.resultId} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <TestTube className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{test.testName}</p>
                          <p className="text-sm text-muted-foreground">{test.testDate}</p>
                          {test.department && (
                            <p className="text-xs text-blue-600">بواسطة: {test.nurseName || `الممرض ${test.addedByNurseId}`} ({test.department})</p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{test.testValue} {test.unit}</p>
                      </div>
                    </div>
                  ))}
                  {labTests.length === 0 && (
                    <p className="text-muted-foreground text-center py-8">
                      لا توجد تحاليل حتى الآن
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

export default LabTests;
