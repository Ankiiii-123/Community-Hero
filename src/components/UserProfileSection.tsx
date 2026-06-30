import React, { useState, useRef, useEffect } from "react";
import { UserProfile, Issue } from "../types";
import { Trophy, Award, Star, User, Sparkles, RefreshCw, Upload, X } from "lucide-react";

interface UserProfileSectionProps {
  currentUser: UserProfile;
  allUsers: UserProfile[];
  issues: Issue[];
  onUpdateProfile: (updatedProfile: { name: string; avatar: string }) => Promise<void>;
  onResetDatabase: () => Promise<void>;
}

const AVAILABLE_AVATARS = ["👩‍💻", "👨‍💻", "🌱", "🕵️‍♀️", "🦸‍♀️", "🦸‍♂️", "👨‍🚒", "👮‍♀️", "👷‍♀️", "🧠", "🦁", "🌟"];

export default function UserProfileSection({
  currentUser,
  allUsers,
  issues,
  onUpdateProfile,
  onResetDatabase,
}: UserProfileSectionProps) {
  const [name, setName] = useState(currentUser.name);
  const [avatar, setAvatar] = useState(currentUser.avatar);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state if currentUser changes
  useEffect(() => {
    setName(currentUser.name);
    setAvatar(currentUser.avatar);
  }, [currentUser.id, currentUser.avatar, currentUser.name]);

  // Find ranking in leaderboard
  const sortedUsers = [...allUsers].sort((a, b) => b.xp - a.xp);
  const rank = sortedUsers.findIndex((u) => u.id === currentUser.id) + 1;

  // Calculate XP progress
  const xpInCurrentLevel = currentUser.xp % 100;
  const xpNeededForNext = 100 - xpInCurrentLevel;

  // Role auto-calculator according to reports
  const getUserRoleLabel = (reportedCount: number): string => {
    if (reportedCount === 0) return "Civic Observer";
    if (reportedCount === 1) return "Active Reporter";
    if (reportedCount === 2) return "Infrastructure Inspector";
    if (reportedCount === 3) return "Civic Advocate";
    if (reportedCount === 4) return "Neighborhood Marshal";
    return "Community Guardian";
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSaving(true);
    setSaveStatus("");

    try {
      await onUpdateProfile({ name, avatar });
      setSaveStatus("Profile successfully updated!");
      setTimeout(() => setSaveStatus(""), 4000);
    } catch (err) {
      console.error(err);
      setSaveStatus("Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    if (
      !window.confirm(
        "Are you sure you want to clear all marked places on the map and start with a fresh slate?"
      )
    ) {
      return;
    }

    setIsResetting(true);
    try {
      await onResetDatabase();
      alert("Database reset successfully! All report pins have been cleared.");
    } catch (err) {
      console.error(err);
    } finally {
      setIsResetting(false);
    }
  };

  // Drag and drop event handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleFileRead = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setAvatar(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileRead(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileRead(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200" id="user-profile-section">
      {/* Profile Card Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-sky-500 rounded-2xl p-6 text-white shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute left-1/3 bottom-0 w-32 h-32 bg-sky-400/20 rounded-full blur-xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row items-center gap-5 relative z-10">
          {/* Avatar visual */}
          <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-2xl border-2 border-white/50 flex items-center justify-center overflow-hidden text-5xl shadow-md select-none shrink-0">
            {avatar && (avatar.length > 8 || avatar.includes("/") || avatar.includes(".")) ? (
              <img src={avatar} alt={currentUser.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              avatar || "👤"
            )}
          </div>

          <div className="text-center sm:text-left flex-grow">
            <span className="bg-white/25 text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-full uppercase">
              RANK #{rank || "1"} CITIZEN HERO
            </span>
            <h2 className="text-2xl font-extrabold mt-1">{currentUser.name}</h2>
            <p className="text-indigo-100 text-xs font-mono mt-0.5">{currentUser.role}</p>

            <div className="flex flex-wrap gap-4 mt-3 justify-center sm:justify-start">
              <div className="bg-white/10 px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 backdrop-blur-xs">
                <Trophy className="w-3.5 h-3.5 text-amber-300" />
                <span>Level {currentUser.level}</span>
              </div>
              <div className="bg-white/10 px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 backdrop-blur-xs">
                <Award className="w-3.5 h-3.5 text-sky-200" />
                <span>{currentUser.xp} Total XP</span>
              </div>
            </div>
          </div>
        </div>

        {/* Level Progress bar */}
        <div className="mt-6 pt-4 border-t border-white/20 relative z-10">
          <div className="flex justify-between items-center text-xs text-indigo-50 font-mono mb-1.5">
            <span>Level Progress ({xpInCurrentLevel}%)</span>
            <span>{xpNeededForNext} XP to Level {currentUser.level + 1}</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2 shadow-inner">
            <div
              className="bg-white rounded-full h-2 transition-all duration-500 shadow-sm"
              style={{ width: `${xpInCurrentLevel}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Editor & Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Customizer Form */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
            <User className="w-4 h-4 text-indigo-600" />
            Customize Profile Settings
          </h3>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase font-mono mb-1.5">
                Hero Alias / Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter display name..."
                className="w-full bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3.5 py-2 text-xs text-slate-850 placeholder-slate-400 transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase font-mono">
                Civic Role Category
              </label>
              <div className="mt-1 bg-slate-50 border border-slate-150 rounded-xl px-3 py-2 text-xs text-slate-700 flex justify-between items-center">
                <span className="font-semibold text-slate-850">{currentUser.role}</span>
                <span className="bg-indigo-50 text-indigo-700 text-[8.5px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border border-indigo-150">
                  Auto-Assigned
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                Role tier is determined by your reported incident counts:
                <span className="block mt-0.5 font-mono text-[9px] text-slate-500">
                  0 = Civic Observer | 1 = Active Reporter | 2 = Inspector | 3 = Advocate | 4 = Marshal | 5+ = Guardian
                </span>
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase font-mono mb-1.5">
                Choose Profile Photo or Avatar
              </label>

              {/* Custom Picture upload area */}
              <div className="flex flex-col sm:flex-row items-stretch gap-3 mb-4">
                {/* Drag & Drop File area */}
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={triggerFileSelect}
                  className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition flex-1 flex flex-col justify-center items-center ${
                    dragActive
                      ? "border-indigo-500 bg-indigo-50/40"
                      : "border-slate-200 hover:border-indigo-400 hover:bg-slate-50/50"
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  <Upload className="w-5 h-5 text-indigo-500 mb-1.5 shrink-0" />
                  <p className="text-xs font-bold text-slate-700 leading-tight">Drag & drop your picture, or click to browse</p>
                  <p className="text-[9px] text-slate-400 mt-1 leading-snug">Supports PNG, JPG, WEBP (secure offline-safe)</p>
                </div>

                {/* Picture Preview on the side (if custom avatar is active) */}
                {avatar && (avatar.length > 8 || avatar.includes("/") || avatar.includes(".")) && (
                  <div className="relative w-28 h-28 sm:w-32 sm:h-auto min-h-[110px] border border-slate-250 rounded-xl overflow-hidden bg-slate-50 shrink-0 shadow-sm animate-in zoom-in-95 duration-150 flex flex-col items-center justify-center self-center sm:self-auto">
                    <img
                      src={avatar}
                      alt="Preview"
                      className="w-full h-full object-cover absolute inset-0"
                      referrerPolicy="no-referrer"
                    />
                    {/* Cross icon overlay button to remove it */}
                    <button
                      type="button"
                      onClick={() => setAvatar("👤")}
                      className="absolute top-1.5 right-1.5 bg-rose-500 hover:bg-rose-600 text-white rounded-full p-1 shadow-md hover:scale-105 transition duration-150 cursor-pointer z-20 flex items-center justify-center border border-white/20"
                      title="Remove custom photo"
                      id="remove-custom-avatar-btn"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    {/* Selected Badge Overlay */}
                    <div className="absolute bottom-0 inset-x-0 bg-slate-900/60 backdrop-blur-xs text-white text-[8px] font-bold text-center py-0.5 uppercase tracking-wider z-10 pointer-events-none">
                      Dropped
                    </div>
                  </div>
                )}
              </div>

              {/* Emoji preset row */}
              <div className="border-t border-slate-100 pt-3">
                <span className="block text-[10px] text-slate-400 uppercase font-bold font-mono mb-2">Or select a standard emoji avatar</span>
                <div className="grid grid-cols-6 gap-2">
                  {AVAILABLE_AVATARS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setAvatar(emoji)}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl transition border cursor-pointer ${
                        avatar === emoji
                          ? "bg-indigo-50 border-indigo-500 scale-110 shadow-sm"
                          : "bg-slate-50 hover:bg-slate-100 border-slate-200"
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {saveStatus && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl font-medium animate-in fade-in duration-200">
                {saveStatus}
              </div>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-2 px-4 rounded-xl text-xs tracking-wide shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>

        {/* Civic Badges and Statistics */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-500" />
              Civic Badges & Milestones
            </h3>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex items-start gap-2.5">
                <span className="text-2xl">📋</span>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-700">Dispatcher</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">{currentUser.reportedCount} reported incidents</p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex items-start gap-2.5">
                <span className="text-2xl">🛡️</span>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-700">Validator</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">{currentUser.verifiedCount} verified hazards</p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex items-start gap-2.5">
                <span className="text-2xl">⚡</span>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-700">Active Hero</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Joined and ready to coordinate</p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex items-start gap-2.5">
                <span className="text-2xl">🏆</span>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-700">XP Tier {currentUser.level}</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Top responder tier achievement</p>
                </div>
              </div>
            </div>
          </div>

          {/* Map reset option for starting fresh */}
          <div className="border-t border-slate-150 pt-4 mt-6">
            <h4 className="text-xs font-bold text-slate-800">Dangerous Action Zone</h4>
            <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
              If you want to clear out any active report pins on the map completely and start with a fresh slate, use this button:
            </p>
            <button
              type="button"
              onClick={handleReset}
              disabled={isResetting}
              className="mt-3 w-full bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 py-1.5 px-3 rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isResetting ? "animate-spin" : ""}`} />
              Reset Database & Start Fresh
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
