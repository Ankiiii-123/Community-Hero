import React, { useState } from "react";
import { Location, AIAnalysis } from "../types";
import { Send, Sparkles, MapPin, CheckCircle, AlertCircle, HelpCircle, X } from "lucide-react";

interface ReportIssueFormProps {
  onReportSubmit: (
    title: string,
    description: string,
    category: string,
    urgency: "Low" | "Medium" | "High" | "Critical",
    location: Location,
    imagePreset: string,
    useAI: boolean
  ) => Promise<void>;
  selectedLocation: Location | null;
  setIsPlacingPin: (val: boolean) => void;
  isPlacingPin: boolean;
  currentUser: { name: string };
  onCancel?: () => void;
}

const PRESET_PHOTOS = [
  { id: "pothole", name: "Road Pothole", emoji: "🚧", desc: "Damaged asphalt / sinkholes" },
  { id: "leak", name: "Hydrant/Water Leak", emoji: "💧", desc: "Burst piping / water spraying" },
  { id: "streetlight", name: "Dark Lamp / Streetlight", emoji: "💡", desc: "Damaged pole / dead bulb" },
  { id: "waste", name: "Illegal Waste Dump", emoji: "🗑️", desc: "Piles of trash / public litter" },
  { id: "park", name: "Broken Park Play-sets", emoji: "🌳", desc: "Damaged bench / unsafe swings" },
];

export default function ReportIssueForm({
  onReportSubmit,
  selectedLocation,
  setIsPlacingPin,
  isPlacingPin,
  currentUser,
  onCancel,
}: ReportIssueFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Roads & Potholes");
  const [urgency, setUrgency] = useState<"Low" | "Medium" | "High" | "Critical">("Medium");
  const [imagePreset, setImagePreset] = useState("pothole");
  const [useAI, setUseAI] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiStep, setAiStep] = useState(0);

  // Status logs for the AI analyzer
  const aiLogs = [
    "Contacting server gateway...",
    "Sending description & metadata to Gemini 3.5...",
    "Parsing issue context and mapping municipal sector...",
    "Heuristically determining threat hazard level...",
    "Generating formal council email dispatch template...",
    "Compiling community safety advice tags...",
    "Finalizing community report package..."
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      alert("Please provide both a Title and a Description of the concern.");
      return;
    }

    const finalLocation = selectedLocation || {
      lat: 45.5152,
      lng: -122.6784,
      address: "Centerville General Area, OR",
    };

    setIsSubmitting(true);
    setAiStep(0);

    // If using AI, let's play out an animation sequence
    let interval: NodeJS.Timeout | null = null;
    if (useAI) {
      interval = setInterval(() => {
        setAiStep((prev) => {
          if (prev < aiLogs.length - 1) {
            return prev + 1;
          }
          return prev;
        });
      }, 700);
    }

    try {
      await onReportSubmit(title, description, category, urgency, finalLocation, imagePreset, useAI);
      // Reset Form on Success
      setTitle("");
      setDescription("");
      setPlacementDefaults();
    } catch (error) {
      console.error(error);
      alert("Submission failed. Please verify connection and try again.");
    } finally {
      if (interval) clearInterval(interval);
      setIsSubmitting(false);
    }
  };

  const setPlacementDefaults = () => {
    // Keep category but reset coordinates
  };

  const selectPreset = (presetId: string) => {
    setImagePreset(presetId);
    // Auto-align category to make user workflow delightful!
    if (presetId === "pothole") setCategory("Roads & Potholes");
    else if (presetId === "leak") setCategory("Water & Sanitation");
    else if (presetId === "streetlight") setCategory("Streetlights");
    else if (presetId === "waste") setCategory("Waste Management");
    else if (presetId === "park") setCategory("Public Parks");
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative" id="report-issue-form">
      {/* AI Analyzing Overlay */}
      {isSubmitting && useAI && (
        <div className="absolute inset-0 bg-white/95 rounded-2xl flex flex-col items-center justify-center p-6 z-20 text-center animate-in fade-in duration-200">
          <div className="w-16 h-16 relative flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-slate-100 border-t-indigo-600 animate-spin"></div>
            <Sparkles className="w-6 h-6 text-indigo-600 animate-pulse" />
          </div>
          <h3 className="text-base font-bold text-slate-800 mt-6 flex items-center gap-1.5 justify-center">
            <Sparkles className="w-4 h-4 text-indigo-600 animate-bounce" />
            Gemini AI Incident Analysis Active
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-xs">
            Using Google's LLM pipeline to categorize, analyze urgency, and write agency notices.
          </p>

          <div className="w-full max-w-xs mt-6 bg-slate-50 border border-slate-200 rounded-lg p-3 text-left font-mono text-[10px] text-slate-500">
            <div className="flex justify-between items-center text-slate-700 font-bold border-b border-slate-100 pb-1.5 mb-1.5">
              <span>MUNICIPAL CO-PILOT</span>
              <span className="text-indigo-600">RUNNING...</span>
            </div>
            <div className="space-y-1">
              {aiLogs.slice(0, aiStep + 1).map((log, i) => (
                <div key={i} className="flex gap-1 items-start text-slate-600">
                  <span className="text-emerald-600">✓</span>
                  <span>{log}</span>
                </div>
              ))}
              {aiStep < aiLogs.length - 1 && (
                <div className="flex gap-1 items-center text-indigo-600 animate-pulse">
                  <span className="animate-spin">⧗</span>
                  <span>{aiLogs[aiStep + 1]}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Normal Loader overlay if no AI selected */}
      {isSubmitting && !useAI && (
        <div className="absolute inset-0 bg-white/95 rounded-2xl flex flex-col items-center justify-center p-6 z-20 text-center animate-in fade-in duration-200">
          <div className="w-10 h-10 rounded-full border-2 border-slate-100 border-t-indigo-600 animate-spin"></div>
          <h3 className="text-sm font-semibold text-slate-800 mt-4">Creating Community Report...</h3>
        </div>
      )}

      <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Send className="w-5 h-5 text-indigo-600 animate-bounce" />
          <div>
            <h3 className="text-base font-bold text-slate-800">Report Hyperlocal Incident</h3>
            <p className="text-xs text-slate-500 mt-0.5">Report infrastructure defects to coordinate community response</p>
          </div>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer shrink-0"
            title="Cancel"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Issue Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Broken hydrant spraying water onto sidewalk"
            className="w-full bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 transition"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Detailed Description</label>
          <textarea
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide context. Where is it located? Does it present an active threat to public safety? What specific repairs are needed?"
            rows={3}
            className="w-full bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 transition"
          />
        </div>

        {/* Photo preset selector */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Incident Category Preset Photo</label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PRESET_PHOTOS.map((preset) => {
              const isSelected = imagePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(preset.id)}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg border text-center transition ${
                    isSelected
                      ? "bg-indigo-50 border-indigo-500 text-indigo-700 font-semibold shadow-xs"
                      : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 shadow-xs"
                  }`}
                >
                  <span className="text-xl mb-1">{preset.emoji}</span>
                  <span className="text-[9px] font-bold truncate w-full">{preset.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Geo Location Picker */}
        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center justify-between">
            <span>Incident Geolocation</span>
            <span className="text-[10px] text-indigo-600 font-bold font-mono">Linked to Map Pins</span>
          </label>

          {selectedLocation ? (
            <div className="flex items-start gap-2 text-xs">
              <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-700 truncate">{selectedLocation.address}</p>
                <p className="text-[10px] font-mono text-slate-500 mt-0.5">
                  Lat: {selectedLocation.lat}, Lng: {selectedLocation.lng}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                <span>No targeted coordinates selected. Utilizing default neighborhood grid.</span>
              </div>
              <button
                type="button"
                onClick={() => setIsPlacingPin(!isPlacingPin)}
                className={`text-[11px] font-semibold py-1.5 px-3 rounded-md transition border w-fit ${
                  isPlacingPin
                    ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                    : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700 shadow-sm"
                }`}
              >
                {isPlacingPin ? "Cancel Pin Targeting" : "📍 Select Coordinate on Map Grid"}
              </button>
            </div>
          )}
        </div>

        {/* Split fields if NOT utilizing AI */}
        {!useAI && (
          <div className="grid grid-cols-2 gap-3 animate-in slide-in-from-top-2 duration-200">
            {/* Category Dropdown */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Issue Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-2.5 py-2 text-xs text-slate-700 transition"
              >
                <option>Roads & Potholes</option>
                <option>Water & Sanitation</option>
                <option>Streetlights</option>
                <option>Waste Management</option>
                <option>Public Parks</option>
                <option>Other</option>
              </select>
            </div>

            {/* Urgency Dropdown */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Urgency Priority</label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as any)}
                className="w-full bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-2.5 py-2 text-xs text-slate-700 transition"
              >
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
                <option value="Critical">Critical Emergency</option>
              </select>
            </div>
          </div>
        )}

        {/* AI Auto pilot toggle */}
        <div className="p-3 bg-gradient-to-br from-indigo-50 to-indigo-50/40 rounded-xl border border-indigo-100/80 flex items-start justify-between gap-3">
          <div className="flex gap-2.5">
            <Sparkles className={`w-4 h-4 shrink-0 mt-0.5 ${useAI ? "text-indigo-600 animate-pulse" : "text-slate-400"}`} />
            <div>
              <h4 className="text-xs font-bold text-slate-850 flex items-center gap-1.5">
                AI Municipal Auto-Pilot
                <span className="bg-indigo-100 border border-indigo-200/50 text-[8px] uppercase tracking-wider text-indigo-700 font-extrabold px-1.5 py-0.2 rounded-md">
                  Gemini API
                </span>
              </h4>
              <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                Automatically determines issue category, priority urgency, maps public safety tags, and writes a formal agency dispatch draft.
              </p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer mt-0.5 shrink-0">
            <input
              type="checkbox"
              checked={useAI}
              onChange={(e) => setUseAI(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-8 h-4.5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-200 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-indigo-600 peer-checked:after:bg-white peer-checked:after:border-indigo-100"></div>
          </label>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full py-2.5 rounded-xl font-bold text-xs tracking-wider uppercase transition bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
          id="btn-submit-report"
        >
          {useAI ? (
            <>
              <Sparkles className="w-4 h-4" />
              Analyze & Report with Gemini
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              File Community Report
            </>
          )}
        </button>

        <p className="text-[10px] text-center text-slate-400 mt-1">
          Filing coordinates awards <strong className="text-slate-600 font-mono">50 XP</strong> directly to{" "}
          <strong className="text-slate-600">{currentUser.name.split(" - ")[0]}</strong>'s profile!
        </p>
      </form>
    </div>
  );
}
