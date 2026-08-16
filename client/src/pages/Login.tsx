import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Mail, Lock, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { validateEmail, validatePassword } from "@/lib/validation";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { login } = useAuth();
  const navigate = useNavigate();

  // Validation errors state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const handleBlur = (fieldName: string, value: string, validator: (val: string) => any) => {
    setTouched(prev => ({ ...prev, [fieldName]: true }));
    const result = validator(value);
    if (!result.isValid) {
      setErrors(prev => ({ ...prev, [fieldName]: result.errorAr }));
    } else {
      setErrors(prev => ({ ...prev, [fieldName]: '' }));
    }
  };

  const renderError = (fieldName: string) => {
    if (touched[fieldName] && errors[fieldName]) {
      return (
        <div className="flex items-center gap-1 text-sm text-destructive mt-1">
          <AlertCircle className="h-3 w-3" />
          <span>{errors[fieldName]}</span>
        </div>
      );
    }
    return null;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login({ email, password });

      toast({
        title: "تم تسجيل الدخول بنجاح",
        description: "مرحباً بعودتك إلى ميدتراك مستشفى اللاذقية!",
      });

      navigate("/");
    } catch (error: any) {
      console.error("Login error:", error);
      toast({
        title: "فشل تسجيل الدخول",
        description: error.response?.data?.error || "البريد الإلكتروني أو كلمة المرور غير صحيحة. حاول مرة أخرى.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
          <CardHeader className="space-y-2 text-center">
            <div className="flex justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                <Activity className="h-6 w-6 text-primary-foreground" />
              </div>
            </div>
            <CardTitle className="text-2xl">مرحباً بعودتك</CardTitle>
            <CardDescription>سجّل الدخول إلى حسابك في ميدتراك مستشفى اللاذقية</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <div className="relative">
                  <Mail className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="doctor@hospital.com"
                    className="pr-9"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={(e) => handleBlur('email', e.target.value, validateEmail)}
                    required
                  />
                </div>
                {renderError('email')}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">كلمة المرور</Label>
                <div className="relative">
                  <Lock className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pr-9"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onBlur={(e) => handleBlur('password', e.target.value, validatePassword)}
                    required
                  />
                </div>
                {renderError('password')}
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
              </Button>
            </form>
            <div className="mt-6 text-center text-sm text-muted-foreground">
              ليس لديك حساب؟{" "}
              <Link to="/register" className="font-medium text-primary hover:underline">
                سجّل الآن
              </Link>
            </div>
          </CardContent>
        </Card>
    </div>
  );
};

export default Login;
