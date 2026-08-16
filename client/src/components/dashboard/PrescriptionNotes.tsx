import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FileText, Plus, Pill, Clock, Stethoscope, UserCheck, Shield, User } from "lucide-react";
import type { PrescriptionNote } from "@/data/mockPatientData";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { doctorAPI, nurseAPI, patientAPI } from "@/services/api";

interface PrescriptionNotesProps {
  prescriptions?: PrescriptionNote[];
  patientId?: number;
}

interface MedicalNote {
  noteId: number;
  content: string;
  createdBy: string;
  createdAt: string;
  role: string;
  diagnosis?: string;
  prescription?: string;
}

const PrescriptionNotes = ({ prescriptions: propPrescriptions, patientId }: PrescriptionNotesProps) => {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [note, setNote] = useState("");
  const [medication, setMedication] = useState("");
  const [medications, setMedications] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [medicalNotes, setMedicalNotes] = useState<MedicalNote[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const canAddNotes = user?.role === 'doctor' || user?.role === 'nurse' || user?.role === 'admin';
  const userRoleText = user?.role === 'doctor' ? 'طبيب' : user?.role === 'nurse' ? 'ممرض' : user?.role === 'admin' ? 'مدير النظام' : user?.role === 'patient' ? 'مريض' : user?.role || 'زائر';

  // Fetch medical notes from database
  useEffect(() => {
    if (patientId) {
      fetchMedicalNotes();
    }
  }, [patientId]);

  const fetchMedicalNotes = async () => {
    if (!patientId) return;
    
    setIsLoading(true);
    try {
      const notes = await patientAPI.getNotes(patientId);
      setMedicalNotes(notes);
    } catch (error) {
      console.error('Error fetching medical notes:', error);
      toast({
        title: "خطأ",
        description: "فشل جلب الملاحظات الطبية",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddMedication = () => {
    if (medication.trim()) {
      setMedications((prev) => [...prev, medication.trim()]);
      setMedication("");
    }
  };

  const handleSubmit = async () => {
    if (!note.trim()) return;
    
    if (!patientId) {
      toast({
        title: "خطأ",
        description: "لم يتم تحديد معرف المريض",
        variant: "destructive",
      });
      return;
    }

    if (!user || (user.role !== 'doctor' && user.role !== 'nurse')) {
      toast({
        title: "خطأ",
        description: "غير مصرح لك بإضافة ملاحظات سريرية",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const prescriptionText = medications.length > 0 
        ? medications.join(', ') 
        : null;

      // Call appropriate API based on user role
      if (user.role === 'doctor') {
        await doctorAPI.addMedicalNote(user.userId, {
          content: note,
          patientId: patientId,
          diagnosis: null,
          prescription: prescriptionText
        });
      } else if (user.role === 'nurse') {
        await nurseAPI.addMedicalNote(user.userId, {
          content: note,
          patientId: patientId,
          diagnosis: null,
          prescription: prescriptionText
        });
      }

      toast({
        title: "تم حفظ الوصفة",
        description: "تمت إضافة الملاحظة السريرية إلى سجل المريض.",
      });
      
      setNote("");
      setMedications([]);
      setShowForm(false);
      
      // Refresh the notes list
      await fetchMedicalNotes();
    } catch (error) {
      console.error('Error saving medical note:', error);
      toast({
        title: "خطأ",
        description: "فشل حفظ الملاحظة السريرية",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex items-center gap-4">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">
            <FileText className="h-5 w-5 text-primary" />
            الملاحظات السريرية والوصفات
          </CardTitle>
          <Badge variant="outline" className="text-sm flex items-center gap-1">
            {user?.role === 'doctor' && <Stethoscope className="h-3 w-3" />}
            {user?.role === 'nurse' && <UserCheck className="h-3 w-3" />}
            {user?.role === 'admin' && <Shield className="h-3 w-3" />}
            {user?.role === 'patient' && <User className="h-3 w-3" />}
            {userRoleText}
          </Badge>
        </div>
        {canAddNotes && (
          <Button size="sm" onClick={() => setShowForm(!showForm)}>
            <Plus className="ml-1 h-4 w-4" />
            ملاحظة جديدة
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {canAddNotes && showForm && (
          <div className="mb-6 space-y-4 rounded-lg border border-primary/20 bg-primary/5 p-4">
            <div>
              <Label htmlFor="clinical-note">الملاحظة السريرية</Label>
              <Textarea
                id="clinical-note"
                placeholder="أدخل الملاحظات السريرية وتعديلات العلاج وتعليمات المريض..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="mt-1.5 min-h-[100px]"
              />
            </div>
            <div>
              <Label htmlFor="medication">الأدوية</Label>
              <div className="mt-1.5 flex gap-2">
                <Input
                  id="medication"
                  placeholder="مثال: ميتفورمين 500 مجم - مرتين يومياً"
                  value={medication}
                  onChange={(e) => setMedication(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddMedication())}
                />
                <Button variant="outline" size="sm" onClick={handleAddMedication} type="button">
                  إضافة
                </Button>
              </div>
              {medications.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {medications.map((med, i) => (
                    <Badge
                      key={i}
                      variant="secondary"
                      className="cursor-pointer"
                      onClick={() => setMedications((prev) => prev.filter((_, idx) => idx !== i))}
                    >
                      <Pill className="ml-1 h-3 w-3" />
                      {med} ×
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <div className="flex justify-start gap-2">
              <Button size="sm" onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? "جارٍ الحفظ..." : "حفظ الوصفة"}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowForm(false)} disabled={isSubmitting}>إلغاء</Button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">جارٍ تحميل الملاحظات...</div>
          ) : medicalNotes.length > 0 ? (
            medicalNotes.map((note) => (
              <div key={note.noteId} className="rounded-lg border p-4">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {note.role === 'doctor' ? (
                      <Stethoscope className="h-4 w-4 text-blue-500" />
                    ) : note.role === 'nurse' ? (
                      <UserCheck className="h-4 w-4 text-green-500" />
                    ) : note.role === 'admin' ? (
                      <Shield className="h-4 w-4 text-purple-500" />
                    ) : (
                      <User className="h-4 w-4 text-gray-500" />
                    )}
                    <p className="text-sm font-medium">
                      {note.createdBy} - {note.role === 'doctor' ? 'طبيب' : note.role === 'nurse' ? 'ممرض' : note.role === 'admin' ? 'مدير النظام' : note.role}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {format(new Date(note.createdAt), "dd/MM/yyyy")}
                  </div>
                </div>
                <p className="mb-3 text-sm text-muted-foreground">{note.content}</p>
                {note.diagnosis && (
                  <div className="mb-2 p-2 bg-blue-50 rounded text-sm">
                    <span className="font-medium">التشخيص:</span> {note.diagnosis}
                  </div>
                )}
                {note.prescription && (
                  <>
                    <Separator className="mb-3" />
                    <div className="flex flex-wrap gap-2">
                      {note.prescription.split(',').map((med, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          <Pill className="ml-1 h-3 w-3" />
                          {med.trim()}
                        </Badge>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              لا توجد ملاحظات سريرية أو وصفات لهذا المريض
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default PrescriptionNotes;
