import { motion } from "motion/react";
import { MapPin, Navigation, ChevronLeft, Plus } from "lucide-react";
import { USER_FIXED_LOCATION_LABEL } from "../constants/userLocation";

interface LocationSelectionProps {
  destination: string;
  onSelectOrigin: (origin: string) => void;
  onBack: () => void;
}

export default function LocationSelection({
  destination,
  onSelectOrigin,
  onBack,
}: LocationSelectionProps) {
  const locations = [
    { id: "current", name: USER_FIXED_LOCATION_LABEL, icon: Navigation, highlight: true },
    { id: "snu-station", name: "서울대입구역", icon: MapPin },
    { id: "nakseongdae", name: "낙성대역", icon: MapPin },
    { id: "daehak-dong", name: "대학동", icon: MapPin },
    { id: "admin", name: "행정관", icon: MapPin },
    { id: "dorm-43", name: "43동", icon: MapPin },
  ];

  const handleLocationSelect = (id: string, name: string) => {
    if (id === "current") {
      onSelectOrigin(USER_FIXED_LOCATION_LABEL);
    } else {
      onSelectOrigin(name);
    }
  };

  return (
    <div className="h-full bg-white flex flex-col">
      <div className="px-6 pt-16 pb-6 border-b border-gray-100">
        <button
          onClick={onBack}
          className="mb-4 -ml-2 w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        <div>
          <h1 className="text-2xl mb-2" style={{ fontWeight: 700 }}>어디에서 출발할까요?</h1>
          <p className="text-gray-500">목적지: {destination}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="space-y-3">
          {locations.map((location, index) => {
            const Icon = location.icon;
            return (
              <motion.button
                key={location.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleLocationSelect(location.id, location.name)}
                className={`w-full rounded-2xl p-5 transition-all active:scale-98 flex items-center gap-4 ${
                  location.highlight
                    ? "bg-gradient-to-r from-[#3182F6] to-[#1e5fcc] text-white shadow-md hover:shadow-lg"
                    : "bg-gray-50 hover:bg-gray-100"
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    location.highlight ? "bg-white/20" : "bg-gray-50"
                  }`}
                >
                  <Icon
                    size={24}
                    className={location.highlight ? "text-white" : "text-[#3182F6]"}
                  />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  {location.highlight ? (
                    <>
                      <div className="text-base leading-snug" style={{ fontWeight: 600 }}>
                        현재 위치
                      </div>
                      <div className="mt-1 text-xs opacity-90 leading-snug break-keep">
                        {USER_FIXED_LOCATION_LABEL}
                      </div>
                    </>
                  ) : (
                    <div className="text-sm leading-snug break-keep" style={{ fontWeight: 600 }}>
                      {location.name}
                    </div>
                  )}
                </div>
              </motion.button>
            );
          })}

          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: locations.length * 0.05 }}
            onClick={() => onSelectOrigin("직접 설정")}
            className="w-full bg-gray-50 hover:bg-gray-100 rounded-2xl p-5 transition-all active:scale-98 flex items-center justify-center gap-2"
          >
            <Plus size={20} className="text-[#3182F6]" />
            <span style={{ fontWeight: 600 }}>직접 설정</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
