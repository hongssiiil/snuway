import { motion } from "motion/react";
import { MapPin, Star, ChevronRight, Plus, LogOut, BusFront, Car } from "lucide-react";
import { useState, useEffect } from "react";
import HomeMapSection from "./HomeMapSection";
import { USER_FIXED_LOCATION_LABEL } from "../constants/userLocation";

interface HomeScreenProps {
  username: string;
  onSelectDestination: (destination: string) => void;
  /** 행정관 → 서울대입구역 셔틀 단축 (경로 비교 · 셔틀 탭) */
  onFavoriteShuttleAdmin?: () => void;
  /** 43동 → 서울대입구역 택시 팟 단축 */
  onFavoriteTaxiDorm43?: () => void;
  onLogout?: () => void;
}

export default function HomeScreen({
  username,
  onSelectDestination,
  onFavoriteShuttleAdmin,
  onFavoriteTaxiDorm43,
  onLogout,
}: HomeScreenProps) {
  const [showDestinations, setShowDestinations] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowDestinations(true);
    }, 400);

    return () => clearTimeout(timer);
  }, []);

  const destinations = [
    { id: "snu-station", name: "서울대입구역", icon: "🚇" },
    { id: "nakseongdae", name: "낙성대역", icon: "🚇" },
    { id: "daehak-dong", name: "대학동", icon: "🏘️" },
    { id: "snu", name: "서울대", icon: "🎓" },
  ];

  const favorites: {
    from: string;
    to: string;
    shortcut?: "shuttle-admin" | "taxi-dorm43";
  }[] = [
    { from: "행정관", to: "서울대입구역", shortcut: "shuttle-admin" },
    { from: "43동", to: "서울대입구역", shortcut: "taxi-dorm43" },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="px-6 pt-16 pb-8">
        <div className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h1 className="text-3xl mb-2" style={{ fontWeight: 700 }}>어서오세요,</h1>
              <h1 className="text-3xl mb-2" style={{ fontWeight: 700 }}>{username}님!</h1>
            </motion.div>
            {onLogout && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onLogout}
                className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                title="로그아웃"
              >
                <LogOut size={20} className="text-gray-600" />
              </motion.button>
            )}
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.3 }}
            className="text-gray-500 text-lg mb-8"
          >
            어디로 갈까요?
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.3 }}
        >
          <h3 className="text-base mb-3 flex items-center gap-2" style={{ fontWeight: 700 }}>
            <Star size={18} className="text-yellow-500 fill-yellow-500" />
            즐겨찾기
          </h3>
          <div className="space-y-2 mb-8">
            {favorites.map((fav, index) => {
              const isShuttle = fav.shortcut === "shuttle-admin";
              const isTaxi = fav.shortcut === "taxi-dorm43";
              const handleClick = () => {
                if (isShuttle && onFavoriteShuttleAdmin) {
                  onFavoriteShuttleAdmin();
                  return;
                }
                if (isTaxi && onFavoriteTaxiDorm43) {
                  onFavoriteTaxiDorm43();
                  return;
                }
                onSelectDestination(fav.to);
              };
              const shuttleClass =
                "w-full bg-gradient-to-r from-[#3182F6] to-[#2563eb] hover:from-[#2563eb] hover:to-[#1e40af] text-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all active:scale-98 flex items-center justify-between";
              const taxiClass =
                "w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all active:scale-98 flex items-center justify-between";
              return (
                <motion.button
                  key={index}
                  type="button"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + index * 0.05, duration: 0.3 }}
                  onClick={handleClick}
                  className={isTaxi ? taxiClass : shuttleClass}
                  aria-label={
                    isShuttle
                      ? `${fav.from}에서 ${fav.to}까지 셔틀 경로 보기`
                      : isTaxi
                        ? `${fav.from}에서 ${fav.to}까지 택시 팟`
                        : undefined
                  }
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="w-8 h-8 shrink-0 bg-white/20 rounded-full flex items-center justify-center">
                      {isShuttle ? (
                        <BusFront size={18} strokeWidth={2.25} />
                      ) : isTaxi ? (
                        <Car size={18} strokeWidth={2.25} />
                      ) : (
                        <MapPin size={16} />
                      )}
                    </div>
                    <div className="min-w-0 text-left">
                      <div className="text-sm truncate" style={{ fontWeight: 700 }}>
                        {fav.from} → {fav.to}
                      </div>
                      {isShuttle && (
                        <div className="mt-0.5 text-[11px] font-semibold text-white/85">
                          셔틀 · 대기 6분 · 이동 11분
                        </div>
                      )}
                      {isTaxi && (
                        <div className="mt-0.5 text-[11px] font-semibold text-white/85">
                          택시 팟으로 바로 이동
                        </div>
                      )}
                    </div>
                  </div>
                  <ChevronRight size={18} className="shrink-0" />
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {showDestinations && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-6"
          >
            <h3 className="mb-4 text-lg" style={{ fontWeight: 700 }}>목적지 선택</h3>
            <div className="space-y-3">
              {destinations.map((dest, index) => (
                <motion.button
                  key={dest.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03, duration: 0.3 }}
                  onClick={() => onSelectDestination(dest.name)}
                  className="w-full bg-gray-50 hover:bg-gray-100 rounded-2xl p-5 transition-all active:scale-98 flex items-center gap-4"
                >
                  <div className="text-3xl">{dest.icon}</div>
                  <div className="text-left flex-1" style={{ fontWeight: 600 }}>{dest.name}</div>
                  <ChevronRight size={20} className="text-gray-400" />
                </motion.button>
              ))}

              <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: destinations.length * 0.03, duration: 0.3 }}
                onClick={() => onSelectDestination("직접 설정")}
                className="w-full bg-gray-50 hover:bg-gray-100 rounded-2xl p-5 transition-all active:scale-98 flex items-center justify-center gap-2"
              >
                <Plus size={20} className="text-[#3182F6]" />
                <span style={{ fontWeight: 600 }}>직접 설정</span>
              </motion.button>
            </div>
          </motion.div>
        )}
        </div>
      </div>
      <div className="shrink-0">
        <h3
          className="border-t border-gray-100 bg-gray-50 px-4 py-2.5 text-xs leading-snug text-gray-800 sm:text-sm"
          style={{ fontWeight: 700 }}
        >
          현재 위치 · {USER_FIXED_LOCATION_LABEL}
        </h3>
        <HomeMapSection />
      </div>
    </div>
  );
}
