import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Button } from "../../components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "../../components/ui/input-otp";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import { Mail, Lock, ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";

interface LoginScreenProps {
  onLoginSuccess: () => void;
}

export function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from =
    (location.state as { from?: string } | undefined)?.from || "/search";

  const [authMethod, setAuthMethod] = useState<"password" | "otp">("password");

  // Password login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // OTP login state
  const [otpEmail, setOtpEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    debugger;
    e.preventDefault();

    if (!email || !password) {
      toast.error("Please enter both email and password");
      return;
    }

    if (!validateEmail(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsLoggingIn(true);
    try {
      await login(email, password);
      setIsLoggingIn(false);
      toast.success(`Welcome back! Logged in as ${user.role}`);
      navigate(from, { replace: true });
    } catch (err: any) {
      setIsLoggingIn(false);
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Login failed. Please try again.";
      toast.error(msg);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!otpEmail) {
      toast.error("Please enter your email address");
      return;
    }

    if (!validateEmail(otpEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsSendingOtp(true);

    // Simulate sending OTP
    setTimeout(() => {
      // Generate random 6-digit OTP for demo
      const generatedOtp = Math.floor(
        100000 + Math.random() * 900000
      ).toString();
      console.log("Demo OTP:", generatedOtp); // In production, this would be sent via email

      toast.success(`OTP sent to ${otpEmail}`, {
        description: `Demo OTP: ${generatedOtp} (check console)`,
        duration: 10000,
      });

      setOtpSent(true);
      setIsSendingOtp(false);

      // Store OTP in session storage for demo verification
      sessionStorage.setItem("demoOtp", generatedOtp);
    }, 1500);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (otp.length !== 6) {
      toast.error("Please enter the complete 6-digit OTP");
      return;
    }

    setIsVerifyingOtp(true);

    // Simulate OTP verification
    setTimeout(() => {
      const storedOtp = sessionStorage.getItem("demoOtp");

      if (otp === storedOtp) {
        toast.success("OTP verified successfully!");
        localStorage.setItem("userEmail", otpEmail);
        localStorage.setItem("userRole", "recruiter");
        sessionStorage.removeItem("demoOtp");
        onLoginSuccess();
      } else {
        toast.error("Invalid OTP. Please try again.");
        setOtp("");
      }
      setIsVerifyingOtp(false);
    }, 1500);
  };

  const handleResendOtp = () => {
    setOtp("");
    setOtpSent(false);
    toast.info("You can now request a new OTP");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-600 text-white mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-slate-900 mb-2">Recruitment Portal</h1>
          <p className="text-slate-600">Sign in to access your account</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="space-y-1">
            <CardTitle>Welcome Back</CardTitle>
            <CardDescription>
              Choose your preferred authentication method
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs
              value={authMethod}
              onValueChange={(value) =>
                setAuthMethod(value as "password" | "otp")
              }
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger
                  value="password"
                  className="flex items-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  Password
                </TabsTrigger>
                <TabsTrigger value="otp" className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email OTP
                </TabsTrigger>
              </TabsList>

              {/* Password Login Tab */}
              <TabsContent value="password" className="space-y-4 mt-6">
                <form onSubmit={handlePasswordLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10"
                        disabled={isLoggingIn}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10"
                        disabled={isLoggingIn}
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoggingIn}
                  >
                    {isLoggingIn ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      "Sign in with Password"
                    )}
                  </Button>
                </form>

                <div className="text-center pt-4 border-t">
                  <p className="text-sm text-slate-600">Demo Credentials:</p>
                  <div className="mt-2 space-y-1">
                    <p className="text-xs text-slate-500">
                      Admin: admin@example.com / admin123
                    </p>
                    <p className="text-xs text-slate-500">
                      Recruiter: recruiter@example.com / recruiter123
                    </p>
                  </div>
                </div>
              </TabsContent>

              {/* OTP Login Tab */}
              <TabsContent value="otp" className="space-y-4 mt-6">
                {!otpSent ? (
                  <form onSubmit={handleSendOtp} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="otp-email">Email Address</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <Input
                          id="otp-email"
                          type="email"
                          placeholder="name@example.com"
                          value={otpEmail}
                          onChange={(e) => setOtpEmail(e.target.value)}
                          className="pl-10"
                          disabled={isSendingOtp}
                        />
                      </div>
                      <p className="text-xs text-slate-500">
                        We'll send a 6-digit verification code to your email
                      </p>
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={isSendingOtp}
                    >
                      {isSendingOtp ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Sending OTP...
                        </>
                      ) : (
                        <>
                          <Mail className="w-4 h-4 mr-2" />
                          Send OTP
                        </>
                      )}
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="otp-input">Enter OTP</Label>
                      <p className="text-sm text-slate-600">
                        Code sent to {otpEmail}
                      </p>
                      <div className="flex justify-center">
                        <InputOTP
                          maxLength={6}
                          value={otp}
                          onChange={(value) => setOtp(value)}
                          disabled={isVerifyingOtp}
                        >
                          <InputOTPGroup>
                            <InputOTPSlot index={0} />
                            <InputOTPSlot index={1} />
                            <InputOTPSlot index={2} />
                            <InputOTPSlot index={3} />
                            <InputOTPSlot index={4} />
                            <InputOTPSlot index={5} />
                          </InputOTPGroup>
                        </InputOTP>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Button
                        type="submit"
                        className="w-full"
                        disabled={isVerifyingOtp || otp.length !== 6}
                      >
                        {isVerifyingOtp ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Verifying...
                          </>
                        ) : (
                          "Verify & Sign In"
                        )}
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        className="w-full"
                        onClick={handleResendOtp}
                        disabled={isVerifyingOtp}
                      >
                        Resend OTP
                      </Button>
                    </div>
                  </form>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="text-center mt-6">
          <p className="text-sm text-slate-500">
            Secured by end-to-end encryption
          </p>
        </div>
      </div>
    </div>
  );
}
