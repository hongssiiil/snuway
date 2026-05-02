import { useState } from "react";
import { motion } from "motion/react";
import { ChevronLeft, Bus, BusFront, Car, Clock, Users, AlertTriangle, Zap } from "lucide-react";

type TransportType = "bus" | "shuttle" | "taxi";

interface RouteComparisonProps {
  from: string;
  to: string;
  onTaxiParty: () => void;
  onBack: () => void;
  initialTransportTab?: TransportType;
  shuttleOverride?: { waitTime: number; travelTime: number };
}

interface RouteInfo {
  waitTime: number;
  travelTime: number;
  totalTime: number;
  congestion?: "low" | "medium" | "high";
  cost?: number;
  interval?: number;
  stopName?: string;
  /** 버스 노선 번호 (표시용) */
  busNumber?: string;
}

type ShuttleTimetableRow = { slot: string; headway: string };

type ShuttleTimetableSection = {
  title: string;
  rows: ShuttleTimetableRow[];
};

const SHUTTLE_TIMETABLE_SNU_STATION: {
  routeLine: string;
  sections: ShuttleTimetableSection[];
} = {
  routeLine: "행정관 잔디광장 앞 ↔ 서울대입구역",
  sections: [
    {
      title: "학기·계절학기 중",
      rows: [
        { slot: "07:00 ~ 08:00", headway: "15분 간격" },
        {
          slot: "08:00 ~ 11:00",
          headway: "3~5분 간격 (계절학기 4~6분)",
        },
        { slot: "11:00 ~ 15:00", headway: "10분 간격" },
        {
          slot: "15:00 ~ 19:00",
          headway: "3~5분 간격 (계절학기 4~6분)",
        },
      ],
    },
    {
      title: "방학 중",
      rows: [
        { slot: "08:00 ~ 11:00", headway: "5~8분 간격" },
        { slot: "11:00 ~ 15:00", headway: "10분 간격" },
        { slot: "15:00 ~ 19:00", headway: "5~8분 간격" },
      ],
    },
  ],
};

const SHUTTLE_TIMETABLE_DAEHAK_DONG: {
  routeLine: string;
  sections: ShuttleTimetableSection[];
} = {
  routeLine:
    "행정관 잔디광장 앞 ↔ 대학동 (서울정보학교 인근 세븐일레븐 앞)",
  sections: [
    {
      title: "학기·계절학기 중",
      rows: [
        { slot: "07:00 ~ 08:00", headway: "15분 간격" },
        { slot: "08:00 ~ 11:00", headway: "6분 간격" },
        { slot: "11:00 ~ 19:00", headway: "10분 간격" },
      ],
    },
    {
      title: "방학 중",
      rows: [{ slot: "08:00 ~ 09:00", headway: "10~12분 간격" }],
    },
  ],
};

function ShuttleTimetableCard({
  routeLine,
  sections,
}: {
  routeLine: string;
  sections: ShuttleTimetableSection[];
}) {
  return (
    <div className="rounded-3xl border border-purple-200/90 bg-white p-5 shadow-sm">
      <h4 className="mb-2 text-xs font-bold tracking-wide text-purple-800">
        운행 구간
      </h4>
      <p className="mb-5 rounded-2xl bg-purple-50 px-3.5 py-3 text-sm font-semibold leading-relaxed text-gray-900">
        {routeLine}
      </p>
      <h4 className="mb-3 text-xs font-bold tracking-wide text-purple-800">
        배차 간격
      </h4>
      <div className="space-y-4">
        {sections.map((sec) => (
          <div key={sec.title}>
            <div
              className="mb-2 text-xs text-purple-900"
              style={{ fontWeight: 700 }}
            >
              {sec.title}
            </div>
            <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-gray-50/90">
              {sec.rows.map((row) => (
                <li
                  key={`${sec.title}-${row.slot}`}
                  className="flex flex-col gap-1 px-3.5 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                >
                  <span
                    className="shrink-0 text-sm tabular-nums text-gray-900"
                    style={{ fontWeight: 700 }}
                  >
                    {row.slot}
                  </span>
                  <span className="text-sm leading-snug text-gray-600">
                    {row.headway}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function RouteComparison({
  from,
  to,
  onTaxiParty,
  onBack,
  initialTransportTab,
  shuttleOverride,
}: RouteComparisonProps) {
  const [activeTab, setActiveTab] = useState<TransportType>(
    initialTransportTab ?? "bus"
  );

  const currentHour = new Date().getHours();
  const isPeakTime = currentHour >= 17 && currentHour < 18;
  const isLateNight = currentHour >= 3 && currentHour < 5;

  const normalizedTo = to.replace(/\s+/g, "");
  const isSeoulNatlUnivStation =
    normalizedTo.includes("서울대입구역") || to.includes("서울대입구역");
  const isNakseongdaeStation =
    normalizedTo.includes("낙성대역") || to.includes("낙성대역");
  const isDaehakDong =
    normalizedTo.includes("대학동") || to.includes("대학동");

  const shuttleUnavailable = isLateNight && !shuttleOverride;
  const shuttleWait = shuttleOverride
    ? shuttleOverride.waitTime
    : shuttleUnavailable
      ? 999
      : 8;
  const shuttleTravel = shuttleOverride
    ? shuttleOverride.travelTime
    : 10;
  const shuttleTotal = shuttleOverride
    ? shuttleOverride.waitTime + shuttleOverride.travelTime
    : shuttleUnavailable
      ? 999
      : 18;

  const routes: Record<TransportType, RouteInfo> = {
    bus: isSeoulNatlUnivStation
      ? {
          waitTime: 6,
          travelTime: 12,
          totalTime: 18,
          congestion: "medium",
          interval: 9,
          stopName: "관악사삼거리",
          busNumber: "5513",
        }
      : isNakseongdaeStation
        ? {
            waitTime: 5,
            travelTime: 12,
            totalTime: 17,
            congestion: "medium",
            interval: 8,
            stopName: "관악사삼거리",
            busNumber: "관악02-1",
          }
        : {
            waitTime: 3,
            travelTime: 12,
            totalTime: 15,
            congestion: "medium",
            interval: 8,
            stopName: "행정관 앞",
          },
    shuttle: {
      waitTime: shuttleWait,
      travelTime: shuttleTravel,
      totalTime: shuttleTotal,
      congestion: shuttleOverride ? "medium" : "high",
    },
    taxi: isSeoulNatlUnivStation
      ? {
          waitTime: 2,
          travelTime: 11,
          totalTime: 13,
          cost: 8500,
        }
      : {
          waitTime: 2,
          travelTime: 8,
          totalTime: 10,
          cost: 8500,
        },
  };

  const fastestRoute = Object.entries(routes).reduce((min, [key, value]) =>
    value.totalTime < min.totalTime ? { type: key as TransportType, ...value } : min
  , { type: "taxi" as TransportType, ...routes.taxi });

  const getCongestionColor = (level?: string) => {
    switch (level) {
      case "low":
        return "bg-green-100 text-green-700";
      case "medium":
        return "bg-yellow-100 text-yellow-700";
      case "high":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getCongestionText = (level?: string) => {
    switch (level) {
      case "low":
        return "여유";
      case "medium":
        return "보통";
      case "high":
        return "혼잡";
      default:
        return "정보 없음";
    }
  };

  const congestionData = [
    { time: "14:00", level: 30 },
    { time: "15:00", level: 45 },
    { time: "16:00", level: 60 },
    { time: "17:00", level: 90 },
    { time: "18:00", level: 75 },
    { time: "19:00", level: 50 },
    { time: "20:00", level: 35 },
  ];

  return (
    <div className="h-full bg-white flex flex-col">
      <div className="px-6 pt-16 pb-4 border-b border-gray-100">
        <button
          onClick={onBack}
          className="mb-4 -ml-2 w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        <div className="mb-4">
          <h1 className="text-2xl mb-2" style={{ fontWeight: 700 }}>경로 비교</h1>
          <p className="text-gray-500">
            {from} → {to}
          </p>
        </div>

        {isPeakTime && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-2xl p-4 flex items-center gap-3"
          >
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
              <AlertTriangle size={20} className="text-orange-600" />
            </div>
            <div>
              <p className="text-sm mb-0.5" style={{ fontWeight: 700, color: '#c2410c' }}>
                퇴근 시간대 혼잡
              </p>
              <p className="text-xs text-orange-700">
                평소보다 대기 시간이 길 수 있습니다
              </p>
            </div>
          </motion.div>
        )}
      </div>

      <div className="px-6 pb-4 border-b border-gray-100">
        <div className="flex gap-2 bg-gray-100 rounded-2xl p-1">
          {(Object.entries(routes) as [TransportType, RouteInfo][]).map(([type, info]) => {
            const isFastest = fastestRoute.type === type;
            const isUnavailable = info.totalTime === 999;

            return (
              <motion.button
                key={type}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveTab(type)}
                className={`relative flex-1 rounded-xl py-3 px-4 transition-all ${
                  activeTab === type
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600"
                }`}
              >
                {isFastest && !isUnavailable && activeTab !== type && (
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-[#3182F6] rounded-full" />
                )}
                <div className="flex flex-col items-center gap-1">
                  {type === "bus" && <Bus size={22} />}
                  {type === "shuttle" && <BusFront size={22} />}
                  {type === "taxi" && <Car size={22} />}
                  <span className="text-xs mt-1" style={{ fontWeight: 600 }}>
                    {type === "bus" && "버스"}
                    {type === "shuttle" && "셔틀"}
                    {type === "taxi" && "택시"}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          {activeTab === "bus" && (
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-6 border border-blue-100">
                <div className="flex items-center justify-between mb-6 gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <h3 className="text-lg" style={{ fontWeight: 700 }}>
                      버스 정보
                    </h3>
                    {routes.bus.busNumber && (
                      <span
                        className="shrink-0 rounded-lg bg-white/80 px-2.5 py-1 text-sm text-[#1e40af] ring-1 ring-blue-200/80"
                        style={{ fontWeight: 800 }}
                      >
                        {routes.bus.busNumber}
                      </span>
                    )}
                  </div>
                  <span className={`shrink-0 px-4 py-2 rounded-full text-sm ${getCongestionColor(routes.bus.congestion)}`} style={{ fontWeight: 700 }}>
                    {getCongestionText(routes.bus.congestion)}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-5">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-2">
                      <Clock size={22} className="text-[#3182F6]" />
                    </div>
                    <div className="text-xs text-gray-600 mb-1">대기 시간</div>
                    <div className="text-xl" style={{ fontWeight: 800 }}>{routes.bus.waitTime}분</div>
                  </div>

                  <div className="text-center">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-2">
                      <Bus size={22} className="text-[#3182F6]" />
                    </div>
                    <div className="text-xs text-gray-600 mb-1">소요 시간</div>
                    <div className="text-xl" style={{ fontWeight: 800 }}>{routes.bus.travelTime}분</div>
                  </div>

                  <div className="text-center">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-2">
                      <Zap size={22} className="text-[#3182F6]" />
                    </div>
                    <div className="text-xs text-gray-600 mb-1">배차 간격</div>
                    <div className="text-xl" style={{ fontWeight: 800 }}>{routes.bus.interval}분</div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-4">
                  <div className="text-sm text-gray-500 mb-1">정류장</div>
                  <div style={{ fontWeight: 700 }}>{routes.bus.stopName}</div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-gray-100">
                <h4 className="mb-5 text-base" style={{ fontWeight: 700 }}>시간대별 혼잡도</h4>
                <div className="space-y-3">
                  {congestionData.map((data, index) => (
                    <motion.div
                      key={data.time}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + index * 0.05 }}
                      className="flex items-center gap-4"
                    >
                      <div className="text-sm w-14" style={{ fontWeight: 600 }}>{data.time}</div>
                      <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden shadow-inner">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${data.level}%` }}
                          transition={{ delay: 0.3 + index * 0.05, duration: 0.6, type: "spring" }}
                          className={`h-full rounded-full ${
                            data.level < 40
                              ? "bg-gradient-to-r from-green-400 to-green-500"
                              : data.level < 70
                              ? "bg-gradient-to-r from-yellow-400 to-orange-500"
                              : "bg-gradient-to-r from-red-400 to-red-600"
                          }`}
                        />
                      </div>
                      <div className={`text-sm w-10 text-right ${
                        data.level < 40 ? "text-green-600" : data.level < 70 ? "text-orange-600" : "text-red-600"
                      }`} style={{ fontWeight: 700 }}>
                        {data.level}%
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "shuttle" && (
            <div className="space-y-4">
              {shuttleUnavailable ? (
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl p-10 border border-gray-200 text-center">
                  <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-5">
                    <BusFront size={40} className="text-gray-400" />
                  </div>
                  <h3 className="text-lg mb-3" style={{ fontWeight: 700 }}>현재 운행하는 셔틀이 없습니다</h3>
                  <p className="text-gray-600 mb-6">택시를 이용하시는 것을 추천합니다</p>
                  <button
                    onClick={() => setActiveTab("taxi")}
                    className="px-8 py-3 bg-[#3182F6] text-white rounded-2xl shadow-md hover:shadow-lg transition-all active:scale-95"
                    style={{ fontWeight: 700 }}
                  >
                    택시 보기
                  </button>
                </div>
              ) : (
                <>
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-6 border border-purple-100">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg" style={{ fontWeight: 700 }}>셔틀 정보</h3>
                      <span className={`px-4 py-2 rounded-full text-sm ${getCongestionColor(routes.shuttle.congestion)}`} style={{ fontWeight: 700 }}>
                        {getCongestionText(routes.shuttle.congestion)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center bg-white rounded-2xl p-4">
                        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                          <Clock size={22} className={routes.shuttle.waitTime > 15 ? "text-red-500" : "text-purple-600"} />
                        </div>
                        <div className="text-xs text-gray-600 mb-1">대기 시간</div>
                        <div className="text-xl mb-1" style={{ fontWeight: 800 }}>{routes.shuttle.waitTime}분</div>
                        {routes.shuttle.waitTime > 15 && (
                          <div className="text-xs text-red-500 flex items-center justify-center gap-1" style={{ fontWeight: 600 }}>
                            <AlertTriangle size={12} />
                            주의
                          </div>
                        )}
                      </div>

                      <div className="text-center bg-white rounded-2xl p-4">
                        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                          <BusFront size={22} className="text-purple-600" />
                        </div>
                        <div className="text-xs text-gray-600 mb-1">소요 시간</div>
                        <div className="text-xl" style={{ fontWeight: 800 }}>{routes.shuttle.travelTime}분</div>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl p-4 mt-4">
                      <div className="flex items-center gap-2">
                        <Users size={18} className="text-purple-600" />
                        <div className="text-sm text-gray-500">차량 크기</div>
                      </div>
                      <div className="mt-1" style={{ fontWeight: 700 }}>45인승 대형 셔틀</div>
                    </div>
                  </div>

                  {isSeoulNatlUnivStation && (
                    <ShuttleTimetableCard
                      routeLine={SHUTTLE_TIMETABLE_SNU_STATION.routeLine}
                      sections={SHUTTLE_TIMETABLE_SNU_STATION.sections}
                    />
                  )}
                  {isDaehakDong && (
                    <ShuttleTimetableCard
                      routeLine={SHUTTLE_TIMETABLE_DAEHAK_DONG.routeLine}
                      sections={SHUTTLE_TIMETABLE_DAEHAK_DONG.sections}
                    />
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === "taxi" && (
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-6 border border-amber-100">
                <h3 className="mb-6 text-lg" style={{ fontWeight: 700 }}>택시 정보</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center bg-white rounded-2xl p-5">
                    <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Clock size={22} className="text-amber-600" />
                    </div>
                    <div className="text-xs text-gray-600 mb-1">소요 시간</div>
                    <div className="text-2xl" style={{ fontWeight: 800 }}>{routes.taxi.travelTime}분</div>
                  </div>

                  <div className="text-center bg-white rounded-2xl p-5">
                    <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Car size={22} className="text-amber-600" />
                    </div>
                    <div className="text-xs text-gray-600 mb-1">예상 비용</div>
                    <div className="text-2xl" style={{ fontWeight: 800 }}>{routes.taxi.cost?.toLocaleString()}원</div>
                  </div>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onTaxiParty}
                className="w-full bg-gradient-to-r from-[#3182F6] to-[#1e5fcc] text-white rounded-3xl p-7 shadow-lg flex items-center justify-between"
              >
                <div className="text-left">
                  <div className="text-xl mb-1" style={{ fontWeight: 800 }}>택시 팟 구하기!</div>
                  <div className="text-base opacity-90">같이 타고 비용 절약하세요</div>
                </div>
                <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                  <Users size={28} />
                </div>
              </motion.button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
