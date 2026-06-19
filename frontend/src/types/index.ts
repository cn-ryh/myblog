// ===== API Response =====
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: ApiError | null;
  requestId: string;
  timestamp: string;
}

export interface ApiError {
  code: string;
  message: string;
  details: unknown | null;
}

// ===== Auth =====
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  displayName?: string;
}

export interface UpdateProfileRequest {
  displayName?: string;
  email?: string;
  avatar?: string;
  bio?: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export interface AuthResponse {
  token: string;
  id: number;
  username: string;
  displayName: string;
  email: string;
  avatar: string | null;
  role: string;
}

export interface UserInfo {
  id: number;
  username: string;
  displayName: string;
  email: string;
  avatar: string | null;
  role: string;
}

export interface UserProfileResponse {
  id: number;
  username: string;
  displayName: string;
  email?: string;
  avatar?: string;
  bio?: string;
  role: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string | null;
}

// ===== Category =====
export interface CategoryResponse {
  id: number;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  createdAt: string;
}

export interface CategoryRequest {
  name: string;
  slug?: string;
  description?: string;
  sortOrder?: number;
}

// ===== Tag =====
export interface TagResponse {
  id: number;
  name: string;
  slug: string;
  createdAt: string;
}

export interface TagRequest {
  name: string;
  slug?: string;
}

// ===== Post =====
export type PostStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type ContentFormat = "MARKDOWN" | "HTML";

export interface PostSummary {
  id: number;
  title: string;
  slug: string;
  summary: string;
  coverImage: string | null;
  status: PostStatus;
  category: { id: number; name: string; slug: string } | null;
  tags: { id: number; name: string; slug: string }[];
  publishedAt: string | null;
  createdAt: string;
}

export interface PostListResponse {
  items: PostSummary[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
}

export interface PostResponse {
  id: number;
  title: string;
  slug: string;
  summary: string;
  content: string;
  contentFormat: ContentFormat;
  coverImage: string | null;
  status: PostStatus;
  category: { id: number; name: string; slug: string } | null;
  tags: { id: number; name: string; slug: string }[];
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PostRequest {
  title: string;
  slug?: string;
  summary?: string;
  content?: string;
  contentFormat?: ContentFormat;
  coverImage?: string | null;
  status?: PostStatus;
  categoryId?: number | null;
  tagIds?: number[];
}

// ===== Archives =====
export interface ArchiveResponse {
  years: ArchiveYear[];
}

export interface ArchiveYear {
  year: number;
  months: ArchiveMonth[];
}

export interface ArchiveMonth {
  month: number;
  count: number;
}

// ===== Settings =====
export interface SiteSettings {
  [key: string]: string;
}

export interface SiteSettingRequest {
  key: string;
  valueJson: string;
}

// ===== Plugin =====
export interface PluginStateResponse {
  id: number;
  pluginId: string;
  pluginName: string;
  version: string;
  enabled: boolean;
  status: string;
  errorMessage: string | null;
  installedAt: string | null;
  lastStartedAt: string | null;
  lastStoppedAt: string | null;
}

export interface PluginMenuResponse {
  pluginId: string;
  pluginName: string;
  menuItems: PluginMenuItem[];
}

export interface PluginMenuItem {
  key: string;
  title: string;
  icon: string;
  routePath: string;
  parentKey: string | null;
}

export interface PluginWidgetResponse {
  pluginId: string;
  pluginName: string;
  widgets: PluginWidget[];
}

export interface PluginWidget {
  key: string;
  title: string;
  placement: string;
  renderMode: string;
  propsSchema: string;
}

export interface PluginConfigRequest {
  configJson: string;
}

// ===== Comments =====
export interface CommentResponse {
  id: number;
  postId: number;
  author: string;
  email?: string;
  content: string;
  parentId: number | null;
  userId?: number | null;
  userDisplayName?: string;
  userAvatar?: string;
  replies?: CommentResponse[];
  createdAt: string;
}

export interface CommentRequest {
  postId: number;
  author?: string;
  email?: string;
  content: string;
  parentId?: number;
}

export interface CommentListResponse {
  items: CommentResponse[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
}

// ===== Interactions =====
export interface PostInteractionResponse {
  postId: number;
  likeCount: number;
  favoriteCount: number;
  liked: boolean;
  favorited: boolean;
}

// ===== Friend Links =====
export interface FriendLinkResponse {
  id: number;
  name: string;
  url: string;
  avatar: string;
  description: string;
  sortOrder: number;
  createdAt: string;
}

export interface FriendLinkRequest {
  name: string;
  url: string;
  avatar?: string;
  description?: string;
  sortOrder?: number;
}

// ===== Search =====
export interface SearchRequest {
  q: string;
  page?: number;
  size?: number;
}

// ===== Statistics =====
export interface SiteStatisticsResponse {
  totalPosts: number;
  totalCategories: number;
  totalTags: number;
  totalComments: number;
}
