export type SortOption = "recent-added" | "recent-visited" | "most-visited";

export interface BookmarkDTO {
  id: string;
  title: string;
  url: string;
  description: string;
  favicon: string;
  tags: string[];
  pinned: boolean;
  isArchived: boolean;
  visitCount: number;
  createdAt: string;
  lastVisited: string | null;
}

export interface CreateBookmarkInput {
  title: string;
  description: string;
  url: string;
  tags: string[];
}

export type UpdateBookmarkInput = Partial<
  Pick<BookmarkDTO, "title" | "description" | "url" | "tags" | "pinned" | "isArchived">
>;

export interface UserDTO {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
}

export interface AuthResponse {
  user: UserDTO;
}

export interface SignupInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ForgotPasswordInput {
  email: string;
}

export interface ResetPasswordInput {
  token: string;
  password: string;
}
