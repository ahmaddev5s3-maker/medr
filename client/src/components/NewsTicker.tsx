import { Bell } from "lucide-react";

const NewsTicker = () => {
  const newsItems = [
    "🏥 مستشفى اللاذقية ميدتراك يعلن عن افتتاح قسم جديد للقلب والأوعية الدموية",
    "💉 حملة تطعيم مجانية للإنفلونزا تبدأ من 15 أكتوبر - احجز موعدك الآن",
    "⏰ مواعيد العيادات الخارجية: 8 صباحاً - 4 مساءً من الأحد إلى الخميس",
    "🚨 خدمة الطوارئ تعمل على مدار الساعة طوال أيام الأسبوع",
    "📋 يرجى إحضار البطاقة الطبية والهوية الشخصية عند زيارة العيادات",
    "🩺 عيادة السكري متاحة كل يوم ثلاثاء وجمعة من 9 صباحاً - 12 ظهراً",
    "💊 الصيدلية تعمل من 8 صباحاً - 10 مساءً يومياً",
    "🔬 نتائج التحاليل المخبرية متاحة بعد 24 ساعة من أخذ العينة",
  ];

  return (
    <div className="bg-primary text-primary-foreground overflow-hidden">
      <div className="flex items-center">
        <div className="bg-primary-foreground/20 px-4 py-2 flex items-center gap-2 whitespace-nowrap">
          <Bell className="h-4 w-4" />
          <span className="font-semibold text-sm">أخبار وإشعارات</span>
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="animate-marquee whitespace-nowrap py-2 px-4">
            {newsItems.map((item, index) => (
              <span key={index} className="mx-8 text-sm">
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsTicker;
