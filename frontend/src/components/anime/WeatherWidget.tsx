"use client";

import { useEffect, useState } from "react";

interface WeatherData {
  temp: number;
  icon: string;
  condition: string;
  humidity: number;
  wind: number;
  location: string;
}

const WEATHER_ICONS: Record<number, string> = {
  0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️",
  45: "🌫️", 48: "🌫️",
  51: "🌦️", 53: "🌦️", 55: "🌦️",
  61: "🌧️", 63: "🌧️", 65: "🌧️",
  71: "🌨️", 73: "🌨️", 75: "🌨️",
  80: "🌦️", 81: "🌧️", 82: "⛈️",
  95: "⛈️", 96: "⛈️", 99: "⛈️",
};

const WEATHER_CONDITIONS: Record<number, string> = {
  0: "晴朗", 1: "大部晴朗", 2: "多云", 3: "阴天",
  45: "雾", 48: "冻雾",
  51: "小毛毛雨", 53: "毛毛雨", 55: "大毛毛雨",
  61: "小雨", 63: "中雨", 65: "大雨",
  71: "小雪", 73: "中雪", 75: "大雪",
  80: "阵雨", 81: "中等阵雨", 82: "强阵雨",
  95: "雷暴", 96: "冰雹雷暴", 99: "强冰雹雷暴",
};

/** Map Open-Meteo timezone identifiers to friendly Chinese city names */
const TZ_CITY_NAMES: Record<string, string> = {
  "Asia/Shanghai": "上海",
  "Asia/Beijing": "北京",
  "Asia/Chongqing": "重庆",
  "Asia/Hong_Kong": "香港",
  "Asia/Taipei": "台北",
  "Asia/Urumqi": "乌鲁木齐",
  "Asia/Tokyo": "东京",
  "Asia/Seoul": "首尔",
  "Asia/Singapore": "新加坡",
  "Asia/Bangkok": "曼谷",
  "Asia/Kolkata": "加尔各答",
  "Asia/Dubai": "迪拜",
  "Asia/Jerusalem": "耶路撒冷",
  "Europe/London": "伦敦",
  "Europe/Paris": "巴黎",
  "Europe/Berlin": "柏林",
  "Europe/Moscow": "莫斯科",
  "Europe/Rome": "罗马",
  "Europe/Madrid": "马德里",
  "America/New_York": "纽约",
  "America/Chicago": "芝加哥",
  "America/Los_Angeles": "洛杉矶",
  "America/Toronto": "多伦多",
  "America/Vancouver": "温哥华",
  "America/Sao_Paulo": "圣保罗",
  "America/Mexico_City": "墨西哥城",
  "America/Buenos_Aires": "布宜诺斯艾利斯",
  "Australia/Sydney": "悉尼",
  "Australia/Melbourne": "墨尔本",
  "Pacific/Auckland": "奥克兰",
  "Africa/Cairo": "开罗",
  "Africa/Johannesburg": "约翰内斯堡",
};

/** Convert timezone like "Asia/Shanghai" to a readable city name */
function timezoneToName(tz: string): string {
  // 1. Try exact lookup
  if (TZ_CITY_NAMES[tz]) return TZ_CITY_NAMES[tz];
  // 2. Parse region/city from timezone
  const parts = tz.split("/");
  if (parts.length >= 2) {
    return parts[1].replace(/_/g, " ");
  }
  return tz;
}

async function fetchWeather(lat: number, lon: number, locationHint?: string): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;

  console.log("[WeatherWidget] 请求天气数据", { lat, lon, locationHint });

  const res = await fetch(url);
  const data = await res.json();

  console.log("[WeatherWidget] API 响应", {
    timezone: data.timezone,
    timezoneAbbreviation: data.timezone_abbreviation,
    current: data.current,
  });

  const current = data.current;
  const code = current.weather_code;
  const tzName = timezoneToName(data.timezone || "");

  // Use hint (default fallback city name) or timezone-derived name
  const location = locationHint || tzName;

  console.log("[WeatherWidget] 解析结果", {
    temp: Math.round(current.temperature_2m),
    code,
    condition: WEATHER_CONDITIONS[code],
    location,
    humidity: current.relative_humidity_2m,
    wind: Math.round(current.wind_speed_10m),
  });

  return {
    temp: Math.round(current.temperature_2m),
    icon: WEATHER_ICONS[code] || "🌡️",
    condition: WEATHER_CONDITIONS[code] || "未知",
    humidity: current.relative_humidity_2m,
    wind: Math.round(current.wind_speed_10m),
    location,
  };
}

export default function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [debugInfo, setDebugInfo] = useState("");

  useEffect(() => {
    if (!navigator.geolocation) {
      console.log("[WeatherWidget] 浏览器不支持 Geolocation，使用默认位置");
      setDebugInfo("浏览器不支持 Geolocation");
      const loc = { lat: 31.23, lon: 121.47, name: "上海" };
      fetchWeather(loc.lat, loc.lon, loc.name)
        .then(setWeather)
        .catch((e) => { console.error("[WeatherWidget] 请求失败", e); setError(true); })
        .finally(() => setLoading(false));
      return;
    }

    console.log("[WeatherWidget] 正在获取地理位置...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const accuracy = pos.coords.accuracy;
        console.log("[WeatherWidget] GPS 定位成功", {
          latitude: lat,
          longitude: lon,
          accuracy: `${accuracy}m`,
          source: "gps",
        });
        setDebugInfo(`GPS: ${lat.toFixed(4)}, ${lon.toFixed(4)} ±${Math.round(accuracy)}m`);
        fetchWeather(lat, lon)
          .then(setWeather)
          .catch((e) => { console.error("[WeatherWidget] 请求失败", e); setError(true); })
          .finally(() => setLoading(false));
      },
      (err) => {
        console.warn("[WeatherWidget] GPS 定位失败", {
          code: err.code,
          message: err.message,
        });
        setDebugInfo(`定位失败(code=${err.code})，已回退`);
        const loc = { lat: 31.23, lon: 121.47, name: "上海" };
        fetchWeather(loc.lat, loc.lon, loc.name)
          .then((w) => {
            setWeather(w);
            console.log("[WeatherWidget] 使用默认位置天气", w);
          })
          .catch((e) => { console.error("[WeatherWidget] 默认位置请求也失败", e); setError(true); })
          .finally(() => setLoading(false));
      },
      { timeout: 8000, maximumAge: 1800000, enableHighAccuracy: false }
    );
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-pink-100 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
          🌤️ 天气
        </h3>
        <div className="animate-pulse space-y-3">
          <div className="h-16 bg-gray-100 rounded-xl" />
          <div className="h-4 bg-gray-100 rounded w-2/3 mx-auto" />
        </div>
        {debugInfo && (
          <p className="text-xs text-gray-300 mt-2 text-center">🐛 {debugInfo}</p>
        )}
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="bg-white rounded-2xl border border-pink-100 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
          🌤️ 天气
        </h3>
        <p className="text-xs text-gray-400 text-center py-4">天气信息暂不可用</p>
        {debugInfo && (
          <p className="text-xs text-gray-300 text-center">🐛 {debugInfo}</p>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-pink-100 p-5 shadow-sm">
      <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
        🌤️ 天气
      </h3>

      <div className="text-center mb-4">
        <div className="text-5xl mb-2">{weather.icon}</div>
        <div className="text-3xl font-bold text-gray-800">{weather.temp}°</div>
        <div className="text-sm text-gray-500">{weather.condition}</div>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between items-center">
          <span className="text-gray-500 flex items-center gap-1">
            💧 湿度
          </span>
          <span className="text-gray-700 font-medium">{weather.humidity}%</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-500 flex items-center gap-1">
            💨 风速
          </span>
          <span className="text-gray-700 font-medium">{weather.wind} km/h</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-500 flex items-center gap-1">
            📍 位置
          </span>
          <span className="text-gray-700 font-medium">{weather.location}</span>
        </div>
      </div>

      {debugInfo && (
        <p className="text-xs text-gray-300 mt-3 text-center">🐛 {debugInfo}</p>
      )}
    </div>
  );
}
