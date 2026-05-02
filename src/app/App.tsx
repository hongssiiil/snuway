import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Home } from "lucide-react";
import SplashScreen from "./components/SplashScreen";
import HomeScreen from "./components/HomeScreen";
import LocationSelection from "./components/LocationSelection";
import RouteComparison from "./components/RouteComparison";
import TaxiParty from "./components/TaxiParty";
import DestinationSearch from "./components/DestinationSearch";

export type Screen = "splash" | "home" | "destination-search" | "location" | "routes" | "taxi-party";

const SCREEN_ORDER: Screen[] = [
  "splash",
  "home",
  "destination-search",
  "location",
  "routes",
  "taxi-party",
];

export type TransportTab = "bus" | "shuttle" | "taxi";

export interface RouteParams {
  from?: string;
  to?: string;
  /** 경로 비교 화면에서 처음 열 탭 (즐겨찾기 단축) */
  initialTransportTab?: TransportTab;
  /** 셔틀 대기·이동 시간 덮어쓰기 (분) */
  shuttleOverride?: { waitTime: number; travelTime: number };
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("splash");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [routeParams, setRouteParams] = useState<RouteParams>({});
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    if (isLoggedIn && currentScreen === "splash") {
      setCurrentScreen("home");
    }
  }, [isLoggedIn, currentScreen]);

  const navigateTo = (screen: Screen, params?: RouteParams) => {
    const currentIndex = SCREEN_ORDER.indexOf(currentScreen);
    const nextIndex = SCREEN_ORDER.indexOf(screen);

    setDirection(nextIndex > currentIndex ? 1 : -1);

    if (params) {
      setRouteParams(params);
    }
    setCurrentScreen(screen);
  };

  const goHome = () => {
    const currentIndex = SCREEN_ORDER.indexOf(currentScreen);
    const nextIndex = SCREEN_ORDER.indexOf("home");
    setDirection(nextIndex > currentIndex ? 1 : -1);
    setRouteParams({});
    setCurrentScreen("home");
  };

  const showGlobalHomeButton =
    isLoggedIn && currentScreen !== "splash" && currentScreen !== "home";

  const pageVariants = {
    initial: (direction: number) => ({
      x: direction > 0 ? "100%" : "-100%",
      opacity: 0,
    }),
    animate: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction > 0 ? "-100%" : "100%",
      opacity: 0,
    }),
  };

  const pageTransition = {
    type: "spring",
    stiffness: 300,
    damping: 30,
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="w-full max-w-[480px] h-screen bg-white relative overflow-hidden" style={{ boxShadow: '0 0 60px rgba(0,0,0,0.3)' }}>
        <AnimatePresence mode="wait" custom={direction}>
          {currentScreen === "splash" && (
            <motion.div
              key="splash"
              custom={direction}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={pageTransition}
              className="absolute inset-0"
            >
              <SplashScreen
                onLogin={(name) => {
                  setUsername(name);
                  setIsLoggedIn(true);
                }}
              />
            </motion.div>
          )}

          {currentScreen === "home" && (
            <motion.div
              key="home"
              custom={direction}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={pageTransition}
              className="absolute inset-0"
            >
              <HomeScreen
                username={username}
                onSelectDestination={(destination) => {
                  if (destination === "직접 설정") {
                    navigateTo("destination-search");
                  } else {
                    navigateTo("location", { to: destination });
                  }
                }}
                onFavoriteShuttleAdmin={() =>
                  navigateTo("routes", {
                    from: "행정관",
                    to: "서울대입구역",
                    initialTransportTab: "shuttle",
                    shuttleOverride: { waitTime: 6, travelTime: 11 },
                  })
                }
                onFavoriteTaxiDorm43={() =>
                  navigateTo("taxi-party", {
                    from: "43동",
                    to: "서울대입구역",
                  })
                }
                onLogout={() => {
                  setIsLoggedIn(false);
                  setUsername("");
                  setCurrentScreen("splash");
                }}
              />
            </motion.div>
          )}

          {currentScreen === "destination-search" && (
            <motion.div
              key="destination-search"
              custom={direction}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={pageTransition}
              className="absolute inset-0"
            >
              <DestinationSearch
                onBack={() => navigateTo("home")}
                onSelectDestination={(destination) => {
                  navigateTo("location", { to: destination });
                }}
              />
            </motion.div>
          )}

          {currentScreen === "location" && (
            <motion.div
              key="location"
              custom={direction}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={pageTransition}
              className="absolute inset-0"
            >
              <LocationSelection
                destination={routeParams.to || ""}
                onSelectOrigin={(origin) => {
                  navigateTo("routes", {
                    to: routeParams.to || "",
                    from: origin,
                  });
                }}
                onBack={() => navigateTo("home")}
              />
            </motion.div>
          )}

          {currentScreen === "routes" && (
            <motion.div
              key="routes"
              custom={direction}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={pageTransition}
              className="absolute inset-0"
            >
              <RouteComparison
                key={`${routeParams.from}-${routeParams.to}-${routeParams.initialTransportTab ?? "bus"}`}
                from={routeParams.from || ""}
                to={routeParams.to || ""}
                initialTransportTab={routeParams.initialTransportTab}
                shuttleOverride={routeParams.shuttleOverride}
                onTaxiParty={() => navigateTo("taxi-party", routeParams)}
                onBack={() =>
                  navigateTo("location", { to: routeParams.to || "" })
                }
              />
            </motion.div>
          )}

          {currentScreen === "taxi-party" && (
            <motion.div
              key="taxi-party"
              custom={direction}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={pageTransition}
              className="absolute inset-0"
            >
              <TaxiParty
                from={routeParams.from || ""}
                to={routeParams.to || ""}
                onBack={() => navigateTo("routes", routeParams)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {showGlobalHomeButton && (
          <button
            type="button"
            onClick={goHome}
            className="absolute right-3 top-3 z-[100] flex h-11 w-11 items-center justify-center rounded-full bg-white text-gray-800 shadow-md ring-1 ring-black/10 transition-colors hover:bg-gray-50 active:scale-95"
            aria-label="홈으로 이동"
            title="홈"
          >
            <Home size={22} strokeWidth={2.25} />
          </button>
        )}
      </div>
    </div>
  );
}
