import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, Search, MapPin, X } from "lucide-react";

interface DestinationSearchProps {
  onBack: () => void;
  onSelectDestination: (destination: string) => void;
}

export default function DestinationSearch({
  onBack,
  onSelectDestination,
}: DestinationSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const allDestinations = [
    { name: "서울대입구역", category: "지하철", icon: "🚇" },
    { name: "낙성대역", category: "지하철", icon: "🚇" },
    { name: "봉천역", category: "지하철", icon: "🚇" },
    { name: "신림역", category: "지하철", icon: "🚇" },
    { name: "대학동", category: "상권", icon: "🏘️" },
    { name: "신림동", category: "상권", icon: "🏘️" },
    { name: "봉천동", category: "상권", icon: "🏘️" },
    { name: "서울대", category: "캠퍼스", icon: "🎓" },
    { name: "행정관", category: "캠퍼스", icon: "🏛️" },
    { name: "중앙도서관", category: "캠퍼스", icon: "📚" },
    { name: "학생회관", category: "캠퍼스", icon: "🏢" },
    { name: "기숙사", category: "캠퍼스", icon: "🏠" },
    { name: "301동", category: "캠퍼스", icon: "🏫" },
    { name: "43동", category: "캠퍼스", icon: "🏫" },
    { name: "220동", category: "캠퍼스", icon: "🏫" },
    { name: "공대 간이 식당", category: "캠퍼스", icon: "🍽️" },
    { name: "학생 식당", category: "캠퍼스", icon: "🍽️" },
  ];

  const filteredDestinations = searchQuery
    ? allDestinations.filter((dest) =>
        dest.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allDestinations;

  const groupedDestinations = filteredDestinations.reduce((acc, dest) => {
    if (!acc[dest.category]) {
      acc[dest.category] = [];
    }
    acc[dest.category].push(dest);
    return acc;
  }, {} as Record<string, typeof allDestinations>);

  return (
    <div className="h-full bg-white flex flex-col">
      <div className="px-6 pt-16 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={onBack}
            className="-ml-2 w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="text-2xl" style={{ fontWeight: 700 }}>
            목적지 검색
          </h1>
        </div>

        <div className="relative">
          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="목적지를 검색하세요"
            className="w-full pl-12 pr-12 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-[#3182F6] focus:outline-none transition-all text-base"
            autoFocus
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        <AnimatePresence mode="wait">
          {filteredDestinations.length > 0 ? (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {Object.entries(groupedDestinations).map(([category, destinations]) => (
                <div key={category}>
                  <h3 className="text-sm mb-3 text-gray-500" style={{ fontWeight: 600 }}>
                    {category}
                  </h3>
                  <div className="space-y-2">
                    {destinations.map((dest, index) => (
                      <motion.button
                        key={dest.name}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.03, duration: 0.3 }}
                        onClick={() => onSelectDestination(dest.name)}
                        className="w-full bg-gray-50 hover:bg-gray-100 rounded-xl p-4 transition-all active:scale-98 flex items-center gap-4"
                      >
                        <div className="text-2xl">{dest.icon}</div>
                        <div className="text-left flex-1">
                          <div className="text-base" style={{ fontWeight: 600 }}>
                            {dest.name}
                          </div>
                        </div>
                        <MapPin size={18} className="text-gray-400" />
                      </motion.button>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full text-center py-20"
            >
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Search size={40} className="text-gray-400" />
              </div>
              <h3 className="text-lg mb-2" style={{ fontWeight: 700 }}>
                검색 결과가 없습니다
              </h3>
              <p className="text-gray-500">다른 키워드로 검색해보세요</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
