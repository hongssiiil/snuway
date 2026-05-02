import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AlertCircle, Eye, EyeOff, Check } from "lucide-react";

interface SplashScreenProps {
  onLogin: (username: string) => void;
}

export default function SplashScreen({ onLogin }: SplashScreenProps) {
  const [showLogin, setShowLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [autoLogin, setAutoLogin] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLogin(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const handleLogin = () => {
    if (username === "jipdori" && password === "home1234") {
      onLogin("홈런볼");
    } else {
      setError("아이디 또는 비밀번호를 확인해주세요");
    }
  };

  const handleSignup = () => {
    setShowSignupModal(true);
  };

  return (
    <>
    <div className="h-full bg-gradient-to-b from-[#3182F6] to-[#1e5fcc] flex flex-col items-center justify-center px-6 relative overflow-hidden">
      <motion.div
        initial={{ scale: 1, y: 0 }}
        animate={
          showLogin
            ? { scale: 0.5, y: -160 }
            : { scale: 1, y: 0 }
        }
        transition={{
          type: "spring",
          stiffness: 200,
          damping: 25,
        }}
        className="text-center"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-white"
        >
          <div className="w-24 h-24 bg-white rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-2xl">
            <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
              <path d="M30 10L45 20V40L30 50L15 40V20L30 10Z" fill="#3182F6" stroke="#3182F6" strokeWidth="2"/>
              <path d="M30 25L37 30V40L30 45L23 40V30L30 25Z" fill="white"/>
            </svg>
          </div>
          <h1 className="text-5xl mb-2" style={{ fontWeight: 700 }}>SNU-Way</h1>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={
          showLogin
            ? { opacity: 1, y: 0 }
            : { opacity: 0, y: 50 }
        }
        transition={{
          delay: 0.2,
          type: "spring",
          stiffness: 200,
          damping: 25,
        }}
        className="w-full max-w-sm mt-12"
      >
        {showLogin && (
          <div className="bg-white rounded-t-[40px] p-8 shadow-2xl">
            <h2 className="text-2xl mb-2 text-center" style={{ fontWeight: 700 }}>안녕하세요</h2>
            <p className="text-center text-gray-500 mb-8">SNU-Way에 오신 것을 환영합니다</p>

            <div className="space-y-4">
              <div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError("");
                  }}
                  placeholder="아이디"
                  className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-[#3182F6] focus:outline-none transition-all text-base"
                />
              </div>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="비밀번호"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleLogin();
                    }
                  }}
                  className="w-full px-5 py-4 pr-12 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-[#3182F6] focus:outline-none transition-all text-base"
                />
                <button
                  type="button"
                  onMouseDown={() => setShowPassword(true)}
                  onMouseUp={() => setShowPassword(false)}
                  onMouseLeave={() => setShowPassword(false)}
                  onTouchStart={() => setShowPassword(true)}
                  onTouchEnd={() => setShowPassword(false)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2"
                >
                  <AlertCircle size={18} className="text-red-500 flex-shrink-0" />
                  <span className="text-sm text-red-700" style={{ fontWeight: 600 }}>{error}</span>
                </motion.div>
              )}

              <button
                onClick={handleLogin}
                className="w-full py-4 bg-[#3182F6] text-white rounded-2xl transition-all hover:bg-[#1e5fcc] active:scale-98 mt-6"
                style={{ fontWeight: 600, fontSize: '17px' }}
              >
                로그인
              </button>

              <div className="flex items-center justify-between pt-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAutoLogin(!autoLogin)}
                    className="w-5 h-5 rounded-full border-2 border-gray-300 flex items-center justify-center transition-all hover:border-[#3182F6]"
                    style={{
                      borderColor: autoLogin ? "#3182F6" : undefined,
                      backgroundColor: autoLogin ? "#3182F6" : "transparent",
                    }}
                  >
                    {autoLogin && <Check size={14} className="text-white" strokeWidth={3} />}
                  </button>
                  <label
                    htmlFor="autoLogin"
                    onClick={() => setAutoLogin(!autoLogin)}
                    className="text-sm text-gray-600 cursor-pointer"
                  >
                    자동 로그인
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleSignup}
                  className="text-sm text-[#3182F6] hover:text-[#1e5fcc] transition-colors"
                  style={{ fontWeight: 500 }}
                >
                  회원가입
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>

    <AnimatePresence>
      {showSignupModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-6"
          onClick={() => setShowSignupModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl"
          >
            <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <AlertCircle size={28} className="text-[#3182F6]" />
            </div>

            <h3 className="text-xl text-center mb-3" style={{ fontWeight: 700 }}>
              회원가입 제한
            </h3>

            <p className="text-center text-gray-600 mb-8">
              현재는 신입생 특별 기간으로<br />회원가입이 제한됩니다.
            </p>

            <button
              onClick={() => setShowSignupModal(false)}
              className="w-full py-4 bg-[#3182F6] text-white rounded-2xl transition-all hover:bg-[#1e5fcc] active:scale-98"
              style={{ fontWeight: 600 }}
            >
              확인
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}
