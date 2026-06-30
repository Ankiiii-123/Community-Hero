import React, { useState } from "react";
import { UserProfile, Issue } from "../types";
import { Award, ShieldAlert, CheckCircle, UserCheck, Trophy, Sparkles } from "lucide-react";

interface LeaderboardProps {
  users: UserProfile[];
  currentUser: UserProfile;
  onUserSwitch: (userId: string) => void;
  issues?: Issue[];
}

export default function Leaderboard({ users, currentUser, onUserSwitch, issues = [] }: LeaderboardProps) {
  // Sort users by XP descending
  const sortedUsers = [...users].sort((a, b) => b.xp - a.xp);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm" id="leaderboard-panel">
      {/* Active User Switcher */}
      <div className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-150">
        <div className="flex items-center gap-2 mb-3">
          <UserCheck className="w-4.5 h-4.5 text-indigo-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Active Citizen Identity</h3>
        </div>
        
        <div className="grid grid-cols-3 gap-2">
          {users.map((u) => {
            const isActive = u.id === currentUser.id;
            return (
              <button
                key={u.id}
                onClick={() => onUserSwitch(u.id)}
                className={`flex flex-col items-center justify-center p-2.5 rounded-lg border text-center transition ${
                  isActive
                    ? "bg-indigo-50 border-indigo-200 text-indigo-700 font-semibold"
                    : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 shadow-sm"
                }`}
                id={`btn-user-${u.id}`}
              >
                <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-slate-50 border border-slate-150 mb-1">
                  {u.avatar.startsWith("http") || u.avatar.startsWith("data:image") ? (
                    <img src={u.avatar} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="text-lg">{u.avatar}</span>
                  )}
                </div>
                <span className="text-[10px] font-bold truncate w-full">{u.name.split(" - ")[0]}</span>
                <span className="text-[9px] text-slate-400 truncate w-full mt-0.5">{u.role}</span>
              </button>
            );
          })}
        </div>

        {/* Current User Card Detailed */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-150 pt-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center bg-white border border-slate-200 shadow-xs">
              {currentUser.avatar.startsWith("http") || currentUser.avatar.startsWith("data:image") ? (
                <img src={currentUser.avatar} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <span className="text-2xl">{currentUser.avatar}</span>
              )}
            </div>
            <div>
              <div className="font-bold text-slate-800 flex items-center gap-1">
                {currentUser.name}
                <span className="bg-indigo-100 text-indigo-700 text-[8px] font-bold px-1.5 py-0.2 rounded-full border border-indigo-200/50">
                  Lvl {currentUser.level}
                </span>
              </div>
              <p className="text-[10px] text-slate-500">{currentUser.role}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono font-bold text-amber-600 flex items-center gap-0.5 justify-end">
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-500" />
              {currentUser.xp} XP
            </div>
            <p className="text-[9px] text-slate-400">to Level {currentUser.level + 1}</p>
          </div>
        </div>
      </div>

      {/* Leaderboard Rankings */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-4.5 h-4.5 text-amber-500" />
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Community Hero Leaderboard</h3>
        </div>

        <div className="space-y-2">
          {sortedUsers.map((u, index) => {
            const isCurrentUser = u.id === currentUser.id;
            const rank = index + 1;

            return (
              <div
                key={u.id}
                onClick={() => setSelectedUser(u)}
                className={`flex items-center justify-between p-3 rounded-xl border transition cursor-pointer hover:border-indigo-200 hover:shadow-xs hover:bg-slate-50 ${
                  isCurrentUser
                    ? "bg-indigo-50/50 border-indigo-100 shadow-sm"
                    : "bg-white border-slate-100"
                }`}
                title="Click to view Hero Profile & Location"
              >
                <div className="flex items-center gap-3">
                  {/* Rank Badge */}
                  <div className="w-5 h-5 flex items-center justify-center rounded-full font-mono font-bold text-xs">
                    {rank === 1 ? (
                      <span className="text-lg">🥇</span>
                    ) : rank === 2 ? (
                      <span className="text-lg">🥈</span>
                    ) : rank === 3 ? (
                      <span className="text-lg">🥉</span>
                    ) : (
                      <span className="text-slate-400">{rank}</span>
                    )}
                  </div>

                  {/* Avatar & User Details */}
                  <div className="w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center bg-slate-100 border border-slate-150 shrink-0">
                    {u.avatar.startsWith("http") || u.avatar.startsWith("data:image") ? (
                      <img src={u.avatar} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <span className="text-xl">{u.avatar}</span>
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1">
                      {u.name.split(" - ")[0]}
                      {isCurrentUser && (
                        <span className="text-[8px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded text-[8px] uppercase tracking-wider border border-slate-200">
                          You
                        </span>
                      )}
                    </h4>
                    <p className="text-[10px] text-slate-500 font-mono flex items-center gap-2.5">
                      <span className="flex items-center gap-0.5">
                        <Award className="w-3 h-3 text-indigo-600" /> {u.role}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Score & Achievements summary */}
                <div className="text-right">
                  <div className="font-mono font-bold text-xs text-slate-700">{u.xp} XP</div>
                  <div className="flex gap-1.5 justify-end text-[9px] text-slate-400 mt-0.5 font-mono">
                    <span className="flex items-center gap-0.5" title="Issues Reported">
                      <ShieldAlert className="w-2.5 h-2.5 text-amber-500" /> {u.reportedCount}
                    </span>
                    <span className="flex items-center gap-0.5" title="Issues Verified">
                      <CheckCircle className="w-2.5 h-2.5 text-sky-500" /> {u.verifiedCount}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hero Dossier Modal */}
      {selectedUser && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-200" 
          onClick={() => setSelectedUser(null)}
        >
          <div 
            className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-xl border border-slate-150 flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-indigo-600 text-white p-5 relative shrink-0">
              <button 
                onClick={() => setSelectedUser(null)}
                className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-full transition text-xs font-bold w-7 h-7 flex items-center justify-center"
              >
                ✕
              </button>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center text-4xl shadow-inner border border-white/20 shrink-0">
                  {selectedUser.avatar.startsWith("http") || selectedUser.avatar.startsWith("data:image") ? (
                    <img src={selectedUser.avatar} alt="" className="w-full h-full object-cover rounded-2xl" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="text-3xl">{selectedUser.avatar}</span>
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-extrabold flex items-center gap-2">
                    {selectedUser.name.split(" - ")[0]}
                    <span className="bg-white/20 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border border-white/10">
                      Lvl {selectedUser.level}
                    </span>
                  </h3>
                  <p className="text-xs text-indigo-100 font-medium mt-0.5">{selectedUser.role}</p>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 overflow-y-auto flex-grow">
              {/* Location Card */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-150">
                <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2.5">Registered Location (India Focus)</h4>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-white p-2.5 rounded-lg border border-slate-150 shadow-2xs">
                    <span className="text-[10px] text-slate-400 font-semibold block uppercase">State</span>
                    <span className="text-xs font-bold text-slate-800 block mt-1 truncate">{selectedUser.state || "Uttarakhand"}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-lg border border-slate-150 shadow-2xs">
                    <span className="text-[10px] text-slate-400 font-semibold block uppercase">District</span>
                    <span className="text-xs font-bold text-slate-800 block mt-1 truncate">{selectedUser.district || "Dehradun"}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-lg border border-slate-150 shadow-2xs">
                    <span className="text-[10px] text-slate-400 font-semibold block uppercase">City</span>
                    <span className="text-xs font-bold text-slate-800 block mt-1 truncate">{selectedUser.city || "Dehradun"}</span>
                  </div>
                </div>
              </div>

              {/* Stats Card */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                  <div className="font-mono text-lg font-bold text-slate-800">{selectedUser.xp}</div>
                  <div className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Total XP</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                  <div className="font-mono text-lg font-bold text-amber-600 flex items-center justify-center gap-0.5">
                    <ShieldAlert className="w-4 h-4 text-amber-500 animate-pulse" />
                    {selectedUser.reportedCount}
                  </div>
                  <div className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Reported</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                  <div className="font-mono text-lg font-bold text-sky-600 flex items-center justify-center gap-0.5">
                    <CheckCircle className="w-4 h-4 text-sky-500" />
                    {selectedUser.verifiedCount}
                  </div>
                  <div className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Verified</div>
                </div>
              </div>

              {/* Reported Issues Section */}
              <div>
                <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-3">
                  Issues Reported by this Hero ({
                    issues.filter(issue => {
                      const issueAuthor = issue.reportedBy?.toLowerCase().trim() || "";
                      const uName = selectedUser?.name?.toLowerCase().trim() || "";
                      return uName.includes(issueAuthor) || issueAuthor.includes(uName);
                    }).length
                  })
                </h4>
                {
                  (() => {
                    const userIssues = issues.filter(issue => {
                      const issueAuthor = issue.reportedBy?.toLowerCase().trim() || "";
                      const uName = selectedUser?.name?.toLowerCase().trim() || "";
                      return uName.includes(issueAuthor) || issueAuthor.includes(uName);
                    });

                    if (userIssues.length === 0) {
                      return (
                        <div className="text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                          <p className="text-xs text-slate-400 font-medium">This hero is actively patrolling! No public defects reported yet.</p>
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-2 max-h-[25vh] overflow-y-auto pr-1">
                        {userIssues.map((issue) => (
                          <div key={issue.id} className="p-3 bg-white rounded-xl border border-slate-150 shadow-3xs flex items-center justify-between">
                            <div className="min-w-0 flex-grow pr-3">
                              <h5 className="text-xs font-bold text-slate-800 truncate">{issue.title}</h5>
                              <div className="flex items-center gap-2 mt-1 min-w-0">
                                <span className="text-[9px] text-slate-400 font-semibold truncate shrink-0">{issue.category}</span>
                                <span className="w-1 h-1 rounded-full bg-slate-300 shrink-0"></span>
                                <span className="text-[9px] font-mono text-slate-400 shrink-0">{new Date(issue.reportedAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                                issue.status === "Resolved" 
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                                  : issue.status === "In Progress"
                                  ? "bg-amber-50 text-amber-700 border-amber-100"
                                  : "bg-red-50 text-red-700 border-red-100"
                              }`}>
                                {issue.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()
                }
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 p-4 border-t border-slate-150 flex justify-end shrink-0">
              <button 
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-xs"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
