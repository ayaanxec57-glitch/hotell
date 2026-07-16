import { useState, useEffect, useRef, FormEvent, ChangeEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Crown, Key, User, ShieldCheck, RefreshCw, Eye, EyeOff, Upload, Mail, Phone, Lock, Sparkles } from "lucide-react";

interface LoginScreenProps {
  onLoginSuccess: (username: string, profileImage: string) => void;
  isLightTheme?: boolean;
}

export default function LoginScreen({ onLoginSuccess, isLightTheme = false }: LoginScreenProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  
  // Login States
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  // Signup States
  const [signupUsername, setSignupUsername] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [signupProfileImage, setSignupProfileImage] = useState<string>("");
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirmPassword, setShowSignupConfirmPassword] = useState(false);

  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Generate a random 5-character premium alphanumeric CAPTCHA
  const generateCaptcha = (keepError = false) => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // No confusing O, 0, I, 1
    let result = "";
    for (let i = 0; i < 5; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(result);
    setCaptchaInput("");
    if (!keepError) {
      setError(null);
    }
  };

  useEffect(() => {
    generateCaptcha();
  }, [mode]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setSignupProfileImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedUsername = username.trim();
    if (!trimmedUsername) {
      setError("Please specify your sovereign identity.");
      return;
    }

    // Retrieve users list mapping username to password
    const usersJson = localStorage.getItem("sovereign_users");
    let usersMap: Record<string, string> = {};
    if (usersJson) {
      try {
        usersMap = JSON.parse(usersJson);
      } catch {
        usersMap = {};
      }
    }

    const normalizedUsername = trimmedUsername.toLowerCase();
    
    // Check if usersMap is empty or if Butki/Julian Voss is not in usersMap, seed them with passcode "any"
    if (usersMap[normalizedUsername] === undefined && (normalizedUsername === "butki" || normalizedUsername === "julian voss")) {
      usersMap[normalizedUsername] = "any";
      localStorage.setItem("sovereign_users", JSON.stringify(usersMap));
    }

    const storedPassword = usersMap[normalizedUsername];

    // Check if user exists first as requested
    if (storedPassword === undefined) {
      setError("This sovereign identity does not exist. Please establish a signup profile first.");
      generateCaptcha(true);
      return;
    }

    // Since user exists, check other credentials
    if (!password.trim()) {
      setError("Please key in your security passcode.");
      return;
    }

    if (captchaInput.toUpperCase() !== captchaCode) {
      setError("Verification code mismatch. Please review and try again.");
      generateCaptcha(true);
      return;
    }

    if (storedPassword !== password) {
      setError("Invalid security passcode for this sovereign identity.");
      generateCaptcha(true);
      return;
    }

    // Retrieve profile details (image, etc.) if any
    const profilesJson = localStorage.getItem("sovereign_user_profiles");
    let profileImageToUse = "";
    if (profilesJson) {
      try {
        const profilesMap = JSON.parse(profilesJson);
        const userProfile = profilesMap[normalizedUsername];
        if (userProfile && userProfile.profileImage) {
          profileImageToUse = userProfile.profileImage;
        }
      } catch (err) {
        console.error("Failed to parse user profiles database", err);
      }
    }

    setIsLoading(true);
    setTimeout(() => {
      onLoginSuccess(trimmedUsername, profileImageToUse);
    }, 1500);
  };

  const handleSignupSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedUsername = signupUsername.trim();
    if (!trimmedUsername) {
      setError("Please specify your desired Sovereign Username.");
      return;
    }
    if (trimmedUsername.toLowerCase() === "julian voss" || trimmedUsername.toLowerCase() === "butki") {
      setError("This elite name is reserved for our default sovereign identity.");
      return;
    }
    if (!signupPassword) {
      setError("Please establish a strong security passcode.");
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      setError("Passcodes do not match. Please verify your typing.");
      return;
    }

    // Retrieve or initialize users map
    const usersJson = localStorage.getItem("sovereign_users") || "{}";
    let usersMap: Record<string, string> = {};
    try {
      usersMap = JSON.parse(usersJson);
    } catch {
      usersMap = {};
    }

    const normalizedUsername = trimmedUsername.toLowerCase();
    if (usersMap[normalizedUsername] !== undefined) {
      setError("This sovereign identity is already registered in our active ledger.");
      return;
    }

    // Register passcode
    usersMap[normalizedUsername] = signupPassword;
    localStorage.setItem("sovereign_users", JSON.stringify(usersMap));

    // Register profile details
    const profilesJson = localStorage.getItem("sovereign_user_profiles") || "{}";
    let profilesMap: Record<string, any> = {};
    try {
      profilesMap = JSON.parse(profilesJson);
    } catch {
      profilesMap = {};
    }

    profilesMap[normalizedUsername] = {
      username: trimmedUsername,
      email: signupEmail,
      phone: signupPhone,
      profileImage: signupProfileImage,
    };
    localStorage.setItem("sovereign_user_profiles", JSON.stringify(profilesMap));

    // Initialize user's pass states to false to ensure they start as fresh guest
    localStorage.removeItem(`has_gold_pass_${normalizedUsername}`);
    localStorage.removeItem(`has_elite_pass_${normalizedUsername}`);

    // Call welcome email API if user specified an email
    if (signupEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupEmail)) {
      fetch("/api/send-welcome-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: signupEmail,
          username: trimmedUsername,
        }),
      }).catch((err) => {
        console.warn("Failed to dispatch welcome email in background:", err);
      });
    }

    setIsLoading(true);
    setTimeout(() => {
      onLoginSuccess(trimmedUsername, signupProfileImage);
    }, 1500);
  };

  return (
    <div className={`fixed inset-0 z-[200] flex items-center justify-center font-sans overflow-y-auto py-10 ${
      isLightTheme ? "bg-[#fbf9f6] text-[#2c2925]" : "bg-[#0d0d0d] text-[#e5e2e1]"
    }`}>
      {/* Absolute high-end abstract backgrounds */}
      <div className="absolute inset-0 z-0 opacity-40 pointer-events-none">
        <div className={`absolute -top-40 -left-40 w-96 h-96 rounded-full blur-3xl ${
          isLightTheme ? "bg-[#8e6f20]/10" : "bg-[#f2ca50]/5"
        }`} />
        <div className={`absolute -bottom-40 -right-40 w-96 h-96 rounded-full blur-3xl ${
          isLightTheme ? "bg-[#786c5f]/15" : "bg-[#f2ca50]/10"
        }`} />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-lg px-6 my-auto"
      >
        <div className={`border p-6 md:p-10 shadow-2xl backdrop-blur-xl transition-all duration-500 ${
          isLightTheme 
            ? "bg-[#fbf9f6]/95 border-[#786c5f]/25 text-[#2c2925] shadow-[#786c5f]/10" 
            : "bg-[#131313]/95 border-[#99907c]/25 text-[#e5e2e1] shadow-[#000]/60"
        }`}>
          {/* Header */}
          <div className="text-center space-y-2 mb-6">
            <div className="flex justify-center">
              <div className={`p-3 border rounded-full transition-all ${
                isLightTheme ? "border-[#8e6f20]/30 text-[#8e6f20] bg-[#f4efe9]" : "border-[#f2ca50]/30 text-[#f2ca50] bg-white/5"
              }`}>
                <Crown size={22} className="animate-pulse" />
              </div>
            </div>
            <div>
              <span className={`text-[8px] font-mono tracking-[0.25em] uppercase ${
                isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"
              }`}>
                {mode === "login" ? "Sovereign Access Portal" : "Establish Sovereign Identity"}
              </span>
              <h2 className="font-serif text-2xl md:text-3xl tracking-widest font-light mt-1">
                THE ELITE
              </h2>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {mode === "login" ? (
              <motion.form 
                key="login-form"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleLoginSubmit} 
                className="space-y-4"
              >
                {/* Username */}
                <div className="space-y-1">
                  <label className={`block text-[9px] font-mono uppercase tracking-widest ${
                    isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
                  }`}>
                    Sovereign Identity
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#99907c]">
                      <User size={13} />
                    </span>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      disabled={isLoading}
                      className={`w-full pl-9 pr-4 py-2.5 text-xs font-sans border transition-all duration-300 focus:outline-none focus:ring-0 ${
                        isLightTheme 
                          ? "bg-[#f4efe9] border-[#786c5f]/20 text-[#2c2925] focus:border-[#8e6f20]" 
                          : "bg-[#181818] border-[#99907c]/20 text-white focus:border-[#f2ca50]"
                      }`}
                      placeholder="Enter username"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <label className={`block text-[9px] font-mono uppercase tracking-widest ${
                    isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
                  }`}>
                    Sovereign Passcode
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#99907c]">
                      <Key size={13} />
                    </span>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                      className={`w-full pl-9 pr-10 py-2.5 text-xs font-sans border transition-all duration-300 focus:outline-none focus:ring-0 ${
                        isLightTheme 
                          ? "bg-[#f4efe9] border-[#786c5f]/20 text-[#2c2925] focus:border-[#8e6f20]" 
                          : "bg-[#181818] border-[#99907c]/20 text-white focus:border-[#f2ca50]"
                      }`}
                      placeholder="Enter passcode"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#99907c] hover:text-[#f2ca50] transition-colors"
                    >
                      {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                  </div>
                </div>

                {/* CAPTCHA Display & Input */}
                <div className="space-y-1 pt-1">
                  <label className={`block text-[9px] font-mono uppercase tracking-widest ${
                    isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
                  }`}>
                    Human Verification
                  </label>
                  
                  <div className="flex gap-2">
                    <div className={`flex-1 flex items-center justify-between px-4 py-2 border relative select-none ${
                      isLightTheme 
                        ? "bg-[#f4efe9] border-[#786c5f]/20 text-[#8e6f20]" 
                        : "bg-[#181818] border-[#99907c]/20 text-[#f2ca50]"
                    }`}>
                      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-30">
                        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                          <line x1="0" y1="5" x2="100%" y2="35" stroke="currentColor" strokeWidth="1.5" />
                          <line x1="0" y1="35" x2="100%" y2="5" stroke="currentColor" strokeWidth="1" />
                        </svg>
                      </div>
                      <span className="font-mono text-base tracking-[0.4em] font-bold italic select-none relative z-10">
                        {captchaCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => generateCaptcha()}
                        className={`p-1.5 hover:scale-105 transition-all relative z-10 ${
                          isLightTheme ? "text-[#786c5f] hover:text-[#8e6f20]" : "text-[#99907c] hover:text-[#f2ca50]"
                        }`}
                        title="Generate new code"
                      >
                        <RefreshCw size={12} className={isLoading ? "animate-spin" : ""} />
                      </button>
                    </div>

                    <div className="flex-1">
                      <input
                        type="text"
                        value={captchaInput}
                        onChange={(e) => setCaptchaInput(e.target.value)}
                        disabled={isLoading}
                        maxLength={5}
                        className={`w-full px-3 py-2.5 text-center text-sm font-mono border transition-all duration-300 focus:outline-none focus:ring-0 uppercase ${
                          isLightTheme 
                            ? "bg-[#f4efe9] border-[#786c5f]/20 text-[#2c2925] focus:border-[#8e6f20]" 
                            : "bg-[#181818] border-[#99907c]/20 text-white focus:border-[#f2ca50]"
                        }`}
                        placeholder="Type code"
                        autoComplete="off"
                      />
                    </div>
                  </div>
                </div>

                {/* Error Message */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -5, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="p-3 border border-red-500 bg-red-950/80 text-red-200 text-xs font-mono uppercase tracking-wider text-center font-semibold rounded-sm flex items-center justify-center space-x-2 shadow-lg shadow-red-950/50"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping mr-1 shrink-0" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full mt-2 py-3 px-4 font-semibold text-xs tracking-widest uppercase transition-all duration-300 font-mono text-center flex items-center justify-center space-x-2 ${
                    isLightTheme
                      ? "bg-[#8e6f20] text-white hover:bg-[#725818]"
                      : "bg-[#f2ca50] text-[#3c2f00] hover:bg-[#d4af37]"
                  } ${isLoading ? "opacity-70 cursor-not-allowed" : "hover:scale-[1.01]"}`}
                >
                  {isLoading ? (
                    <>
                      <ShieldCheck size={14} className="animate-bounce" />
                      <span>Authorizing Identity...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={14} />
                      <span>Access Sanctuary</span>
                    </>
                  )}
                </button>
              </motion.form>
            ) : (
              <motion.form 
                key="signup-form"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleSignupSubmit} 
                className="space-y-4"
              >
                {/* Elegant Portrait Avatar Selection */}
                <div className="space-y-2">
                  <label className={`block text-[9px] font-mono uppercase tracking-widest text-center ${
                    isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
                  }`}>
                    Sovereign Portrait Avatar (Optional)
                  </label>
                  
                  <div className="flex flex-col items-center justify-center space-y-3.5 pb-2">
                    {/* Live Dynamic Preview */}
                    <div className="flex items-center space-x-5">
                      <div className={`relative w-16 h-16 rounded-full overflow-hidden p-[1px] ${
                        isLightTheme ? "bg-[#8e6f20]" : "bg-[#f2ca50]"
                      }`}>
                        {signupProfileImage ? (
                          <img
                            src={signupProfileImage}
                            alt="Sovereign preview"
                            className="w-full h-full object-cover rounded-full"
                          />
                        ) : (
                          <div className={`w-full h-full rounded-full flex items-center justify-center font-serif text-xl font-bold uppercase ${
                            isLightTheme ? "bg-[#f4efe9] text-[#8e6f20]" : "bg-[#1c1c1c] text-[#f2ca50]"
                          }`}>
                            {signupUsername ? signupUsername.trim().charAt(0) : <User size={20} />}
                          </div>
                        )}
                      </div>

                      {/* File upload trigger */}
                      <div className="flex flex-col space-y-1.5">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className={`px-3 py-1.5 text-[9px] font-mono uppercase tracking-widest border flex items-center space-x-1.5 transition-colors ${
                            isLightTheme 
                              ? "border-[#786c5f]/30 text-[#786c5f] hover:bg-[#786c5f]/5" 
                              : "border-[#99907c]/20 text-[#e5e2e1] hover:bg-white/5"
                          }`}
                        >
                          <Upload size={10} />
                          <span>Upload Custom Portrait</span>
                        </button>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          accept="image/*"
                          className="hidden"
                        />
                        {signupProfileImage && (
                          <button
                            type="button"
                            onClick={() => setSignupProfileImage("")}
                            className="text-[9px] font-mono text-red-500 hover:underline uppercase tracking-wider text-left"
                          >
                            Reset to Initial Fallback
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Grid for credentials to fit beautifully */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Username */}
                  <div className="space-y-1 col-span-1 md:col-span-2">
                    <label className={`block text-[9px] font-mono uppercase tracking-widest ${
                      isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
                    }`}>
                      Sovereign Username *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#99907c]">
                        <User size={13} />
                      </span>
                      <input
                        type="text"
                        value={signupUsername}
                        onChange={(e) => setSignupUsername(e.target.value)}
                        disabled={isLoading}
                        className={`w-full pl-9 pr-4 py-2 text-xs font-sans border transition-all duration-300 focus:outline-none focus:ring-0 ${
                          isLightTheme 
                            ? "bg-[#f4efe9] border-[#786c5f]/20 text-[#2c2925] focus:border-[#8e6f20]" 
                            : "bg-[#181818] border-[#99907c]/20 text-white focus:border-[#f2ca50]"
                        }`}
                        placeholder="e.g. Alyssia Sterling"
                        required
                      />
                    </div>
                  </div>

                  {/* Email - Optional */}
                  <div className="space-y-1">
                    <label className={`block text-[9px] font-mono uppercase tracking-widest ${
                      isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
                    }`}>
                      Email Address (Optional)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#99907c]">
                        <Mail size={13} />
                      </span>
                      <input
                        type="email"
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        disabled={isLoading}
                        className={`w-full pl-9 pr-4 py-2 text-xs font-sans border transition-all duration-300 focus:outline-none focus:ring-0 ${
                          isLightTheme 
                            ? "bg-[#f4efe9] border-[#786c5f]/20 text-[#2c2925] focus:border-[#8e6f20]" 
                            : "bg-[#181818] border-[#99907c]/20 text-white focus:border-[#f2ca50]"
                        }`}
                        placeholder="vip@domain.com"
                      />
                    </div>
                  </div>

                  {/* Phone - Optional */}
                  <div className="space-y-1">
                    <label className={`block text-[9px] font-mono uppercase tracking-widest ${
                      isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
                    }`}>
                      Secure Phone (Optional)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#99907c]">
                        <Phone size={13} />
                      </span>
                      <input
                        type="tel"
                        value={signupPhone}
                        onChange={(e) => setSignupPhone(e.target.value)}
                        disabled={isLoading}
                        className={`w-full pl-9 pr-4 py-2 text-xs font-sans border transition-all duration-300 focus:outline-none focus:ring-0 ${
                          isLightTheme 
                            ? "bg-[#f4efe9] border-[#786c5f]/20 text-[#2c2925] focus:border-[#8e6f20]" 
                            : "bg-[#181818] border-[#99907c]/20 text-white focus:border-[#f2ca50]"
                        }`}
                        placeholder="+44 7911 123456"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="space-y-1 col-span-1">
                    <label className={`block text-[9px] font-mono uppercase tracking-widest ${
                      isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
                    }`}>
                      Sovereign Passcode *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#99907c]">
                        <Lock size={13} />
                      </span>
                      <input
                        type={showSignupPassword ? "text" : "password"}
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        disabled={isLoading}
                        className={`w-full pl-9 pr-10 py-2 text-xs font-sans border transition-all duration-300 focus:outline-none focus:ring-0 ${
                          isLightTheme 
                            ? "bg-[#f4efe9] border-[#786c5f]/20 text-[#2c2925] focus:border-[#8e6f20]" 
                            : "bg-[#181818] border-[#99907c]/20 text-white focus:border-[#f2ca50]"
                        }`}
                        placeholder="Create passcode"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPassword(!showSignupPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#99907c] hover:text-[#f2ca50] transition-colors"
                      >
                        {showSignupPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-1 col-span-1">
                    <label className={`block text-[9px] font-mono uppercase tracking-widest ${
                      isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
                    }`}>
                      Confirm Passcode *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#99907c]">
                        <Lock size={13} />
                      </span>
                      <input
                        type={showSignupConfirmPassword ? "text" : "password"}
                        value={signupConfirmPassword}
                        onChange={(e) => setSignupConfirmPassword(e.target.value)}
                        disabled={isLoading}
                        className={`w-full pl-9 pr-10 py-2 text-xs font-sans border transition-all duration-300 focus:outline-none focus:ring-0 ${
                          isLightTheme 
                            ? "bg-[#f4efe9] border-[#786c5f]/20 text-[#2c2925] focus:border-[#8e6f20]" 
                            : "bg-[#181818] border-[#99907c]/20 text-white focus:border-[#f2ca50]"
                        }`}
                        placeholder="Re-type passcode"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupConfirmPassword(!showSignupConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#99907c] hover:text-[#f2ca50] transition-colors"
                      >
                        {showSignupConfirmPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Error Message */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -5, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="p-3 border border-red-500 bg-red-950/80 text-red-200 text-xs font-mono uppercase tracking-wider text-center font-semibold rounded-sm flex items-center justify-center space-x-2 shadow-lg shadow-red-950/50"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping mr-1 shrink-0" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full mt-2 py-3 px-4 font-semibold text-xs tracking-widest uppercase transition-all duration-300 font-mono text-center flex items-center justify-center space-x-2 ${
                    isLightTheme
                      ? "bg-[#8e6f20] text-white hover:bg-[#725818]"
                      : "bg-[#f2ca50] text-[#3c2f00] hover:bg-[#d4af37]"
                  } ${isLoading ? "opacity-70 cursor-not-allowed" : "hover:scale-[1.01]"}`}
                >
                  {isLoading ? (
                    <>
                      <Sparkles size={14} className="animate-bounce" />
                      <span>Forging Sovereign Ledger...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} />
                      <span>Establish Sovereign Identity</span>
                    </>
                  )}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Toggle Login/Signup Modes */}
          <div className="mt-6 text-center border-t border-[#786c5f]/15 pt-5">
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setError(null);
                generateCaptcha();
              }}
              className={`text-[13px] font-serif tracking-wide italic transition-all duration-300 relative group inline-flex items-center gap-1.5 cursor-pointer ${
                isLightTheme ? "text-[#786c5f] hover:text-[#8e6f20]" : "text-[#99907c] hover:text-[#f2ca50]"
              }`}
            >
              <span>
                {mode === "login" ? "Don't have an account?" : "Already have an account?"}
              </span>
              <span className={`font-serif font-semibold underline underline-offset-4 decoration-1 transition-colors duration-300 ${
                isLightTheme 
                  ? "text-[#8e6f20] decoration-[#8e6f20]/30 group-hover:decoration-[#8e6f20] group-hover:text-[#725818]" 
                  : "text-[#f2ca50] decoration-[#f2ca50]/30 group-hover:decoration-[#f2ca50] group-hover:text-[#d4af37]"
              }`}>
                {mode === "login" ? "Sign up" : "Sign in"}
              </span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
