"use client";

import { useState, useEffect } from "react";

export default function CalendarWidget() {
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const getCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDay = firstDay.getDay() || 7; // Monday = 1
    const totalDays = lastDay.getDate();

    const days: (number | null)[] = [];
    for (let i = 1; i < startDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= totalDays; i++) {
      days.push(i);
    }
    return days;
  };

  const monthNames = [
    "一月", "二月", "三月", "四月", "五月", "六月",
    "七月", "八月", "九月", "十月", "十一月", "十二月"
  ];
  const weekDays = ["一", "二", "三", "四", "五", "六", "日"];

  const days = getCalendarDays();
  const today = currentDate.getDate();

  return (
    <div className="bg-white rounded-2xl border border-pink-100 p-5 shadow-sm">
      <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
        📅 日历
      </h3>

      {/* Month/Year */}
      <div className="text-center mb-3">
        <div className="text-sm text-gray-500">
          {currentDate.getFullYear()}年 {monthNames[currentDate.getMonth()]}
        </div>
      </div>

      {/* Week Days */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map((day) => (
          <div key={day} className="text-xs text-gray-400 text-center py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, i) => (
          <div
            key={i}
            className={`text-xs text-center py-1.5 rounded-lg ${
              day === today
                ? "bg-pink-400 text-white font-bold"
                : day
                ? "text-gray-600 hover:bg-pink-50 cursor-pointer transition-colors"
                : "text-transparent"
            }`}
          >
            {day || ""}
          </div>
        ))}
      </div>

      {/* Current Time */}
      <div className="mt-3 pt-3 border-t border-pink-100 text-center">
        <div className="text-xs text-gray-400">当前时间</div>
        <div className="text-sm font-medium text-gray-700">
          {currentDate.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}
        </div>
      </div>
    </div>
  );
}