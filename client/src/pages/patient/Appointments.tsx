import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { appointmentsAPI } from "@/services/api";
import Navbar from "@/components/Navbar";
import { getSpecializationAr } from "@/data/diseaseSpecialtyMapping";

const Appointments = () => {
  const { user } = useAuth();
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();

  const { toast } = useToast();

  const [appointments, setAppointments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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

    fetchPatientAppointments();
  }, [patientId, user?.role, user?.userId, navigate]);

  const fetchPatientAppointments = async () => {
    try {
      const currentPatientId = patientId ? parseInt(patientId) : (user?.userId || 1);
      const appointmentsData = await appointmentsAPI.getPatientAppointments(currentPatientId);
      setAppointments(appointmentsData);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast({
        title: "خطأ",
        description: "فشل جلب المواعيد",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelAppointment = async (appointmentId: number) => {
    try {
      await appointmentsAPI.cancelAppointment(appointmentId);
      
      setAppointments(appointments.map(apt => 
        apt.id === appointmentId ? { ...apt, status: 'canceled' } : apt
      ));
      
      toast({
        title: "تم إلغاء الموعد",
        description: "تم إلغاء الموعد بنجاح",
      });
    } catch (error) {
      console.error('Error canceling appointment:', error);
      toast({
        title: "خطأ",
        description: "فشل إلغاء الموعد",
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
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
              <Clock className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">المواعيد</h1>
              <p className="text-muted-foreground">إدارة وحجز المواعيد الطبية</p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                مواعيدي
              </CardTitle>
              <CardDescription>
                إدارة وحجز المواعيد الطبية
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {appointments.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    لا يوجد مواعيد حالياً
                  </p>
                ) : (
                  appointments.map((appointment) => (
                    <div key={appointment.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary">
                          <Clock className="h-5 w-5 text-primary-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">{appointment.doctorName}</p>
                          <p className="text-sm text-muted-foreground">{getSpecializationAr(appointment.doctorSpecialization)}</p>
                          <p className="text-sm text-muted-foreground">
                            {appointment.requestedDate}
                            {appointment.confirmedTime && ` - ${appointment.confirmedTime}`}
                          </p>
                          <p className="text-xs text-muted-foreground">{appointment.description || 'بدون وصف'}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge
                          variant={
                            appointment.status === 'confirmed' ? 'default' :
                            appointment.status === 'rejected' ? 'destructive' :
                            appointment.status === 'canceled' ? 'secondary' :
                            'outline'
                          }
                        >
                          {appointment.status === 'pending' ? 'قيد الانتظار' :
                           appointment.status === 'confirmed' ? 'مؤكد' :
                           appointment.status === 'rejected' ? 'مرفوض' :
                           appointment.status === 'canceled' ? 'ملغي' : appointment.status}
                        </Badge>
                        {appointment.status === 'pending' && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleCancelAppointment(appointment.id)}
                          >
                            <X className="h-4 w-4 mr-1" />
                            إلغاء
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Appointments;
