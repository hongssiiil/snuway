import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AlertCircle, Eye, EyeOff, Check, Info } from "lucide-react";

interface SplashScreenProps {
  onLogin: (username: string) => void;
}

type SplashModal = "none" | "signup" | "test-guide";

export default function SplashScreen({ onLogin }: SplashScreenProps) {
  const [showLogin, setShowLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [autoLogin, setAutoLogin] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [activeModal, setActiveModal] = useState<SplashModal>("none");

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
    setActiveModal("signup");
  };

  const closeModal = () => setActiveModal("none");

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
            <div className="mb-8 flex items-center justify-center gap-2 text-gray-500">
              <p className="text-center text-base leading-snug">SNU-Way에 오신 것을 환영합니다</p>
              <button
                type="button"
                onClick={() => setActiveModal("test-guide")}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#3182F6] transition-colors hover:bg-[#3182F6]/10 active:scale-95"
                aria-label="테스트 계정 안내 보기"
                title="테스트 안내"
              >
                <Info size={22} strokeWidth={2.25} className="text-[#3182F6]" aria-hidden />
              </button>
            </div>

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
      {activeModal !== "none" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6"
          onClick={closeModal}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl"
          >
            {activeModal === "signup" && (
              <>
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                  <AlertCircle size={28} className="text-[#3182F6]" />
                </div>
                <h3 className="mb-3 text-center text-xl" style={{ fontWeight: 700 }}>
                  회원가입 제한
                </h3>
                <p className="mb-8 text-center text-gray-600 leading-relaxed">
                  현재는 신입생 특별 기간으로
                  <br />
                  회원가입이 제한됩니다.
                </p>
              </>
            )}

            {activeModal === "test-guide" && (
              <>
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                  <Info size={28} strokeWidth={2.25} className="text-[#3182F6]" />
                </div>
                <h3 className="mb-3 text-center text-xl" style={{ fontWeight: 700 }}>
                  테스트 안내
                </h3>
                <p className="mb-5 text-center text-sm text-gray-600 leading-relaxed">
                  현재 테스트 중입니다.
                  <br />
                  아래 계정으로 로그인해 주세요.
                </p>
                <div className="mb-8 space-y-3 rounded-2xl border border-blue-100 bg-blue-50/80 px-4 py-4">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="shrink-0 text-gray-500" style={{ fontWeight: 600 }}>
                      아이디
                    </span>
                    <code className="rounded-lg bg-white px-3 py-1.5 text-[#1e40af] shadow-sm ring-1 ring-blue-100/80" style={{ fontWeight: 700 }}>
                      jipdori
                    </code>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="shrink-0 text-gray-500" style={{ fontWeight: 600 }}>
                      비밀번호
                    </span>
                    <code className="rounded-lg bg-white px-3 py-1.5 text-[#1e40af] shadow-sm ring-1 ring-blue-100/80" style={{ fontWeight: 700 }}>
                      home1234
                    </code>
                  </div>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={closeModal}
              className="w-full rounded-2xl bg-[#3182F6] py-4 text-white transition-all hover:bg-[#1e5fcc] active:scale-98"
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
