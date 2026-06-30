import React, { useState } from "react";
import { Issue, Comment, UserProfile } from "../types";
import {
  MapPin,
  Clock,
  ThumbsUp,
  Award,
  CheckCircle2,
  Sparkles,
  Clipboard,
  MessageSquare,
  AlertTriangle,
  PlayCircle,
  TrendingUp,
} from "lucide-react";

interface IssueDetailsProps {
  issue: Issue | null;
  comments: Comment[];
  currentUser: UserProfile;
  onUpvote: (issueId: string) => void;
  onVerify: (issueId: string, comment: string) => void;
  onCommentAdd: (issueId: string, text: string) => void;
  onStatusChange: (issueId: string, status: Issue["status"], note: string) => void;
  onClose: () => void;
}

export default function IssueDetails({
  issue,
  comments,
  currentUser,
  onUpvote,
  onVerify,
  onCommentAdd,
  onStatusChange,
  onClose,
}: IssueDetailsProps) {
  const [verifyComment, setVerifyComment] = useState("");
  const [newCommentText, setNewCommentText] = useState("");
  const [copied, setCopied] = useState(false);
  const [showAdminControls, setShowAdminControls] = useState(true);

  if (!issue) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm h-full flex flex-col items-center justify-center text-slate-500">
        <MapPin className="w-12 h-12 text-slate-350 animate-pulse mb-3" />
        <h3 className="font-bold text-slate-800">No Incident Selected</h3>
        <p className="text-xs mt-1 max-w-xs leading-relaxed text-slate-500">
          Select an issue pin on the map or click on the side incident list to view detailed community timelines, AI dispatches, and public discussion.
        </p>
      </div>
    );
  }

  // Check if user has already upvoted this
  const hasUpvoted = issue.upvotedBy?.includes(currentUser.id) || false;

  const handleCopyDispatch = () => {
    if (!issue.aiAnalysis?.officialDispatchDraft) return;
    navigator.clipboard.writeText(issue.aiAnalysis.officialDispatchDraft);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyComment.trim()) return;
    onVerify(issue.id, verifyComment);
    setVerifyComment("");
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    onCommentAdd(issue.id, newCommentText);
    setNewCommentText("");
  };

  // Preset Visual Rendering Helpers
  const getPresetVisual = (preset: string) => {
    switch (preset) {
      case "pothole":
        return { emoji: "🚧", bg: "from-amber-50 to-white", label: "Road Damage" };
      case "leak":
        return { emoji: "💧", bg: "from-blue-50 to-white", label: "Water Hazard" };
      case "streetlight":
        return { emoji: "💡", bg: "from-yellow-50 to-white", label: "Power Defect" };
      case "waste":
        return { emoji: "🗑️", bg: "from-rose-50 to-white", label: "Sanitation Outage" };
      case "park":
        return { emoji: "🌳", bg: "from-emerald-50 to-white", label: "Parks Defect" };
      default:
        return { emoji: "⚠️", bg: "from-slate-50 to-white", label: "Community Hazard" };
    }
  };

  const visual = getPresetVisual(issue.imagePreset);

  const getStatusStepClass = (step: string, currentStatus: string) => {
    const order = ["Reported", "Verified", "In Progress", "Resolved"];
    const stepIdx = order.indexOf(step);
    const currIdx = order.indexOf(currentStatus);

    if (currIdx >= stepIdx) {
      if (step === "Resolved") return "bg-emerald-500 border-emerald-400 text-white";
      if (step === "In Progress") return "bg-sky-500 border-sky-400 text-white";
      return "bg-amber-500 border-amber-400 text-white";
    }
    return "bg-slate-100 border-slate-200 text-slate-400";
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm animate-in fade-in duration-200" id="issue-details-panel">
      {/* Visual Header card */}
      <div className={`p-6 bg-gradient-to-b ${visual.bg} border-b border-slate-100 relative`}>

        <span className="bg-white/80 border border-slate-150 text-[9px] font-mono uppercase tracking-widest text-slate-600 px-2 py-0.5 rounded-full">
          {visual.label}
        </span>

        <div className="flex gap-4 items-start mt-4">
          <div className="w-14 h-14 shrink-0 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-3xl shadow-xs">
            {visual.emoji}
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">{issue.title}</h3>
            <p className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1 font-mono">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              {issue.location.address}
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${
                issue.urgency === "Critical" ? "bg-rose-50 border border-rose-200 text-rose-600" :
                issue.urgency === "High" ? "bg-orange-50 border border-orange-200 text-orange-600" :
                issue.urgency === "Medium" ? "bg-amber-50 border border-amber-200 text-amber-700" :
                "bg-emerald-50 border border-emerald-200 text-emerald-600"
              }`}>
                ⚠️ {issue.urgency} Urgency
              </span>
              <span className="bg-white border border-slate-150 text-[9px] text-slate-500 px-2 py-0.5 rounded-md font-mono">
                🔑 {issue.id}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* Description & Metadata */}
        <div>
          <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
            {issue.description}
          </p>
          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mt-3">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" /> Reported {new Date(issue.reportedAt).toLocaleDateString()}
            </span>
            <span>By: <strong className="text-slate-600">{issue.reportedBy}</strong></span>
          </div>
        </div>

        {/* Upvote & Endorsement Core */}
        <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-150 rounded-xl">
          <div>
            <h4 className="text-xs font-bold text-slate-800">Community Support</h4>
            <p className="text-[10px] text-slate-500 mt-0.5">Endorse this report to draw municipal attention</p>
          </div>
          <button
            onClick={() => onUpvote(issue.id)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition border cursor-pointer ${
              hasUpvoted
                ? "bg-indigo-600 text-white border-indigo-500 shadow-sm"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-xs"
            }`}
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${hasUpvoted ? "fill-white text-white" : ""}`} />
            <span>{issue.upvotes} Upvotes</span>
          </button>
        </div>

        {/* Dynamic Progress Timeline */}
        <div>
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">Defect Resolution Timeline</h4>
          <div className="grid grid-cols-4 gap-2 relative">
            {/* Horizontal timeline connector */}
            <div className="absolute top-2.5 left-4 right-4 h-0.5 bg-slate-100 -z-10"></div>
            
            {["Reported", "Verified", "In Progress", "Resolved"].map((step) => {
              const order = ["Reported", "Verified", "In Progress", "Resolved"];
              const isCurrent = issue.status === step;
              const isFinished = order.indexOf(issue.status) >= order.indexOf(step);
              
              return (
                <div key={step} className="flex flex-col items-center text-center">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center font-mono text-[9px] font-bold ${getStatusStepClass(step, issue.status)}`}>
                    {isFinished ? "✓" : ""}
                  </div>
                  <span className={`text-[9px] font-bold mt-1.5 ${isCurrent ? "text-indigo-600" : isFinished ? "text-slate-600" : "text-slate-400"}`}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Timeline History log notes */}
          <div className="mt-4 bg-slate-50 rounded-xl p-3 border border-slate-150 space-y-2.5">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-1.5">Dispatch Logs</p>
            {issue.history.map((evt, idx) => (
              <div key={idx} className="flex items-start gap-2 text-[11px] border-l border-slate-200 pl-2.5">
                <div className="shrink-0 text-slate-400 mt-0.5">⏱️</div>
                <div>
                  <p className="font-bold text-slate-700">{evt.label}</p>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">{evt.note}</p>
                  <span className="text-[9px] text-slate-400 font-mono mt-1 block">
                    {new Date(evt.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Municipal Dispatch Generated Panel */}
        {issue.aiAnalysis && (
          <div className="p-4 bg-gradient-to-br from-indigo-50/50 to-indigo-50/20 border border-indigo-100 rounded-xl space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
                <h4 className="text-xs font-bold text-slate-800">Gemini Dispatch Insights</h4>
              </div>
              <span className="bg-indigo-105 border border-indigo-200/50 text-[8px] uppercase tracking-wider text-indigo-750 font-bold px-2 py-0.5 rounded-md font-mono">
                Auto Generated
              </span>
            </div>

            {/* AI Tags */}
            <div className="flex flex-wrap gap-1">
              {issue.aiAnalysis.tags.map((tag) => (
                <span key={tag} className="text-[9px] font-mono text-indigo-650 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                  #{tag}
                </span>
              ))}
            </div>

            {/* AI Reasoning Text */}
            <p className="text-[11px] text-slate-600 leading-relaxed italic border-l-2 border-indigo-200 pl-2.5">
              "{issue.aiAnalysis.reasoning}"
            </p>

            <div className="bg-white p-2.5 rounded-lg border border-slate-150">
              <span className="text-[9px] font-mono font-bold text-emerald-600 uppercase">Immediate Safety Advice:</span>
              <p className="text-[11px] text-slate-500 mt-0.5">{issue.aiAnalysis.suggestedAction}</p>
            </div>

            {/* Copyable Dispatch Draft Email */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-500">
                <span>Formal Municipal Email Draft</span>
                <button
                  onClick={handleCopyDispatch}
                  className="flex items-center gap-1 px-2 py-0.5 rounded bg-white hover:bg-slate-50 text-slate-700 transition text-[9px] border border-slate-200 shadow-xs cursor-pointer"
                >
                  <Clipboard className="w-3 h-3" />
                  {copied ? "Copied!" : "Copy Draft"}
                </button>
              </div>
              <textarea
                readOnly
                value={issue.aiAnalysis.officialDispatchDraft}
                rows={4}
                className="w-full bg-white border border-slate-200 text-[10px] font-mono text-slate-500 rounded-lg p-2.5 focus:outline-none scrollbar-thin"
              />
            </div>
          </div>
        )}

        {/* Citizen Verification Panel (Verification logs & Assist Verification Form) */}
        <div className="space-y-4">
          <div className="border-t border-slate-150 pt-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Community Verifications</span>
              <span className="bg-sky-50 border border-sky-105 text-[9px] text-sky-600 font-mono px-2 py-0.5 rounded-md">
                XP Boost Available
              </span>
            </h4>
            <p className="text-[11px] text-slate-500 mb-3">
              Citizens are verifying this defect on-the-ground. Verify this concern to advance reported status.
            </p>

            {/* Verification commentaries list */}
            {issue.verifications && issue.verifications.length > 0 ? (
              <div className="space-y-2 mb-4">
                {issue.verifications.map((v, i) => (
                  <div key={i} className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex items-start gap-2.5">
                    <span className="text-lg">🛡️</span>
                    <div>
                      <p className="text-[10px] font-bold text-slate-700">
                        {v.userName}
                        <span className="text-[8px] font-normal text-slate-400 ml-1.5 font-mono">
                          {new Date(v.timestamp).toLocaleDateString()}
                        </span>
                      </p>
                      <p className="text-xs text-slate-505 mt-1">{v.comment}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[10px] text-slate-400 italic mb-4">No on-the-ground verifications submitted yet.</p>
            )}

            {/* Verification Form */}
            <form onSubmit={handleVerifySubmit} className="flex gap-2">
              <input
                type="text"
                required
                value={verifyComment}
                onChange={(e) => setVerifyComment(e.target.value)}
                placeholder="Submit on-the-ground validation comment (e.g., Water is still spraying today)"
                className="flex-grow bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 transition"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 rounded-lg text-xs font-bold transition flex items-center gap-1 whitespace-nowrap shadow-xs cursor-pointer"
                id="btn-verify-submit"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Verify (+30 XP)</span>
              </button>
            </form>
          </div>
        </div>

        {/* Public comments discussion board */}
        <div className="border-t border-slate-150 pt-4 space-y-3">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-slate-500" />
            Public Discussion Board ({comments.length})
          </h4>

          {/* Comments List */}
          {comments.length > 0 ? (
            <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
              {comments.map((comment) => (
                <div key={comment.id} className="bg-slate-50/50 border border-slate-100 rounded-xl p-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center bg-slate-100 border border-slate-150 shrink-0">
                        {comment.userAvatar.startsWith("http") || comment.userAvatar.startsWith("data:image") ? (
                          <img src={comment.userAvatar} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <span className="text-sm">{comment.userAvatar}</span>
                        )}
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-800 flex items-center gap-1.5">
                          {comment.userName}
                          <span className="bg-slate-100 text-slate-500 text-[8px] px-1.5 py-0.1 rounded border border-slate-200 font-mono">
                            {comment.userRole}
                          </span>
                        </p>
                        <span className="text-[8px] text-slate-400 font-mono">
                          {new Date(comment.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{comment.text}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[10px] text-slate-400 italic">No comments filed. Start a civil community discussion.</p>
          )}

          {/* Add comment Form */}
          <form onSubmit={handleCommentSubmit} className="flex gap-2 border-t border-slate-150 pt-2.5">
            <input
              type="text"
              required
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              placeholder="Post a civic update or query..."
              className="flex-grow bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 transition"
            />
            <button
              type="submit"
              className="bg-slate-50 hover:bg-slate-100 text-slate-700 px-4 rounded-lg text-xs font-bold transition flex items-center gap-1 border border-slate-200 cursor-pointer shadow-xs"
              id="btn-comment-submit"
            >
              Post (+10 XP)
            </button>
          </form>
        </div>

        {/* Administrative simulation panel */}
        <div className="border-t border-slate-150 pt-4">
          <button
            type="button"
            onClick={() => setShowAdminControls(!showAdminControls)}
            className="flex items-center justify-between w-full text-slate-500 text-xs font-bold uppercase tracking-wider hover:text-slate-800 transition cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <PlayCircle className="w-4 h-4 text-amber-600 animate-pulse" />
              Municipal Simulation Console
            </span>
            <span>{showAdminControls ? "Hide" : "Show"}</span>
          </button>

          {showAdminControls && (
            <div className="mt-3 bg-slate-55 border border-dashed border-slate-200 rounded-xl p-3.5 space-y-3 animate-in slide-in-from-top-2 duration-150">
              <p className="text-[10px] text-slate-500 leading-relaxed">
                As a simulation administrator, you can directly control municipal repair schedules to see how indicators update!
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onStatusChange(issue.id, "In Progress", "City inspector dispatched a patch repair vehicle crew.")}
                  disabled={issue.status === "In Progress" || issue.status === "Resolved"}
                  className="flex-1 bg-sky-50 hover:bg-sky-100 text-sky-650 disabled:opacity-40 disabled:hover:bg-sky-50 border border-sky-200 py-2 px-2.5 rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  Mark In Progress
                </button>
                <button
                  type="button"
                  onClick={() => onStatusChange(issue.id, "Resolved", "Municipal work order completed. Pavement fully restored.")}
                  disabled={issue.status === "Resolved"}
                  className="flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-650 disabled:opacity-40 disabled:hover:bg-emerald-50 border border-emerald-200 py-2 px-2.5 rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Mark Resolved
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
