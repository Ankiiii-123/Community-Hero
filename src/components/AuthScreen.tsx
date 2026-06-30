import React, { useState, useRef } from "react";
import { UserProfile } from "../types";
import { ShieldAlert, Sparkles, LogIn, UserPlus, Upload, X } from "lucide-react";

interface AuthScreenProps {
  onLoginSuccess: (user: UserProfile) => void;
  onRefreshUsers: () => Promise<void>;
}

const AVAILABLE_AVATARS = ["👩‍💻", "👨‍💻", "🌱", "🕵️‍♀️", "🦸‍♀️", "🦸‍♂️", "👨‍🚒", "👮‍♀️", "👷‍♀️", "🧠", "🦁", "🌟"];

export default function AuthScreen({ onLoginSuccess, onRefreshUsers }: AuthScreenProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("👩‍💻");
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDemoSignIn = async (userKey: "ankita" | "elena" | "sarah") => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: userKey, password: "password" }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to sign in as demo user");
      }
      onLoginSuccess(data.user);
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMsg("Please enter both username and password.");
      return;
    }
    if (isSignUp) {
      if (!name.trim()) {
        setErrorMsg("Please enter your full name.");
        return;
      }
      if (!state.trim()) {
        setErrorMsg("Please enter your State (e.g. Uttarakhand, Maharashtra).");
        return;
      }
      if (!district.trim()) {
        setErrorMsg("Please enter your District (e.g. Dehradun, Pune).");
        return;
      }
      if (!city.trim()) {
        setErrorMsg("Please enter your City/Town (e.g. Dehradun, Pune).");
        return;
      }
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const endpoint = isSignUp ? "/api/auth/signup" : "/api/auth/login";
      const payload = isSignUp 
        ? { username, password, name, avatar, state: state.trim(), district: district.trim(), city: city.trim() }
        : { username, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Authentication failed.");
      }

      await onRefreshUsers();
      onLoginSuccess(data.user);
    } catch (err: any) {
      setErrorMsg(err.message || "Invalid credentials. Try again.");
    } finally {
      setLoading(false);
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

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Only image files are allowed as custom profile photos.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg("Custom photo must be less than 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setAvatar(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 md:p-8" id="auth-screen">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xl flex flex-col transition-all">
        
        {/* Aesthetic Branding Header */}
        <div className="p-8 bg-gradient-to-tr from-indigo-600 via-indigo-600 to-sky-500 text-white relative">
          <div className="absolute top-4 right-4 opacity-15">
            <ShieldAlert className="w-24 h-24 stroke-1" />
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-2xl shadow-inner mb-4">
            🛡️
          </div>
          <h2 className="text-xl font-extrabold tracking-tight">Community Hero Portal</h2>
          <p className="text-xs text-indigo-100 mt-1 font-mono tracking-wide">
            HYPERLOCAL PROBLEM SOLVING & MUNICIPAL DISPATCH
          </p>
        </div>

        {/* Dynamic Auth Body */}
        <div className="p-8 flex-grow">
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-semibold mb-5 animate-in fade-in flex items-center gap-2">
              <span className="text-sm">⚠️</span>
              <div>{errorMsg}</div>
            </div>
          )}

          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 mb-6">
            <button
              onClick={() => {
                setIsSignUp(false);
                setErrorMsg("");
              }}
              className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                !isSignUp
                  ? "bg-white text-slate-800 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span className="flex items-center justify-center gap-1.5">
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </span>
            </button>
            <button
              onClick={() => {
                setIsSignUp(true);
                setErrorMsg("");
              }}
              className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                isSignUp
                  ? "bg-white text-slate-800 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span className="flex items-center justify-center gap-1.5">
                <UserPlus className="w-3.5 h-3.5" />
                Create Account
              </span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Full Name / Call Sign
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Rachel - Transit Hero"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-250 focus:border-indigo-500 focus:bg-white text-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-medium outline-none transition"
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                      State
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Uttarakhand"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-250 focus:border-indigo-500 focus:bg-white text-slate-800 rounded-xl px-3 py-2.5 text-xs font-medium outline-none transition"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                      District
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Dehradun"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-250 focus:border-indigo-500 focus:bg-white text-slate-800 rounded-xl px-3 py-2.5 text-xs font-medium outline-none transition"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                      City / Town
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Dehradun"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-250 focus:border-indigo-500 focus:bg-white text-slate-800 rounded-xl px-3 py-2.5 text-xs font-medium outline-none transition"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Username
              </label>
              <input
                type="text"
                placeholder="Enter unique username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-50 border border-slate-250 focus:border-indigo-500 focus:bg-white text-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-medium outline-none transition"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-250 focus:border-indigo-500 focus:bg-white text-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-medium outline-none transition"
                required
              />
            </div>

            {isSignUp && (
              <div className="pt-2">
                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Avatar Selection
                </span>
                
                {/* Dynamic Photo/Emoji Selector */}
                <div className="grid grid-cols-1 gap-3.5 bg-slate-50 border border-slate-200 rounded-2xl p-4.5">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden shadow-xs relative group">
                      {avatar.length > 8 || avatar.includes("/") || avatar.includes(".") ? (
                        <>
                          <img src={avatar} alt="custom" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setAvatar("👩‍💻")}
                            className="absolute inset-0 bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <span className="text-3xl">{avatar}</span>
                      )}
                    </div>

                    <div className="flex-grow">
                      <div
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        className={`border border-dashed rounded-xl p-3 text-center transition cursor-pointer ${
                          dragActive
                            ? "border-indigo-500 bg-indigo-50/50"
                            : "border-slate-250 hover:border-slate-400 bg-white"
                        }`}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload className="w-4 h-4 text-slate-400 mx-auto mb-1.5" />
                        <span className="block text-[10px] text-slate-500 font-bold">
                          Drag & drop or <span className="text-indigo-600">browse</span> custom photo
                        </span>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Emoji preset list */}
                  <div className="border-t border-slate-200/60 pt-3">
                    <span className="block text-[9px] text-slate-400 font-mono tracking-wider uppercase mb-2">
                      Or select a standard citizen preset
                    </span>
                    <div className="grid grid-cols-6 gap-1.5">
                      {AVAILABLE_AVATARS.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setAvatar(emoji)}
                          className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg transition border cursor-pointer ${
                            avatar === emoji
                              ? "bg-indigo-50 border-indigo-500 scale-110 shadow-xs"
                              : "bg-white hover:bg-slate-100 border-slate-200"
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-xs font-bold tracking-wider uppercase py-3 px-4 rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-indigo-200 animate-pulse" />
                  {isSignUp ? "Sign Up & Begin Service" : "Access Citizen Dashboard"}
                </>
              )}
            </button>
          </form>

          {/* Seeded Demo Login Box */}
          <div className="mt-8 pt-6 border-t border-slate-150">
            <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest font-mono mb-3.5 text-center">
              🛡️ Quick-Login Presets (Pre-Seeded)
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleDemoSignIn("ankita")}
                disabled={loading}
                className="bg-slate-50 hover:bg-slate-100 hover:border-slate-300 border border-slate-200 p-2.5 rounded-xl transition text-center cursor-pointer flex flex-col items-center justify-center"
              >
                <span className="text-xl mb-1">👩‍💻</span>
                <span className="text-[10px] font-bold text-slate-700 block truncate w-full">Ankita</span>
                <span className="text-[8px] text-slate-400 font-mono">Inspector</span>
              </button>
              
              <button
                type="button"
                onClick={() => handleDemoSignIn("elena")}
                disabled={loading}
                className="bg-slate-50 hover:bg-slate-100 hover:border-slate-300 border border-slate-200 p-2.5 rounded-xl transition text-center cursor-pointer flex flex-col items-center justify-center"
              >
                <span className="text-xl mb-1">🌱</span>
                <span className="text-[10px] font-bold text-slate-700 block truncate w-full">Elena</span>
                <span className="text-[8px] text-slate-400 font-mono">Eco-Watch</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoSignIn("sarah")}
                disabled={loading}
                className="bg-slate-50 hover:bg-slate-100 hover:border-slate-300 border border-slate-200 p-2.5 rounded-xl transition text-center cursor-pointer flex flex-col items-center justify-center"
              >
                <span className="text-xl mb-1">🕵️‍♀️</span>
                <span className="text-[10px] font-bold text-slate-700 block truncate w-full">Sarah</span>
                <span className="text-[8px] text-slate-400 font-mono">Advocate</span>
              </button>
            </div>
            <p className="text-[9px] text-slate-400 leading-normal text-center mt-3 font-mono">
              Demo passwords are set to "password" for swift developer verification.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
