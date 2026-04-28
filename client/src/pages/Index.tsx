import PatientInfoCard from "@/components/dashboard/PatientInfoCard";
import VitalsChart from "@/components/dashboard/VitalsChart";
import PrescriptionNotes from "@/components/dashboard/PrescriptionNotes";
import { mockPatient, mockVitals, mockPrescriptions } from "@/data/mockPatientData";
import { Activity } from "lucide-react";

const Index = () => {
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
              <p className="text-xs text-muted-foreground">لوحة مراقبة المرضى</p>
            </div>
          </div>
          <div className="text-sm text-muted-foreground">
            د. أحمد حسن — <span className="font-medium text-foreground">أمراض القلب</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <PatientInfoCard patient={mockPatient} />
        <VitalsChart vitals={mockVitals} />
        <PrescriptionNotes prescriptions={mockPrescriptions} />
      </main>
    </div>
  );
};

export default Index;
