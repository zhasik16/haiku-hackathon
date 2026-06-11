// ─── Core domain types ───────────────────────────────────────────────────────

export interface Product {
  id: string;
  name: string;
  nameRu: string;
  marketplace: string;
  marketplaceLogo?: string;
  category: string;
  individualPrice: number;
  groupPrice: number;
  currency: string;
  currencySymbol: string;
  images: string[];          // real photo URLs
  rating: number;
  reviews: number;
  currentParticipants: number;
  minParticipants: number;
  maxParticipants: number;
  discount: number;
  tags: string[];
  description: string;
  origin: string;
  deliveryDays: number;
  groupDeadline: string;     // ISO date string
  specs?: Record<string, string>;
}

export interface GroupBuy {
  id: string;
  productId: string;
  currentParticipants: number;
  minParticipants: number;
  maxParticipants: number;
  deadline: string;
  status: "open" | "collecting" | "completed" | "failed";
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  age: number;
  gender: "male" | "female" | "other" | "";
  city: string;
  interests: string[];
  budget: string;
  simVerified: boolean;
  simId?: string;
  avatar: string;
  joinedAt: string;
  totalSaved: number;
  ordersCount: number;
}

export interface Interest {
  id: string;
  label: string;
  labelRu: string;
  icon: string;
}

export interface Notification {
  id: string;
  type: "group_full" | "price_drop" | "order_shipped" | "new_deal";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

// ─── API shapes (what your backend will return) ───────────────────────────────

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface RegisterPayload {
  name: string;
  phone: string;
  age: number;
  gender: string;
  city: string;
  budget: string;
  interests: string[];
  simId?: string;
}

export interface LoginPayload {
  phone: string;
  otp: string;
}

export interface AuthResponse {
  user: UserProfile;
  accessToken: string;
  refreshToken: string;
}

export interface JoinGroupPayload {
  productId: string;
  userId: string;
}
