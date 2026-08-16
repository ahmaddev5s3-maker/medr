import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Phone, Mail, Calendar, Activity, Heart, TestTube, FileText } from "lucide-react";

interface PatientData {
  userId: number;
  profileId?: number;
  fullName: string;
  email: string;
  phone?: string;
  profileData?: {
    birthDate?: string;
    gender?: string;
    bloodType?: string;
    chronicDiseases?: string;
    age?: string;
    weight?: string;
    height?: string;
    updatedAt?: string;
  };
}

interface LabTest {
  testName: string;
  testValue: string;
  unit: string;
  testDate: string;
}

interface MedicalNote {
  content: string;
  createdBy: string;
  createdAt: string;
  role: string;
}

interface MedicalReport {
  title: string;
  content: string;
  recommendations: string;
  createdBy: string;
  createdAt: string;
}

interface VitalSign {
  temperature?: string;
  bloodPressure: string;
  heartRate?: string;
  respiratoryRate?: string;
  oxygenSaturation?: string;
  weight?: string;
  height?: string;
  recordedAt: string;
}

interface PrintablePatientDataProps {
  patient: PatientData;
  labTests?: LabTest[];
  medicalNotes?: MedicalNote[];
  medicalReports?: MedicalReport[];
  vitalSigns?: VitalSign[];
  printedBy: string;
  printedDate: string;
}

const PrintablePatientData: React.FC<PrintablePatientDataProps> = ({
  patient,
  labTests = [],
  medicalNotes = [],
  medicalReports = [],
  vitalSigns = [],
  printedBy,
  printedDate
}) => {
  const formatDate = (dateString: string) => {
    if (!dateString) return "غير محدد";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString; // Return original if invalid
      return date.toLocaleDateString("ar-SY");
    } catch {
      return dateString; // Return original if parsing fails
    }
  };

  const getGenderAr = (gender?: string) => {
    if (!gender) return "غير محدد";
    const genderMap: Record<string, string> = {
      Male: "ذكر",
      Female: "أنثى",
      Other: "أخرى",
      "Not specified": "غير محدد",
      "Not specif": "غير محدد"
    };
    return genderMap[gender] || gender;
  };

  return (
    <div className="p-8 bg-white text-black max-w-4xl mx-auto" dir="rtl">
      {/* Header */}
      <div className="text-center mb-8 border-b-2 border-gray-300 pb-4">
        <h1 className="text-3xl font-bold mb-2">ميدتراك مستشفى اللاذقية</h1>
        <h2 className="text-xl font-semibold mb-1">ملف المريض الطبي</h2>
        <p className="text-sm text-gray-600">تاريخ الطباعة: {formatDate(printedDate)}</p>
        <p className="text-sm text-gray-600">تمت الطباعة بواسطة: {printedBy}</p>
      </div>

      {/* Patient Information */}
      <Card className="mb-6 border-2 border-gray-300">
        <CardHeader className="bg-gray-100 border-b border-gray-300">
          <CardTitle className="flex items-center text-lg">
            <User className="h-5 w-5 ml-2" />
            المعلومات الشخصية
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-start">
              <span className="font-semibold ml-2 min-w-[120px]">رقم الملف الشخصي:</span>
              <span>#{patient.profileId || "غير محدد"}</span>
            </div>
            <div className="flex items-start">
              <span className="font-semibold ml-2 min-w-[120px]">رقم المستخدم:</span>
              <span>#{patient.userId}</span>
            </div>
            <div className="flex items-start">
              <span className="font-semibold ml-2 min-w-[120px]">الاسم الكامل:</span>
              <span>{patient.fullName}</span>
            </div>
            <div className="flex items-start">
              <span className="font-semibold ml-2 min-w-[120px]">البريد الإلكتروني:</span>
              <span className="flex items-center">
                <Mail className="h-4 w-4 ml-1" />
                {patient.email}
              </span>
            </div>
            <div className="flex items-start">
              <span className="font-semibold ml-2 min-w-[120px]">رقم الهاتف:</span>
              <span className="flex items-center">
                <Phone className="h-4 w-4 ml-1" />
                {patient.phone || "غير محدد"}
              </span>
            </div>
            <div className="flex items-start">
              <span className="font-semibold ml-2 min-w-[120px]">تاريخ الميلاد:</span>
              <span className="flex items-center">
                <Calendar className="h-4 w-4 ml-1" />
                {formatDate(patient.profileData?.birthDate || "")}
              </span>
            </div>
            <div className="flex items-start">
              <span className="font-semibold ml-2 min-w-[120px]">العمر:</span>
              <span>{patient.profileData?.age || "غير محدد"} سنة</span>
            </div>
            <div className="flex items-start">
              <span className="font-semibold ml-2 min-w-[120px]">الجنس:</span>
              <span>{getGenderAr(patient.profileData?.gender)}</span>
            </div>
            <div className="flex items-start">
              <span className="font-semibold ml-2 min-w-[120px]">فصيلة الدم:</span>
              <Badge variant="outline" className="ml-2">
                {patient.profileData?.bloodType || "غير محدد"}
              </Badge>
            </div>
            <div className="flex items-start">
              <span className="font-semibold ml-2 min-w-[120px]">الوزن:</span>
              <span>{patient.profileData?.weight || "غير محدد"} كجم</span>
            </div>
            <div className="flex items-start">
              <span className="font-semibold ml-2 min-w-[120px]">الطول:</span>
              <span>{patient.profileData?.height || "غير محدد"} سم</span>
            </div>
            <div className="flex items-start">
              <span className="font-semibold ml-2 min-w-[120px]">آخر تحديث:</span>
              <span>{formatDate(patient.profileData?.updatedAt || "")}</span>
            </div>
          </div>
          {patient.profileData?.chronicDiseases && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-start">
                <span className="font-semibold ml-2 min-w-[120px]">الأمراض المزمنة:</span>
                <span>{patient.profileData.chronicDiseases}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Vital Signs */}
      {vitalSigns.length > 0 && (
        <Card className="mb-6 border-2 border-gray-300">
          <CardHeader className="bg-gray-100 border-b border-gray-300">
            <CardTitle className="flex items-center text-lg">
              <Heart className="h-5 w-5 ml-2" />
              العلامات الحيوية
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {/* Vital Signs Diagram */}
            <div className="mb-6 p-4 bg-gray-50 rounded border border-gray-200">
              <h4 className="font-semibold mb-4 text-center">مخطط العلامات الحيوية</h4>
              <div className="space-y-4">
                {/* Blood Pressure Chart */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>ضغط الدم (mmHg)</span>
                    <span className="text-gray-600">آخر القياس: {vitalSigns[vitalSigns.length - 1]?.bloodPressure}</span>
                  </div>
                  <div className="h-8 bg-gray-200 rounded relative overflow-hidden">
                    {vitalSigns.slice(-5).map((vital, index) => {
                      const systolic = parseInt(vital.bloodPressure.split('/')[0]) || 0;
                      const height = Math.min((systolic / 180) * 100, 100);
                      return (
                        <div
                          key={index}
                          className="absolute bottom-0 bg-blue-500 hover:bg-blue-600 transition-colors"
                          style={{
                            left: `${(index / Math.min(vitalSigns.length, 5)) * 100}%`,
                            width: `${100 / Math.min(vitalSigns.length, 5) - 2}%`,
                            height: `${height}%`
                          }}
                          title={`ضغط الدم: ${vital.bloodPressure}`}
                        />
                      );
                    })}
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    {vitalSigns.slice(-5).map((vital, index) => (
                      <span key={index}>{formatDate(vital.recordedAt)}</span>
                    ))}
                  </div>
                </div>

                {/* Heart Rate Chart */}
                {vitalSigns.some(v => v.heartRate) && (
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>معدل ضربات القلب (نبضة/دقيقة)</span>
                      <span className="text-gray-600">آخر القياس: {vitalSigns[vitalSigns.length - 1]?.heartRate}</span>
                    </div>
                    <div className="h-8 bg-gray-200 rounded relative overflow-hidden">
                      {vitalSigns.slice(-5).map((vital, index) => {
                        const heartRate = parseInt(vital.heartRate || '0');
                        const height = Math.min((heartRate / 120) * 100, 100);
                        return (
                          <div
                            key={index}
                            className="absolute bottom-0 bg-red-500 hover:bg-red-600 transition-colors"
                            style={{
                              left: `${(index / Math.min(vitalSigns.length, 5)) * 100}%`,
                              width: `${100 / Math.min(vitalSigns.length, 5) - 2}%`,
                              height: `${height}%`
                            }}
                            title={`معدل ضربات القلب: ${vital.heartRate}`}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Temperature Chart */}
                {vitalSigns.some(v => v.temperature) && (
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>درجة الحرارة (°C)</span>
                      <span className="text-gray-600">آخر القياس: {vitalSigns[vitalSigns.length - 1]?.temperature}</span>
                    </div>
                    <div className="h-8 bg-gray-200 rounded relative overflow-hidden">
                      {vitalSigns.slice(-5).map((vital, index) => {
                        const temp = parseFloat(vital.temperature || '0');
                        const height = Math.min(((temp - 35) / 5) * 100, 100);
                        return (
                          <div
                            key={index}
                            className="absolute bottom-0 bg-orange-500 hover:bg-orange-600 transition-colors"
                            style={{
                              left: `${(index / Math.min(vitalSigns.length, 5)) * 100}%`,
                              width: `${100 / Math.min(vitalSigns.length, 5) - 2}%`,
                              height: `${height}%`
                            }}
                            title={`درجة الحرارة: ${vital.temperature}`}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Oxygen Saturation Chart */}
                {vitalSigns.some(v => v.oxygenSaturation) && (
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>تشبع الأكسجين (%)</span>
                      <span className="text-gray-600">آخر القياس: {vitalSigns[vitalSigns.length - 1]?.oxygenSaturation}</span>
                    </div>
                    <div className="h-8 bg-gray-200 rounded relative overflow-hidden">
                      {vitalSigns.slice(-5).map((vital, index) => {
                        const saturation = parseInt(vital.oxygenSaturation || '0');
                        const height = Math.min((saturation / 100) * 100, 100);
                        return (
                          <div
                            key={index}
                            className="absolute bottom-0 bg-green-500 hover:bg-green-600 transition-colors"
                            style={{
                              left: `${(index / Math.min(vitalSigns.length, 5)) * 100}%`,
                              width: `${100 / Math.min(vitalSigns.length, 5) - 2}%`,
                              height: `${height}%`
                            }}
                            title={`تشبع الأكسجين: ${vital.oxygenSaturation}%`}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Detailed Vital Signs Table */}
            <div className="border-t border-gray-200 pt-4">
              <h4 className="font-semibold mb-3">تفاصيل القياسات</h4>
              {vitalSigns.map((vital, index) => (
                <div key={index} className="mb-4 last:mb-0 p-3 bg-gray-50 rounded border border-gray-200">
                  <p className="text-sm text-gray-600 mb-2 font-semibold">
                    تاريخ القياس: {formatDate(vital.recordedAt)}
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    {vital.temperature && (
                      <div className="flex items-start">
                        <span className="font-semibold ml-2 min-w-[120px]">درجة الحرارة:</span>
                        <span>{vital.temperature} °C</span>
                      </div>
                    )}
                    <div className="flex items-start">
                      <span className="font-semibold ml-2 min-w-[120px]">ضغط الدم:</span>
                      <span>{vital.bloodPressure} mmHg</span>
                    </div>
                    {vital.heartRate && (
                      <div className="flex items-start">
                        <span className="font-semibold ml-2 min-w-[120px]">معدل ضربات القلب:</span>
                        <span>{vital.heartRate} نبضة/دقيقة</span>
                      </div>
                    )}
                    {vital.respiratoryRate && (
                      <div className="flex items-start">
                        <span className="font-semibold ml-2 min-w-[120px]">معدل التنفس:</span>
                        <span>{vital.respiratoryRate} نفس/دقيقة</span>
                      </div>
                    )}
                    {vital.oxygenSaturation && (
                      <div className="flex items-start">
                        <span className="font-semibold ml-2 min-w-[120px]">تشبع الأكسجين:</span>
                        <span>{vital.oxygenSaturation}%</span>
                      </div>
                    )}
                    {vital.weight && (
                      <div className="flex items-start">
                        <span className="font-semibold ml-2 min-w-[120px]">الوزن:</span>
                        <span>{vital.weight} كجم</span>
                      </div>
                    )}
                    {vital.height && (
                      <div className="flex items-start">
                        <span className="font-semibold ml-2 min-w-[120px]">الطول:</span>
                        <span>{vital.height} سم</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lab Tests */}
      {labTests.length > 0 && (
        <Card className="mb-6 border-2 border-gray-300">
          <CardHeader className="bg-gray-100 border-b border-gray-300">
            <CardTitle className="flex items-center text-lg">
              <TestTube className="h-5 w-5 ml-2" />
              نتائج الفحوصات المخبرية
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-300">
                  <th className="text-right p-2">اسم الفحص</th>
                  <th className="text-right p-2">النتيجة</th>
                  <th className="text-right p-2">الوحدة</th>
                  <th className="text-right p-2">التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {labTests.map((test, index) => (
                  <tr key={index} className="border-b border-gray-200">
                    <td className="p-2">{test.testName}</td>
                    <td className="p-2 font-semibold">{test.testValue}</td>
                    <td className="p-2">{test.unit}</td>
                    <td className="p-2">{formatDate(test.testDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Medical Notes */}
      {medicalNotes.length > 0 && (
        <Card className="mb-6 border-2 border-gray-300">
          <CardHeader className="bg-gray-100 border-b border-gray-300">
            <CardTitle className="flex items-center text-lg">
              <FileText className="h-5 w-5 ml-2" />
              الملاحظات الطبية
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {medicalNotes.map((note, index) => (
              <div key={index} className="mb-4 last:mb-0 p-3 bg-gray-50 rounded border border-gray-200">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-semibold">{note.createdBy}</span>
                  <span className="text-sm text-gray-600">{formatDate(note.createdAt)}</span>
                </div>
                <p className="text-gray-700">{note.content}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Medical Reports */}
      {medicalReports.length > 0 && (
        <Card className="mb-6 border-2 border-gray-300">
          <CardHeader className="bg-gray-100 border-b border-gray-300">
            <CardTitle className="flex items-center text-lg">
              <Activity className="h-5 w-5 ml-2" />
              التقارير الطبية
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {medicalReports.map((report, index) => (
              <div key={index} className="mb-6 last:mb-0 p-4 bg-gray-50 rounded border border-gray-200">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg">{report.title}</h3>
                  <span className="text-sm text-gray-600">{formatDate(report.createdAt)}</span>
                </div>
                <div className="mb-3">
                  <span className="font-semibold block mb-1">المحتوى:</span>
                  <p className="text-gray-700">{report.content}</p>
                </div>
                {report.recommendations && (
                  <div>
                    <span className="font-semibold block mb-1">التوصيات:</span>
                    <p className="text-gray-700">{report.recommendations}</p>
                  </div>
                )}
                <div className="mt-2 text-sm text-gray-600">
                  تم إنشاء التقرير بواسطة: {report.createdBy}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Footer */}
      <div className="text-center mt-8 pt-4 border-t-2 border-gray-300 text-sm text-gray-600">
        <p>© {new Date().getFullYear()} ميدتراك مستشفى اللاذقية - جميع الحقوق محفوظة</p>
        <p className="mt-1">هذا المستند سري ومخصص للاستخدام الطبي فقط</p>
      </div>
    </div>
  );
};

export default PrintablePatientData;
