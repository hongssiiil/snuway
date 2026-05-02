import { useEffect, useRef, useState } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import { USER_FIXED_LOCATION_LABEL } from "../constants/userLocation";

const MAP_IMAGE_SRC = "/snu-my-location-map.png";
const MAP_IMAGE_ALT = `${USER_FIXED_LOCATION_LABEL} 주변 지도`;

const MIN_SCALE = 1;
const MAX_SCALE = 2.75;
const ZOOM_STEP = 0.2;
const WHEEL_ZOOM_SENS = 0.002;

const DEFAULT_VIEWPORT_H = 224;
const MIN_VIEWPORT_H = 120;
const MAX_VIEWPORT_H = 520;

const TOUCH_CHROME_MS = 4500;

function clampPan(
  tx: number,
  ty: number,
  scale: number,
  width: number,
  height: number
): { x: number; y: number } {
  if (scale <= 1 || width <= 0 || height <= 0) {
    return { x: 0, y: 0 };
  }
  const maxX = (width * (scale - 1)) / 2;
  const maxY = (height * (scale - 1)) / 2;
  return {
    x: Math.max(-maxX, Math.min(maxX, tx)),
    y: Math.max(-maxY, Math.min(maxY, ty)),
  };
}

export default function HomeMapSection() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const panRef = useRef({ tx: 0, ty: 0 });
  const touchChromeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [viewportH, setViewportH] = useState(DEFAULT_VIEWPORT_H);
  const [scale, setScale] = useState(1);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);

  const [mapHover, setMapHover] = useState(false);
  const [touchChrome, setTouchChrome] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

  panRef.current = { tx, ty };

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origTx: number;
    origTy: number;
  } | null>(null);

  const resizeDragRef = useRef<{
    pointerId: number;
    startY: number;
    startH: number;
  } | null>(null);

  const pinchRef = useRef<{
    dist: number;
    scale0: number;
  } | null>(null);

  const showResizeBar = mapHover || touchChrome || isResizing;

  const scheduleTouchChromeHide = () => {
    if (touchChromeTimerRef.current) clearTimeout(touchChromeTimerRef.current);
    touchChromeTimerRef.current = setTimeout(() => {
      setTouchChrome(false);
      touchChromeTimerRef.current = null;
    }, TOUCH_CHROME_MS);
  };

  useEffect(() => {
    return () => {
      if (touchChromeTimerRef.current) clearTimeout(touchChromeTimerRef.current);
    };
  }, []);

  const clampWithViewport = (nx: number, ny: number, s: number) => {
    const el = viewportRef.current;
    if (!el) return { x: nx, y: ny };
    return clampPan(nx, ny, s, el.clientWidth, el.clientHeight);
  };

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const { tx: x, ty: y } = panRef.current;
    const c = clampPan(x, y, scale, el.clientWidth, el.clientHeight);
    if (c.x !== x) setTx(c.x);
    if (c.y !== y) setTy(c.y);
  }, [scale, viewportH]);

  const setScaleClamped = (updater: number | ((s: number) => number)) => {
    setScale((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      return Math.min(MAX_SCALE, Math.max(MIN_SCALE, next));
    });
  };

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest("[data-map-ui]")) return;
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        const delta = -e.deltaY * WHEEL_ZOOM_SENS;
        setScale((prev) => {
          const s = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev + delta));
          return s;
        });
        return;
      }
      const { tx: px, ty: py } = panRef.current;
      const nx = px - e.deltaX;
      const ny = py - e.deltaY;
      const s = scale;
      const c = clampPan(nx, ny, s, el.clientWidth, el.clientHeight);
      setTx(c.x);
      setTy(c.y);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [scale]);

  const onMapPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest("[data-map-ui]")) return;

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origTx: tx,
      origTy: ty,
    };
  };

  const onMapPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const nx = d.origTx + (e.clientX - d.startX);
    const ny = d.origTy + (e.clientY - d.startY);
    const c = clampWithViewport(nx, ny, scale);
    setTx(c.x);
    setTy(c.y);
  };

  const onMapPointerUp = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (d && d.pointerId === e.pointerId) {
      dragRef.current = null;
    }
  };

  const onResizePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    resizeDragRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      startH: viewportH,
    };
  };

  const onResizePointerMove = (e: React.PointerEvent) => {
    const r = resizeDragRef.current;
    if (!r || r.pointerId !== e.pointerId) return;
    const next = Math.min(
      MAX_VIEWPORT_H,
      Math.max(MIN_VIEWPORT_H, r.startH - (e.clientY - r.startY))
    );
    setViewportH(next);
  };

  const onResizePointerUp = (e: React.PointerEvent) => {
    const r = resizeDragRef.current;
    if (r && r.pointerId === e.pointerId) {
      resizeDragRef.current = null;
      setIsResizing(false);
    }
  };

  const onViewportTouchStart = () => {
    setTouchChrome(true);
    scheduleTouchChromeHide();
  };

  const touchDistance = (a: React.Touch, b: React.Touch) => {
    const dx = a.clientX - b.clientX;
    const dy = a.clientY - b.clientY;
    return Math.hypot(dx, dy);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    onViewportTouchStart();
    if (e.touches.length === 2) {
      const d = touchDistance(e.touches[0], e.touches[1]);
      pinchRef.current = { dist: d, scale0: scale };
    }
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchRef.current) {
      e.preventDefault();
      const d = touchDistance(e.touches[0], e.touches[1]);
      const ratio = d / pinchRef.current.dist;
      const nextScale = Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, pinchRef.current.scale0 * ratio)
      );
      setScale(nextScale);
    }
  };

  const onTouchEnd = () => {
    pinchRef.current = null;
  };

  return (
    <div className="shrink-0 border-t border-gray-100 bg-gray-100">
      <div
        ref={viewportRef}
        className="group relative w-full cursor-grab overflow-hidden active:cursor-grabbing select-none"
        style={{ height: viewportH, touchAction: "none" }}
        onMouseEnter={() => setMapHover(true)}
        onMouseLeave={() => setMapHover(false)}
        onPointerDown={onMapPointerDown}
        onPointerMove={onMapPointerMove}
        onPointerUp={onMapPointerUp}
        onPointerCancel={onMapPointerUp}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        role="application"
        aria-label="지도: 드래그로 이동, Ctrl+휠 또는 핀치로 확대·축소"
      >
        {/* 높이 조절 바 — 지도 상단, 호버·터치·드래그 중에만 표시 */}
        <div
          data-map-ui
          role="slider"
          tabIndex={0}
          aria-valuenow={viewportH}
          aria-valuemin={MIN_VIEWPORT_H}
          aria-valuemax={MAX_VIEWPORT_H}
          aria-label="지도 영역 높이 조절"
          className={`absolute left-0 right-0 top-0 z-20 flex h-5 cursor-ns-resize items-center justify-center border-b border-gray-300/40 bg-gray-900/25 transition-opacity duration-200 backdrop-blur-[2px] ${
            showResizeBar
              ? "pointer-events-auto opacity-100"
              : "pointer-events-none opacity-0"
          }`}
          onPointerDown={onResizePointerDown}
          onPointerMove={onResizePointerMove}
          onPointerUp={onResizePointerUp}
          onPointerCancel={onResizePointerUp}
          onMouseEnter={() => setMapHover(true)}
          onKeyDown={(e) => {
            const step = 16;
            if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
              e.preventDefault();
              setViewportH((h) => Math.min(MAX_VIEWPORT_H, h + step));
            } else if (e.key === "ArrowDown" || e.key === "ArrowRight") {
              e.preventDefault();
              setViewportH((h) => Math.max(MIN_VIEWPORT_H, h - step));
            }
          }}
        >
          <div className="h-1 w-12 rounded-full bg-white/90 shadow-sm" aria-hidden />
        </div>

        <div
          className="absolute left-1/2 top-1/2 h-full w-full will-change-transform"
          style={{
            transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(${scale})`,
          }}
        >
          <img
            src={MAP_IMAGE_SRC}
            alt={MAP_IMAGE_ALT}
            draggable={false}
            className="pointer-events-none h-full w-full object-cover object-center"
            loading="lazy"
            decoding="async"
          />
        </div>

        <div
          data-map-ui
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-end justify-end p-2"
        >
          <div className="pointer-events-auto flex flex-col gap-1 rounded-lg bg-white/95 p-1 shadow-md ring-1 ring-black/10">
            <button
              type="button"
              data-map-ui
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setScaleClamped((s) => Math.min(MAX_SCALE, s + ZOOM_STEP))}
              className="flex h-8 w-8 items-center justify-center rounded-md text-gray-800 transition-colors hover:bg-gray-100 active:bg-gray-200"
              aria-label="확대"
            >
              <ZoomIn size={16} strokeWidth={2.5} />
            </button>
            <button
              type="button"
              data-map-ui
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setScaleClamped((s) => Math.max(MIN_SCALE, s - ZOOM_STEP))}
              className="flex h-8 w-8 items-center justify-center rounded-md text-gray-800 transition-colors hover:bg-gray-100 active:bg-gray-200"
              aria-label="축소"
            >
              <ZoomOut size={16} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
