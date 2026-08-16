import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { FileText, Plus, Stethoscope, UserCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { patientAPI } from "@/services/api";
import Navbar from "@/components/Navbar";

interface MedicalNote {
  noteId: number;
  content: string;
  createdBy: string;
  createdAt: string;
  role: string;
  diagnosis?: string;
  prescription?: string;
}

interface MedicalIntegration {
  id: number;
  patientId: number;
  title: string;
  description: string;
  status: string;
  patientName?: string;
  createdBy: string;
  createdAt: string;
}

const MedicalNotes = () => {
  const { user } = useAuth();
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();

  const { toast } = useToast();

  const [medicalNotes, setMedicalNotes] = useState<MedicalNote[]>([]);
  const [medicalIntegrations, setMedicalIntegrations] = useState<MedicalIntegration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newNote, setNewNote] = useState({
    content: "",
    diagnosis: "",
    prescription: ""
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

    fetchMedicalData();
  }, [patientId, user?.role, user?.userId, navigate]);

  const fetchMedicalData = async () => {
    try {
      const id = patientId ? parseInt(patientId) : (user?.userId || 1);
      
      const [notesData, integrationsData] = await Promise.all([
        patientAPI.getNotes(id),
        patientAPI.getIntegrations(id)
      ]);

      setMedicalNotes(notesData);
      setMedicalIntegrations(integrationsData);
    } catch (error) {
      console.error('Error fetching medical data:', error);
      toast({
        title: "خطأ",
        description: "فشل جلب البيانات الطبية",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddNote = async () => {
    try {
      const id = patientId ? parseInt(patientId) : (user?.userId || 1);
      await patientAPI.addNote(id, {
        content: newNote.content,
        diagnosis: newNote.diagnosis || null,
        prescription: newNote.prescription || null
      });

      const updatedNotes = await patientAPI.getNotes(id);
      setMedicalNotes(updatedNotes);

      toast({
        title: "نجاح",
        description: "تمت إضافة الملاحظة الطبية بنجاح",
      });
      setNewNote({ content: "", diagnosis: "", prescription: "" });
    } catch (error) {
      toast({
        title: "خطأ",
        description: "فشلت إضافة الملاحظة الطبية",
        variant: "destructive",
      });
    }
  };

  const canAddNotes = user?.role === 'doctor' || user?.role === 'nurse' || user?.role === 'admin';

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
              <h1 className="text-3xl font-bold">الملاحظات الطبية</h1>
              <p className="text-muted-foreground">ملاحظات وتوصيات الأطباء والممرضين</p>
            </div>
          </div>

          <div className="space-y-6">
            {canAddNotes && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="h-5 w-5 mr-2" />
                    إضافة ملاحظة طبية
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="noteContent">محتوى الملاحظة</Label>
                    <Textarea
                      id="noteContent"
                      value={newNote.content}
                      onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                      placeholder="أدخل الملاحظة الطبية..."
                      rows={4}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="diagnosis">التشخيص (اختياري)</Label>
                    <Textarea
                      id="diagnosis"
                      value={newNote.diagnosis}
                      onChange={(e) => setNewNote({ ...newNote, diagnosis: e.target.value })}
                      placeholder="أدخل التشخيص..."
                      rows={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="prescription">الوصفة (اختياري)</Label>
                    <Textarea
                      id="prescription"
                      value={newNote.prescription}
                      onChange={(e) => setNewNote({ ...newNote, prescription: e.target.value })}
                      placeholder="أدخل الوصفة الطبية..."
                      rows={2}
                    />
                  </div>
                  <Button onClick={handleAddNote}>
                    <Plus className="h-4 w-4 mr-2" />
                    إضافة ملاحظة
                  </Button>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>الملاحظات الطبية</CardTitle>
                <CardDescription>
                  ملاحظات وتوصيات الأطباء والممرضين
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {medicalNotes.map((note) => (
                    <div key={note.noteId} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {note.role === 'doctor' ? (
                            <Stethoscope className="h-4 w-4 text-blue-500" />
                          ) : (
                            <UserCheck className="h-4 w-4 text-green-500" />
                          )}
                          <span className="font-medium">{note.createdBy}</span>
                          <Badge variant="outline">{note.role}</Badge>
                        </div>
                        <span className="text-sm text-muted-foreground">{note.createdAt}</span>
                      </div>
                      <p className="text-sm mb-2">{note.content}</p>
                      {note.diagnosis && (
                        <div className="mt-2 p-2 bg-blue-50 rounded text-sm">
                          <span className="font-medium">التشخيص:</span> {note.diagnosis}
                        </div>
                      )}
                      {note.prescription && (
                        <div className="mt-2 p-2 bg-green-50 rounded text-sm">
                          <span className="font-medium">الوصفة:</span> {note.prescription}
                        </div>
                      )}
                    </div>
                  ))}
                  {medicalNotes.length === 0 && (
                    <p className="text-muted-foreground text-center py-8">
                      لا توجد ملاحظات طبية حتى الآن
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

export default MedicalNotes;
