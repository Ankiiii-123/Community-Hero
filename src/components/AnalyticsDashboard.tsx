import React, { useState } from "react";
import { Issue } from "../types";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { ShieldAlert, CheckCircle, Flame, Activity } from "lucide-react";

interface AnalyticsDashboardProps {
  issues: Issue[];
}

export default function AnalyticsDashboard({ issues }: AnalyticsDashboardProps) {
  const [selectedCity, setSelectedCity] = useState("All Cities");

  // Helper to extract city from OSM Nominatim address
  const getCityFromAddress = (address: string): string => {
    if (!address) return "Centerville";
    if (address.startsWith("Coordinates:") || !/[a-zA-Z]/.test(address)) {
      return "Centerville";
    }
    if (address.toLowerCase().includes("centerville")) {
      return "Centerville";
    }

    const parts = address.split(",").map((p) => p.trim());
    const states = [
      "alabama", "alaska", "arizona", "arkansas", "california", "colorado", "connecticut", "delaware", "florida", "georgia",
      "hawaii", "idaho", "illinois", "indiana", "iowa", "kansas", "kentucky", "louisiana", "maine", "maryland", "massachusetts",
      "michigan", "minnesota", "mississippi", "missouri", "montana", "nebraska", "nevada", "new hampshire", "new jersey",
      "new mexico", "new york", "north carolina", "north dakota", "ohio", "oklahoma", "oregon", "pennsylvania", "rhode island",
      "south carolina", "south dakota", "tennessee", "texas", "utah", "vermont", "virginia", "washington", "west virginia",
      "wisconsin", "wyoming", "al", "ak", "az", "ar", "ca", "co", "ct", "de", "fl", "ga", "hi", "id", "il", "id", "ia", "ks",
      "ky", "la", "me", "md", "ma", "mi", "mn", "ms", "mo", "mt", "ne", "nv", "nh", "nj", "nm", "ny", "nc", "nd", "oh", "ok",
      "or", "pa", "ri", "sc", "sd", "tn", "tx", "ut", "vt", "va", "wa", "wv", "wi", "wy"
    ];
    const countries = ["united states", "usa", "u.s.", "canada", "united kingdom", "uk", "india", "germany", "france", "japan", "australia"];

    const candidates = parts.filter((part) => {
      const lower = part.toLowerCase();
      if (countries.includes(lower)) return false;
      if (states.includes(lower)) return false;
      if (/^\d+$/.test(lower) || /^\d{5}(-\d{4})?$/.test(lower)) return false;
      if (lower.includes("county")) return false;
      if (lower.includes("district")) return false;
      if (/\d+/.test(lower) && (
        lower.includes("street") || lower.includes("st") || 
        lower.includes("road") || lower.includes("rd") || 
        lower.includes("avenue") || lower.includes("ave") || 
        lower.includes("boulevard") || lower.includes("blvd") || 
        lower.includes("lane") || lower.includes("ln") || 
        lower.includes("drive") || lower.includes("dr")
      )) return false;
      return part.length > 1;
    });

    if (candidates.length > 0) {
      return candidates[candidates.length - 1];
    }
    return "Centerville";
  };

  // Extract unique cities
  const uniqueCities = Array.from(
    new Set(issues.map((i) => getCityFromAddress(i.location.address)))
  ).filter(Boolean);

  if (!uniqueCities.includes("Centerville")) {
    uniqueCities.push("Centerville");
  }
  uniqueCities.sort();

  const citiesList = ["All Cities", ...uniqueCities];

  // Filter issues based on city selection
  const filteredIssues = selectedCity === "All Cities"
    ? issues
    : issues.filter((i) => getCityFromAddress(i.location.address) === selectedCity);

  // 1. Calculate General stats using filteredIssues
  const totalCount = filteredIssues.length;
  const resolvedCount = filteredIssues.filter((i) => i.status === "Resolved").length;
  const inProgressCount = filteredIssues.filter((i) => i.status === "In Progress").length;
  const verifiedCount = filteredIssues.filter((i) => i.status === "Verified").length;
  const reportedCount = filteredIssues.filter((i) => i.status === "Reported").length;

  const resolutionRate = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

  // Calculate dynamic Community Safety Index (0 - 100)
  let safetyScore = 100;
  filteredIssues.forEach((i) => {
    if (i.status !== "Resolved") {
      let penalty = 2;
      if (i.urgency === "Critical") penalty = 15;
      else if (i.urgency === "High") penalty = 10;
      else if (i.urgency === "Medium") penalty = 5;

      if (i.status === "In Progress") penalty *= 0.5;
      safetyScore -= penalty;
    }
  });
  safetyScore = Math.max(10, Math.min(100, Math.round(safetyScore)));

  // 2. Prepare Category Data using filteredIssues
  const categoriesMap: { [key: string]: number } = {
    "Roads & Potholes": 0,
    "Water & Sanitation": 0,
    "Streetlights": 0,
    "Waste Management": 0,
    "Public Parks": 0,
    "Other": 0,
  };

  filteredIssues.forEach((i) => {
    if (categoriesMap[i.category] !== undefined) {
      categoriesMap[i.category]++;
    } else {
      categoriesMap["Other"]++;
    }
  });

  const categoryChartData = Object.keys(categoriesMap).map((cat) => ({
    name: cat,
    Incidents: categoriesMap[cat],
  }));

  // 3. Prepare Status Data using filteredIssues
  const statusChartData = [
    { name: "Reported", value: reportedCount, color: "#f59e0b" },
    { name: "Verified", value: verifiedCount, color: "#f97316" },
    { name: "In Progress", value: inProgressCount, color: "#0ea5e9" },
    { name: "Resolved", value: resolvedCount, color: "#10b981" },
  ].filter((item) => item.value > 0);

  // Custom Tooltip component for Recharts
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-slate-200 p-2 rounded-lg shadow-lg text-xs font-mono">
          <p className="font-bold text-slate-800">{payload[0].name}</p>
          <p className="text-indigo-600 mt-1">Count: {payload[0].value}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6" id="analytics-panel">
      {/* City Dropdown Selector */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Geographic Insights Focus</h4>
          <p className="text-xs text-slate-500 mt-0.5">Select a city to explore its localized safety index and category breakdowns</p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <label htmlFor="city-select" className="text-xs font-bold text-slate-500 uppercase tracking-wider font-sans">
            City:
          </label>
          <div className="relative">
            <select
              id="city-select"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="appearance-none bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-800 text-xs font-bold font-mono rounded-xl pl-3.5 pr-10 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition cursor-pointer min-w-[160px]"
            >
              {citiesList.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Reported Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Total Logged</p>
            <h4 className="text-2xl font-bold font-mono text-slate-800 mt-1">{totalCount}</h4>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-500">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        {/* Resolution Rate Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Resolution Rate</p>
            <h4 className="text-2xl font-bold font-mono text-slate-800 mt-1">{resolutionRate}%</h4>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        {/* Active Hazards Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Active Concerns</p>
            <h4 className="text-2xl font-bold font-mono text-slate-800 mt-1">{totalCount - resolvedCount}</h4>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500">
            <Flame className="w-5 h-5 animate-pulse" />
          </div>
        </div>

        {/* Safety Score Rating */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Neighborhood Safety Index</p>
            <div className="flex items-baseline gap-1.5 mt-1">
              <h4 className="text-2xl font-bold font-mono text-slate-800">{safetyScore}</h4>
              <span className="text-[10px] font-mono text-slate-400">/100</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Recharts Graphical Distribution Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Chart 1: Categories Bar Chart */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="mb-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Incidents by Public Category</h4>
            <p className="text-[11px] text-slate-500">Breakdown of municipal defects reported in {selectedCity}</p>
          </div>
          <div className="h-56 w-full" id="category-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  fontSize={8}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => {
                    // Shorten labels for mobile/grid layouts
                    if (val === "Roads & Potholes") return "Roads";
                    if (val === "Water & Sanitation") return "Water";
                    if (val === "Waste Management") return "Waste";
                    return val;
                  }}
                />
                <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(99, 102, 241, 0.03)" }} />
                <Bar dataKey="Incidents" radius={[4, 4, 0, 0]}>
                  {categoryChartData.map((entry, index) => {
                    const colors = ["#4f46e5", "#0ea5e9", "#f59e0b", "#e11d48", "#10b981", "#64748b"];
                    return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Status Donut Chart */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="mb-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Community Incident Lifecycle</h4>
            <p className="text-[11px] text-slate-500">Real-time status tracking distribution</p>
          </div>
          <div className="h-56 w-full flex flex-col items-center justify-center relative" id="status-chart-container">
            {statusChartData.length === 0 ? (
              <div className="text-center text-xs text-slate-400">No data points logged.</div>
            ) : (
              <div className="w-full h-full flex flex-row items-center justify-between">
                <div className="w-1/2 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {statusChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Donut Legend */}
                <div className="w-1/2 pr-4 space-y-2">
                  {statusChartData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center justify-between text-xs font-mono border-b border-slate-100 pb-1">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }}></span>
                        <span className="text-slate-500 font-sans">{entry.name}</span>
                      </div>
                      <span className="font-bold text-slate-800">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
