import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import type { VitalEntry } from "@/data/mockPatientData";
import { Activity, Heart, Droplets, Wind } from "lucide-react";

interface VitalsChartProps {
  vitals: VitalEntry[];
}

const METRIC_CONFIG = {
  bloodSugar: {
    label: "سكر الدم",
    unit: "مجم/دل",
    color: "hsl(210, 80%, 45%)",
    icon: Droplets,
    normalRange: "70-140",
  },
  bloodPressure: {
    label: "ضغط الدم",
    unit: "ملم زئبق",
    color: "hsl(340, 65%, 50%)",
    icon: Activity,
    normalRange: "120/80",
  },
  heartRate: {
    label: "معدل ضربات القلب",
    unit: "نبضة/د",
    color: "hsl(0, 72%, 51%)",
    icon: Heart,
    normalRange: "60-100",
  },
  oxygenLevel: {
    label: "مستوى الأكسجين",
    unit: "%",
    color: "hsl(168, 60%, 42%)",
    icon: Wind,
    normalRange: "95-100",
  },
};

const CustomTooltip = ({ active, payload, label, metric }: any) => {
  if (!active || !payload?.length) return null;
  const config = METRIC_CONFIG[metric as keyof typeof METRIC_CONFIG];
  return (
    <div className="rounded-lg border bg-card p-3 text-sm shadow-lg">
      <p className="mb-1 font-medium">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} className="text-muted-foreground">
          <span style={{ color: entry.color }}>{entry.name}</span>: {entry.value} {config?.unit}
        </p>
      ))}
    </div>
  );
};

const VitalsChart = ({ vitals }: VitalsChartProps) => {
  const latestVital = vitals[vitals.length - 1];

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold">المؤشرات الحيوية — اتجاه 30 يوم</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Object.entries(METRIC_CONFIG).map(([key, config]) => {
            const Icon = config.icon;
            let value: string;
            if (key === "bloodPressure") {
              value = `${latestVital.systolic}/${latestVital.diastolic}`;
            } else {
              value = String(latestVital[key as keyof VitalEntry]);
            }
            return (
              <div key={key} className="rounded-lg border p-3">
                <div className="mb-1 flex items-center gap-2">
                  <Icon className="h-4 w-4" style={{ color: config.color }} />
                  <span className="text-xs text-muted-foreground">{config.label}</span>
                </div>
                <p className="text-xl font-semibold">
                  {value}
                  <span className="mr-1 text-xs font-normal text-muted-foreground">{config.unit}</span>
                </p>
                <p className="text-xs text-muted-foreground">الطبيعي: {config.normalRange}</p>
              </div>
            );
          })}
        </div>

        <Tabs defaultValue="bloodSugar">
          <TabsList className="mb-4">
            <TabsTrigger value="bloodSugar">سكر الدم</TabsTrigger>
            <TabsTrigger value="bloodPressure">ضغط الدم</TabsTrigger>
            <TabsTrigger value="heartRate">ضربات القلب</TabsTrigger>
            <TabsTrigger value="oxygenLevel">الأكسجين</TabsTrigger>
          </TabsList>

          <TabsContent value="bloodSugar">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={vitals}>
                  <defs>
                    <linearGradient id="gradBS" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(210, 80%, 45%)" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="hsl(210, 80%, 45%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} className="text-muted-foreground" />
                  <YAxis tick={{ fontSize: 12 }} className="text-muted-foreground" />
                  <Tooltip content={<CustomTooltip metric="bloodSugar" />} />
                  <Area type="monotone" dataKey="bloodSugar" name="سكر الدم" stroke="hsl(210, 80%, 45%)" fill="url(#gradBS)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="bloodPressure">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={vitals}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip metric="bloodPressure" />} />
                  <Line type="monotone" dataKey="systolic" name="الانقباضي" stroke="hsl(340, 65%, 50%)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="diastolic" name="الانبساطي" stroke="hsl(340, 65%, 50%)" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="heartRate">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={vitals}>
                  <defs>
                    <linearGradient id="gradHR" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip metric="heartRate" />} />
                  <Area type="monotone" dataKey="heartRate" name="ضربات القلب" stroke="hsl(0, 72%, 51%)" fill="url(#gradHR)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="oxygenLevel">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={vitals}>
                  <defs>
                    <linearGradient id="gradO2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(168, 60%, 42%)" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="hsl(168, 60%, 42%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis domain={[90, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip metric="oxygenLevel" />} />
                  <Area type="monotone" dataKey="oxygenLevel" name="تشبع الأكسجين" stroke="hsl(168, 60%, 42%)" fill="url(#gradO2)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default VitalsChart;
