export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export interface VerificationLog {
  userId: string;
  userName: string;
  comment: string;
  timestamp: string;
  imagePreset?: string;
}

export interface HistoryEvent {
  status: 'Reported' | 'Verified' | 'In Progress' | 'Resolved';
  label: string;
  timestamp: string;
  note: string;
}

export interface AIAnalysis {
  category: string;
  urgency: 'Low' | 'Medium' | 'High' | 'Critical';
  reasoning: string;
  tags: string[];
  officialDispatchDraft: string;
  suggestedAction: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  urgency: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Reported' | 'Verified' | 'In Progress' | 'Resolved';
  location: Location;
  reportedBy: string;
  reportedAt: string;
  imagePreset: string;
  upvotes: number;
  upvotedBy: string[]; // List of userIds
  verifications: VerificationLog[];
  history: HistoryEvent[];
  aiAnalysis?: AIAnalysis;
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  xp: number;
  level: number;
  role: string;
  reportedCount: number;
  verifiedCount: number;
  city?: string;
  district?: string;
  state?: string;
}

export interface Comment {
  id: string;
  issueId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userRole: string;
  text: string;
  timestamp: string;
}
