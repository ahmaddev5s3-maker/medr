import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Stethoscope, CalendarPlus, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { authAPI, appointmentsAPI, patientAPI, doctorAPI } from "@/services/api";
import Navbar from "@/components/Navbar";
import { getSpecialtyNamesArForDisease, getSpecializationAr } from "@/data/diseaseSpecialtyMapping";

interface PatientProfile {
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  profileData?: {
    birthDate?: string;
    gender?: string;
    bloodType?: string;
    chronicDiseases?: string;
    age?: string;
    weight?: string;
    height?: string;
  };
}

const Doctors = () => {
  const { user } = useAuth();
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();

  const { toast } = useToast();

  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [doctors, setDoctors] = useState<Array<{ id: number; name: string; email: string; phone_number?: string; specialization?: string; isRecommended?: boolean }>>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Array<{ id: number; name: string; email: string; phone_number?: string; specialization?: string; isRecommended?: boolean }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [appointmentDialogOpen, setAppointmentDialogOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Set default date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowString = tomorrow.toISOString().split('T')[0];
  const [appointmentDate, setAppointmentDate] = useState(tomorrowString);
  
  const [appointmentDescription, setAppointmentDescription] = useState("");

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

    fetchPatientData();
  }, [patientId, user?.role, user?.userId, navigate]);

  useEffect(() => {
    if (patient) {
      fetchDoctors();
    }
  }, [patient]);

  const fetchPatientData = async () => {
    try {
      const id = patientId ? parseInt(patientId) : (user?.userId || 1);
      const patientData = await patientAPI.getProfile(id);
      setPatient(patientData);
    } catch (error) {
      console.error('Error fetching patient data:', error);
    }
  };

  const fetchDoctors = async () => {
    try {
      const patientDisease = patient?.profileData?.chronicDiseases || "none";
      
      console.log('Fetching doctors for patient disease:', patientDisease);
      
      const recommendedData = await doctorAPI.getRecommendedDoctors(patientDisease);
      
      console.log('Recommended doctors:', recommendedData.recommended);
      console.log('Other doctors:', recommendedData.other);
      
      // Combine recommended and other doctors
      const allDoctors = [
        ...recommendedData.recommended.map((doctor: any) => ({ ...doctor, isRecommended: true })),
        ...recommendedData.other.map((doctor: any) => ({ ...doctor, isRecommended: false }))
      ];
      
      setDoctors(allDoctors);
      setFilteredDoctors(allDoctors);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching doctors list:', error);
      setIsLoading(false);
    }
  };

  // Filter doctors based on search query
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredDoctors(doctors);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = doctors.filter((doctor) => {
        const nameMatch = doctor.name?.toLowerCase().includes(query);
        const specializationMatch = doctor.specialization?.toLowerCase().includes(query);
        return nameMatch || specializationMatch;
      });
      setFilteredDoctors(filtered);
    }
  }, [searchQuery, doctors]);

  const handleBookAppointment = async () => {
    if (!selectedDoctor || !appointmentDate) {
      toast({
        title: "خطأ",
        description: "يرجى اختيار الطبيب والتاريخ",
        variant: "destructive",
      });
      return;
    }

    try {
      const currentPatientId = patientId ? parseInt(patientId) : (user?.userId || 1);
      
      const appointmentData = {
        patientId: currentPatientId,
        patientName: patient?.fullName,
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        requestedDate: appointmentDate,
        description: appointmentDescription,
        status: 'pending'
      };

      await appointmentsAPI.createAppointment(appointmentData);

      toast({
        title: "تم إرسال طلب الموعد",
        description: `تم إرسال طلب موعد مع ${selectedDoctor.name} في ${appointmentDate}`,
      });

      setSelectedDoctor(null);
      setAppointmentDate("");
      setAppointmentDescription("");
      setAppointmentDialogOpen(false);
    } catch (error) {
      console.error('Error booking appointment:', error);
      toast({
        title: "خطأ",
        description: "فشل إرسال طلب الموعد",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-screen">جارٍ التحميل...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center space-x-4">
            {/* <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
              <Stethoscope className="h-6 w-6 text-primary-foreground" />
            </div> */}
            {/* <div>
              <h1 className="text-3xl font-bold">الأطباء</h1>
              <p className="text-muted-foreground">عرض الأطباء المتخصصين وحجز المواعيد</p>
            </div> */}
          </div>

          <Card className="shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-primary/10">
            <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5">
              <CardTitle className="flex items-center text-2xl">
                <Stethoscope className="h-6 w-6 mr-2 text-primary" />
                الأطباء المتاحون
              </CardTitle>
              <CardDescription className="text-base">
                عرض الأطباء المتخصصين وحجز المواعيد
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  type="text"
                  placeholder="ابحث بالاسم أو التخصص..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                />
              </div>
            </CardContent>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDoctors.map((doctor) => {
                  const patientDisease = patient?.profileData?.chronicDiseases || "none";
                  const isRecommended = doctor.isRecommended || false;
                  const specialtyNames = getSpecialtyNamesArForDisease(patientDisease);
                  
                  return (
                    <Card 
                      key={doctor.id} 
                      className={`transition-all duration-300 hover:scale-105 hover:shadow-xl cursor-pointer border-2 ${isRecommended ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-300 shadow-md' : 'bg-white border-gray-200 hover:border-primary/30'}`}
                    >
                      <CardHeader>
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary">
                            <Stethoscope className="h-6 w-6 text-primary-foreground" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <CardTitle className="text-lg">{doctor.name}</CardTitle>
                              {isRecommended && (
                                <Badge className="bg-blue-500 text-xs">موصى به</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <CardDescription className="text-sm">
                          {getSpecializationAr(doctor.specialization)}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm text-muted-foreground">{doctor.email}</p>
                        {isRecommended && patientDisease !== "none" && (
                          <p className="text-xs text-blue-600">
                            متخصص في: {specialtyNames.join("، ")}
                          </p>
                        )}
                        <Button
                          className="w-full"
                          size="sm"
                          onClick={() => {
                            setSelectedDoctor(doctor);
                            setAppointmentDialogOpen(true);
                          }}
                        >
                          <CalendarPlus className="h-4 w-4 mr-2" />
                          حجز موعد
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
                {filteredDoctors.length === 0 && (
                  <p className="text-muted-foreground text-center py-8 col-span-full">
                    {searchQuery ? "لا توجد نتائج للبحث" : "لا يوجد أطباء متاحين حالياً"}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={appointmentDialogOpen} onOpenChange={setAppointmentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>حجز موعد مع {selectedDoctor?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="appointmentDate">تاريخ الموعد</Label>
              <Input
                id="appointmentDate"
                type="date"
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="appointmentDescription">وصف الموعد</Label>
              <Textarea
                id="appointmentDescription"
                placeholder="اكتب وصفاً للموعد..."
                value={appointmentDescription}
                onChange={(e) => setAppointmentDescription(e.target.value)}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setAppointmentDialogOpen(false)}>
                إلغاء
              </Button>
              <Button onClick={handleBookAppointment}>
                <CalendarPlus className="h-4 w-4 mr-2" />
                إرسال الطلب
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Doctors;
