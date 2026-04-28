import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FileText, Plus, Pill, Clock } from "lucide-react";
import type { PrescriptionNote } from "@/data/mockPatientData";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

interface PrescriptionNotesProps {
  prescriptions: PrescriptionNote[];
}

const PrescriptionNotes = ({ prescriptions }: PrescriptionNotesProps) => {
  const [showForm, setShowForm] = useState(false);
  const [note, setNote] = useState("");
  const [medication, setMedication] = useState("");
  const [medications, setMedications] = useState<string[]>([]);
  const { toast } = useToast();

  const handleAddMedication = () => {
    if (medication.trim()) {
      setMedications((prev) => [...prev, medication.trim()]);
      setMedication("");
    }
  };

  const handleSubmit = () => {
    if (!note.trim()) return;
    toast({
      title: "تم حفظ الوصفة",
      description: "تمت إضافة الملاحظة السريرية إلى سجل المريض.",
    });
    setNote("");
    setMedications([]);
    setShowForm(false);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="flex items-center gap-2 text-lg font-semibold">
          <FileText className="h-5 w-5 text-primary" />
          الملاحظات السريرية والوصفات
        </CardTitle>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>
          <Plus className="ml-1 h-4 w-4" />
          ملاحظة جديدة
        </Button>
      </CardHeader>
      <CardContent>
        {showForm && (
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
              <Button size="sm" onClick={handleSubmit}>حفظ الوصفة</Button>
              <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>إلغاء</Button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {prescriptions.map((rx) => (
            <div key={rx.id} className="rounded-lg border p-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-medium">{rx.doctorName}</p>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {format(new Date(rx.date), "dd/MM/yyyy")}
                </div>
              </div>
              <p className="mb-3 text-sm text-muted-foreground">{rx.note}</p>
              {rx.medications.length > 0 && (
                <>
                  <Separator className="mb-3" />
                  <div className="flex flex-wrap gap-2">
                    {rx.medications.map((med, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        <Pill className="ml-1 h-3 w-3" />
                        {med}
                      </Badge>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default PrescriptionNotes;
