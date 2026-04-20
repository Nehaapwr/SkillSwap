// src/app/models/user.model.ts
export interface Skill {
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
}

export interface Availability {
  day: string;
  startTime: string;
  endTime: string;
}

export interface Notification {
  _id?: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: Date;
  ref_id?: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  location?: string;
  skills_offered: Skill[];
  skills_wanted: Skill[];
  availability: Availability[];
  rating: number;
  total_ratings: number;
  is_online?: boolean;
  last_seen?: Date;
  notifications?: Notification[];
}

// src/app/models/swap.model.ts
export interface SwapRequest {
  _id: string;
  sender_id: User | string;
  receiver_id: User | string;
  skill_offered: string;
  skill_requested: string;
  message?: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  scheduled_time?: Date;
  completed_at?: Date;
  sender_rated: boolean;
  receiver_rated: boolean;
  createdAt: Date;
}

// src/app/models/message.model.ts
export interface Message {
  _id: string;
  sender_id: User | string;
  receiver_id: User | string;
  swap_id?: string;
  message: string;
  read: boolean;
  timestamp: Date;
}

export interface ChatThread {
  user: User;
  lastMessage: Message;
  unread: number;
}

// src/app/models/match.model.ts
export interface Match {
  user: User;
  score: number;
  matched_skills_offered: string[];
  matched_skills_wanted: string[];
}
