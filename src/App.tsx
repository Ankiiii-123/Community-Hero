import React, { useState, useEffect } from "react";
import { Issue, UserProfile, Comment, Location } from "./types";
import NeighborhoodMap from "./components/NeighborhoodMap";
import Leaderboard from "./components/Leaderboard";
import AnalyticsDashboard from "./components/AnalyticsDashboard";
import IssueDetails from "./components/IssueDetails";
import UserProfileSection from "./components/UserProfileSection";
import AuthScreen from "./components/AuthScreen";
import ReportIssueForm from "./components/ReportIssueForm";
import {
  Map,
  BarChart3,
  Trophy,
  ShieldAlert,
  Search,
  Filter,
  Sparkles,
  MapPin,
  User,
  LogOut,
} from "lucide-react";

export default function App() {
  // State managers
  const [issues, setIssues] = useState<Issue[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [isPlacingPin, setIsPlacingPin] = useState(false);
  const [activeTab, setActiveTab] = useState<"map" | "dashboard" | "leaderboard" | "profile">("map");

  // Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Fetch initial data and check persistent login session
  useEffect(() => {
    async function fetchData() {
      try {
        const issuesRes = await fetch("/api/issues");
        const issuesData = await issuesRes.json();
        setIssues(issuesData);

        const usersRes = await fetch("/api/users");
        const usersData = await usersRes.json();
        setUsers(usersData);

        // Check for authenticated user in localStorage
        const savedUserJson = localStorage.getItem("hyperlocal_user");
        if (savedUserJson) {
          try {
            const savedUser = JSON.parse(savedUserJson);
            const verifiedUser = usersData.find((u: UserProfile) => u.id === savedUser.id);
            if (verifiedUser) {
              setCurrentUser(verifiedUser);
              return;
            }
          } catch (err) {
            console.error("Failed to parse saved user", err);
          }
        }
        
        // Default to null to force Login/Sign up
        setCurrentUser(null);
      } catch (error) {
        console.error("Failed to load initial server data", error);
      }
    }
    fetchData();
  }, []);

  const handleLoginSuccess = (user: UserProfile) => {
    localStorage.setItem("hyperlocal_user", JSON.stringify(user));
    setCurrentUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem("hyperlocal_user");
    setCurrentUser(null);
    setActiveTab("map");
  };

  const refreshUsers = async () => {
    try {
      const usersRes = await fetch("/api/users");
      const usersData = await usersRes.json();
      setUsers(usersData);
    } catch (e) {
      console.error("Failed to refresh users list", e);
    }
  };

  // Fetch comments when selected issue changes
  useEffect(() => {
    if (!selectedIssueId) {
      setComments([]);
      return;
    }

    async function fetchComments() {
      try {
        const res = await fetch(`/api/comments/${selectedIssueId}`);
        const data = await res.json();
        setComments(data);
      } catch (error) {
        console.error(`Failed to fetch comments for ${selectedIssueId}`, error);
      }
    }
    fetchComments();
  }, [selectedIssueId]);

  // Handle Switching Citizen Profiles
  const handleUserSwitch = (userId: string) => {
    const targetUser = users.find((u) => u.id === userId);
    if (targetUser) {
      setCurrentUser(targetUser);
      localStorage.setItem("hyperlocal_user", JSON.stringify(targetUser));
    }
  };

  // Upvote issue
  const handleUpvote = async (issueId: string) => {
    if (!currentUser) return;

    try {
      const res = await fetch(`/api/issues/${issueId}/upvote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error ${res.status}`);
      }

      const data = await res.json();

      if (data.error) {
        throw new Error(data.error);
      }

      // Update local issues list
      setIssues((prev) => prev.map((i) => (i.id === issueId ? data.issue : i)));
      // Update local users list
      setUsers(data.users);
      // Synchronize current user profile points
      const updatedMe = data.users.find((u: any) => u.id === currentUser.id);
      if (updatedMe) {
        setCurrentUser(updatedMe);
      }
    } catch (e: any) {
      console.error("Upvote failed", e);
      alert("Failed to upvote: " + e.message);
    }
  };

  // Citizen Verify/Validation
  const handleVerify = async (issueId: string, comment: string) => {
    if (!currentUser) return;

    try {
      const res = await fetch(`/api/issues/${issueId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          userName: currentUser.name,
          comment,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error ${res.status}`);
      }

      const data = await res.json();

      if (data.error) {
        throw new Error(data.error);
      }

      // Update lists
      setIssues((prev) => prev.map((i) => (i.id === issueId ? data.issue : i)));
      setUsers(data.users);

      const updatedMe = data.users.find((u: any) => u.id === currentUser.id);
      if (updatedMe) {
        setCurrentUser(updatedMe);
      }

      // Automatically add validation comment to comments log for high visibility
      const commentRes = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          issueId,
          userId: currentUser.id,
          userName: currentUser.name,
          userAvatar: currentUser.avatar,
          userRole: currentUser.role,
          text: `🛡️ Verified defect with comment: "${comment}"`,
        }),
      });

      if (commentRes.ok) {
        const commentData = await commentRes.json();
        setComments((prev) => [...prev, commentData.comment]);
      }
    } catch (e: any) {
      console.error("Verification failed", e);
      alert("Failed to verify concern: " + e.message);
    }
  };

  // Post civil comment
  const handleCommentAdd = async (issueId: string, text: string) => {
    if (!currentUser) return;

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          issueId,
          userId: currentUser.id,
          userName: currentUser.name,
          userAvatar: currentUser.avatar,
          userRole: currentUser.role,
          text,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error ${res.status}`);
      }

      const data = await res.json();

      setComments((prev) => [...prev, data.comment]);
      setUsers(data.users);

      const updatedMe = data.users.find((u: any) => u.id === currentUser.id);
      if (updatedMe) {
        setCurrentUser(updatedMe);
      }
    } catch (e: any) {
      console.error("Comment failed", e);
      alert("Failed to add comment: " + e.message);
    }
  };

  // Administrative / Municipal crew override simulator
  const handleStatusChange = async (issueId: string, status: Issue["status"], note: string) => {
    if (!currentUser) return;

    try {
      const res = await fetch(`/api/issues/${issueId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          note,
          actorName: currentUser.name,
        }),
      });
      const data = await res.json();

      setIssues((prev) => prev.map((i) => (i.id === issueId ? data.issue : i)));
      setUsers(data.users);

      const updatedMe = data.users.find((u: any) => u.id === currentUser.id);
      if (updatedMe) {
        setCurrentUser(updatedMe);
      }
    } catch (e) {
      console.error("Status override failed", e);
    }
  };

  // Handle profile customization saving
  const handleUpdateProfile = async (updatedData: { name: string; avatar: string }) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/users/${currentUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData),
      });
      const data = await res.json();
      if (data.user) {
        setCurrentUser(data.user);
        localStorage.setItem("hyperlocal_user", JSON.stringify(data.user));
        setUsers(data.users);
      }
    } catch (e) {
      console.error("Failed to update profile", e);
      throw e;
    }
  };

  // Reset/Clear all issues
  const handleResetDatabase = async () => {
    try {
      const res = await fetch("/api/issues/clear", {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        setIssues([]);
        setComments([]);
        setSelectedIssueId(null);
      }
    } catch (e) {
      console.error("Failed to clear reports", e);
      throw e;
    }
  };

  // Submit reported issue (with conditional server-side Gemini AI parsing)
  const handleReportSubmit = async (
    title: string,
    description: string,
    category: string,
    urgency: "Low" | "Medium" | "High" | "Critical",
    location: Location,
    imagePreset: string,
    useAI: boolean
  ) => {
    if (!currentUser) return;

    let aiAnalysis = null;

    if (useAI) {
      try {
        // Trigger Server-Side Gemini classification
        const aiRes = await fetch("/api/gemini/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, description }),
        });
        const aiData = await aiRes.json();

        if (aiData.error) {
          console.error("Gemini failed, fallback classification used.", aiData.error);
        } else {
          aiAnalysis = aiData;
          // Apply AI findings
          category = aiData.category;
          urgency = aiData.urgency;
        }
      } catch (e) {
        console.error("Gemini route fail, using client parameters", e);
      }
    }

    try {
      // POST report package
      const res = await fetch("/api/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category,
          urgency,
          location,
          reportedBy: currentUser.name,
          imagePreset,
          aiAnalysis,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error ${res.status}`);
      }

      const data = await res.json();

      setIssues((prev) => [data.issue, ...prev]);
      setUsers(data.users);

      const updatedMe = data.users.find((u: any) => u.id === currentUser.id);
      if (updatedMe) {
        setCurrentUser(updatedMe);
      }

      // Auto-select newly filed concern & highlight it
      setSelectedIssueId(data.issue.id);
      setSelectedLocation(null);
      setIsPlacingPin(false);

      // Flash feedback
      setActiveTab("map");
    } catch (e: any) {
      console.error("Report filing fail", e);
      alert("Failed to raise concern: " + e.message);
    }
  };

  // Handle map selection targeting
  const handleMapClick = (location: Location) => {
    setSelectedLocation(location);
    setSelectedIssueId(null);
    setIsPlacingPin(false);
  };

  // Search & Filter computation
  const filteredIssues = issues.filter((i) => {
    const matchesSearch =
      i.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.location.address.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === "All" || i.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const getUrgencyColor = (urgency: Issue["urgency"]) => {
    switch (urgency) {
      case "Critical":
        return "bg-rose-50 text-rose-600 border border-rose-200/60";
      case "High":
        return "bg-orange-50 text-orange-600 border border-orange-200/60";
      case "Medium":
        return "bg-amber-50 text-amber-700 border border-amber-200/60";
      case "Low":
        return "bg-emerald-50 text-emerald-600 border border-emerald-200/60";
    }
  };

  const getStatusBadge = (status: Issue["status"]) => {
    switch (status) {
      case "Reported":
        return "bg-amber-100 text-amber-800 border border-amber-200 font-bold";
      case "Verified":
        return "bg-orange-100 text-orange-800 border border-orange-200 font-bold";
      case "In Progress":
        return "bg-sky-100 text-sky-800 border border-sky-200 font-bold";
      case "Resolved":
        return "bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold";
    }
  };

  const selectedIssue = issues.find((i) => i.id === selectedIssueId) || null;

  if (!currentUser) {
    return (
      <AuthScreen
        onLoginSuccess={handleLoginSuccess}
        onRefreshUsers={refreshUsers}
      />
    );
  }

  return (
    <div className="bg-slate-50 text-slate-850 min-h-screen font-sans flex flex-col selection:bg-indigo-600 selection:text-white">
      {/* Premium Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-10 px-4 py-3 shadow-xs" id="header">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center text-xl shadow-sm">
              🛡️
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight text-slate-800 flex items-center gap-1.5 uppercase font-sans">
                Community Hero
              </h1>
              <p className="text-[10px] text-slate-400 font-mono tracking-wide mt-0.5">HYPERLOCAL CITIZEN RESOLUTION HUB</p>
            </div>
          </div>

          {/* Connected state indicators */}
          {currentUser && (
            <div className="flex items-center gap-4">
              <button
                onClick={() => setActiveTab("profile")}
                className="flex items-center gap-3 text-left focus:outline-none hover:opacity-90 group transition cursor-pointer"
                title="Click to view/edit profile settings"
                id="header-profile-btn"
              >
                <div className="text-right hidden sm:block">
                  <span className="text-sm font-extrabold text-slate-800 group-hover:text-indigo-600 transition block leading-tight">{currentUser.name.split(" - ")[0]}</span>
                  <span className="text-[10px] text-indigo-600 font-bold group-hover:text-indigo-500 transition font-mono block mt-0.5 uppercase tracking-wider">{currentUser.role}</span>
                </div>
                <div className="w-16 h-16 relative group-hover:shadow-sm transition shrink-0">
                  <div className="w-full h-full rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shadow-xs group-hover:border-indigo-400 transition">
                    {currentUser.avatar && (currentUser.avatar.length > 8 || currentUser.avatar.includes("/") || currentUser.avatar.includes(".")) ? (
                      <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <span className="text-3xl">{currentUser.avatar || "👤"}</span>
                    )}
                  </div>
                  <span className="absolute -bottom-1 -right-1 bg-amber-500 text-white font-mono font-bold text-[10px] px-2 py-0.5 rounded-full border border-white shadow-md z-10">
                    Lvl {currentUser.level}
                  </span>
                </div>
              </button>

              <button
                onClick={handleLogout}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 px-3.5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs border border-slate-200"
                title="Log Out of this session"
                id="logout-btn"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Log Out</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Grid Workspace */}
      <main className="max-w-7xl mx-auto p-4 w-full grid grid-cols-1 lg:grid-cols-12 gap-6 flex-grow">
        {/* Left Side: interactive map, analytics, leaderboard tabs */}
        <div className={`${activeTab === "map" ? "lg:col-span-7 xl:col-span-8" : "lg:col-span-12"} flex flex-col gap-6`}>
          
          {/* Navigation Tab Menu */}
          <div className="bg-slate-100 p-1 rounded-xl border border-slate-200 grid grid-cols-3 gap-1">
            <button
              onClick={() => setActiveTab("map")}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold tracking-wide transition cursor-pointer ${
                activeTab === "map"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-550 hover:text-slate-800"
              }`}
              id="tab-map"
            >
              <Map className="w-4 h-4" />
              <span className="hidden sm:inline">Concern Registry</span>
              <span className="inline sm:hidden">Registry</span>
            </button>
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold tracking-wide transition cursor-pointer ${
                activeTab === "dashboard"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-550 hover:text-slate-800"
              }`}
              id="tab-dashboard"
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Impact Analytics</span>
              <span className="inline sm:hidden">Stats</span>
            </button>
            <button
              onClick={() => setActiveTab("leaderboard")}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold tracking-wide transition cursor-pointer ${
                activeTab === "leaderboard"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-550 hover:text-slate-800"
              }`}
              id="tab-leaderboard"
            >
              <Trophy className="w-4 h-4" />
              <span className="hidden sm:inline">Hero Standings</span>
              <span className="inline sm:hidden">Heroes</span>
            </button>
          </div>

          {/* Dynamic Tab Body */}
          <div className="flex-grow">
            {activeTab === "map" && (
              <div className="space-y-6">
                {/* SVG Neighborhood Map */}
                <NeighborhoodMap
                  issues={issues}
                  selectedIssueId={selectedIssueId}
                  onSelectIssue={(id) => {
                    if (selectedIssueId === id) {
                      setSelectedIssueId(null);
                    } else {
                      setSelectedIssueId(id);
                      setSelectedLocation(null);
                    }
                  }}
                  onMapClick={handleMapClick}
                  isPlacingPin={isPlacingPin}
                  setIsPlacingPin={setIsPlacingPin}
                  selectedLocation={selectedLocation}
                  currentUser={currentUser}
                />

                {/* Search / Filter Utility Panel & Concerns List */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
                    <div>
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-amber-500" />
                        Local Concerns Registry ({filteredIssues.length})
                      </h3>
                      <p className="text-[11px] text-slate-500">Track and upvote ongoing municipal defects</p>
                    </div>

                    {/* Filter Dropdown */}
                    <div className="flex items-center gap-2 text-xs">
                      <Filter className="w-3.5 h-3.5 text-slate-400" />
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="bg-white border border-slate-200 text-slate-700 rounded-lg px-2 py-1 focus:outline-none focus:border-indigo-500 transition"
                      >
                        <option value="All">All Categories</option>
                        <option>Roads & Potholes</option>
                        <option>Water & Sanitation</option>
                        <option>Streetlights</option>
                        <option>Waste Management</option>
                        <option>Public Parks</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  {/* Search bar */}
                  <div className="relative mb-4">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search reports by title, description, or landmark address..."
                      className="w-full bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 transition"
                    />
                  </div>

                  {/* Concerns list scrollable container */}
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                    {filteredIssues.length > 0 ? (
                      filteredIssues.map((issue) => {
                        const isSelected = selectedIssueId === issue.id;
                        return (
                          <div
                            key={issue.id}
                            onClick={() => {
                              if (selectedIssueId === issue.id) {
                                setSelectedIssueId(null);
                              } else {
                                setSelectedIssueId(issue.id);
                                setSelectedLocation(null);
                              }
                            }}
                            className={`p-3.5 rounded-xl border text-left cursor-pointer transition ${
                              isSelected
                                ? "bg-indigo-50/50 border-indigo-500 shadow-xs"
                                : "bg-white border-slate-150 hover:border-slate-300 hover:bg-slate-50/20"
                            }`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${getUrgencyColor(issue.urgency)}`}>
                                {issue.urgency} Urgency
                              </span>
                              <span className={`text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded ${getStatusBadge(issue.status)}`}>
                                {issue.status}
                              </span>
                            </div>

                            <h4 className="text-xs font-bold text-slate-800 mt-2">{issue.title}</h4>
                            <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{issue.description}</p>
                            
                            <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono mt-3 border-t border-slate-100 pt-2">
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-slate-400" /> {issue.location.address}
                              </span>
                              <div className="flex gap-2">
                                <span>👍 {issue.upvotes} Upvotes</span>
                                <span>🛡️ {issue.verifications?.length || 0} Verifications</span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-8 text-xs text-slate-600 font-mono">
                        No concerns found matching criteria. Pin one above to populate the map!
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "dashboard" && <AnalyticsDashboard issues={issues} />}

            {activeTab === "leaderboard" && currentUser && (
              <Leaderboard users={users} currentUser={currentUser} onUserSwitch={handleUserSwitch} issues={issues} />
            )}

            {activeTab === "profile" && currentUser && (
              <UserProfileSection
                currentUser={currentUser}
                allUsers={users}
                issues={issues}
                onUpdateProfile={handleUpdateProfile}
                onResetDatabase={handleResetDatabase}
              />
            )}
          </div>
        </div>

        {/* Right Side: details panel */}
        {activeTab === "map" && (
          <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-4">

            {/* Dynamic Details container */}
            <div className="flex-grow">
              {selectedIssueId && selectedIssue ? (
                currentUser && (
                  <IssueDetails
                    issue={selectedIssue}
                    comments={comments}
                    currentUser={currentUser}
                    onUpvote={handleUpvote}
                    onVerify={handleVerify}
                    onCommentAdd={handleCommentAdd}
                    onStatusChange={handleStatusChange}
                    onClose={() => setSelectedIssueId(null)}
                  />
                )
              ) : selectedLocation ? (
                currentUser && (
                  <ReportIssueForm
                    onReportSubmit={handleReportSubmit}
                    selectedLocation={selectedLocation}
                    setIsPlacingPin={setIsPlacingPin}
                    isPlacingPin={isPlacingPin}
                    currentUser={currentUser}
                    onCancel={() => setSelectedLocation(null)}
                  />
                )
              ) : (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm h-full flex flex-col items-center justify-center text-slate-500">
                  <MapPin className="w-12 h-12 text-slate-300 animate-pulse mb-3" />
                  <h3 className="font-bold text-slate-800">No Incident Selected</h3>
                  <p className="text-xs mt-1.5 max-w-xs leading-relaxed text-slate-500">
                    Select any marked place on the map tab or click on the side list to view public discussions, verification statuses, and detailed resolutions.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
