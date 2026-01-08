import React, { useMemo, useCallback, useState } from "react";
import { CalendarDays } from "lucide-react";
import type { Platform, CalendarData } from "../types/types";

/* ================= CONSTANTS ================= */

const PLATFORMS: Platform[] = ["instagram", "linkedin", "facebook"];

/* ================= MOCK DATA ================= */

const generateMockData = (): CalendarData => {
  const data: CalendarData = {};

  for (let year = 2025; year <= 2027; year++) {
    for (let month = 1; month <= 12; month++) {
      const daysInMonth = new Date(year, month, 0).getDate();

      for (let day = 1; day <= daysInMonth; day++) {
        const d = String(day).padStart(2, "0");
        const m = String(month).padStart(2, "0");
        const key = `${d}-${m}-${year}`;

        data[key] = [
          {
            campaign_id: `camp-${key}`,
            post_id: `post-${key}`,
            scheduled_date: `${year}-${m}-${d}T12:00:00Z`,
            caption:
              "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
            image_url: `https://picsum.photos/seed/${key}/400/250`,
            status: "scheduled",
            platform: PLATFORMS[(day + month) % 3],
          },
        ];
      }
    }
  }

  return data;
};

const MOCK_DB = generateMockData();

/* ================= COMPONENT ================= */

const Calendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date(2025, 9, 1));

  // 🔹 UI-only toggle state (NO FUNCTIONALITY)
  const [toggleState, setToggleState] = useState<Record<Platform, boolean>>({
    instagram: true,
    linkedin: true,
    facebook: true,
  });

  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();

  /* ================= HANDLERS ================= */

  const handlePrevMonth = useCallback(() => {
    setCurrentDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  }, []);

  const handleNextMonth = useCallback(() => {
    setCurrentDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  }, []);

  // 🔹 Toggle only changes UI state
  const togglePlatform = useCallback((platform: Platform) => {
    setToggleState((prev) => ({
      ...prev,
      [platform]: !prev[platform],
    }));
  }, []);

  /* ================= MEMOIZED VALUES ================= */

  const formattedMonth = useMemo(() => {
    return new Intl.DateTimeFormat("en-US", {
      month: "long",
      year: "numeric",
    }).format(currentDate);
  }, [currentDate]);

  // 🔹 NO FILTERING — toggle has no effect
  const visiblePosts = useMemo<CalendarData>(() => {
    const data: CalendarData = {};

    Object.entries(MOCK_DB).forEach(([key, posts]) => {
      const [, m, y] = key.split("-").map(Number);
      if (m === month + 1 && y === year) {
        data[key] = posts;
      }
    });

    return data;
  }, [month, year]);

  const daysInMonth = useMemo(
    () => new Date(year, month + 1, 0).getDate(),
    [month, year]
  );

  const firstDayOffset = useMemo(
    () => (new Date(year, month, 1).getDay() + 6) % 7,
    [month, year]
  );

  /* ================= UI ================= */

  return (
    <div className="hidden md:block min-h-screen bg-neutral-900 text-white">
      <div className="mx-auto max-w-[1400px] px-4 lg:px-8 py-6">
        {/* ===== HEADER ===== */}
        <div className="flex items-center justify-center gap-2 mb-2">
          <CalendarDays className="w-6 h-6 text-blue-500" />
          <h1 className="text-2xl font-semibold">Calendar</h1>
        </div>

        {/* ===== MONTH + CONTROLS ===== */}
        <div className="relative flex items-center justify-center mb-6">
          <h2 className="text-2xl lg:text-3xl font-bold">{formattedMonth}</h2>

          <div className="absolute right-0 flex items-center gap-4">
            {/* Toggles (UI only) */}
            {PLATFORMS.map((platform) => (
              <label
                key={platform}
                className="hidden lg:flex items-center gap-2 text-sm capitalize"
              >
                <span>{platform}</span>
                <button
                  onClick={() => togglePlatform(platform)}
                  className={`w-10 h-5 rounded-full relative transition
                    ${
                      toggleState[platform]
                        ? "bg-blue-600"
                        : "bg-neutral-600"
                    }`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition
                      ${
                        toggleState[platform]
                          ? "left-5"
                          : "left-1"
                      }`}
                  />
                </button>
              </label>
            ))}

            <button
              onClick={handlePrevMonth}
              className="px-3 py-2 border border-neutral-700 rounded hover:bg-neutral-800"
            >
              &lt;
            </button>
            <button
              onClick={handleNextMonth}
              className="px-3 py-2 border border-neutral-700 rounded hover:bg-neutral-800"
            >
              &gt;
            </button>
          </div>
        </div>

        {/* ===== CALENDAR GRID ===== */}
        <div className="bg-neutral-800 rounded-xl border border-neutral-700 overflow-hidden">
          <div className="grid grid-cols-7 border-b border-neutral-700">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div
                key={d}
                className="p-3 text-center text-xs font-bold text-neutral-400"
              >
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 auto-rows-fr">
            {Array.from({ length: firstDayOffset }).map((_, i) => (
              <div
                key={i}
                className="border border-neutral-700 h-40 lg:h-48"
              />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const key = `${String(day).padStart(2, "0")}-${String(
                month + 1
              ).padStart(2, "0")}-${year}`;

              const posts = visiblePosts[key] || [];

              return (
                <div
                  key={day}
                  className="border border-neutral-700 p-2 h-40 lg:h-48 hover:bg-neutral-700 flex flex-col"
                >
                  <div className="text-sm font-bold text-neutral-300 mb-1">
                    {day}
                  </div>

                  {posts.map((post) => (
                    <div
                      key={post.post_id}
                      className="rounded bg-neutral-900 p-1 flex flex-col flex-1"
                    >
                      <img
                        src={post.image_url}
                        alt="post"
                        className="w-full h-20 lg:h-24 object-cover rounded"
                      />
                      <p className="text-xs text-neutral-300 mt-1 line-clamp-2">
                        {post.caption}
                      </p>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calendar;
