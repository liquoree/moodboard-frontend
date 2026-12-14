export interface Card {
  id: string;
  author_id: string;
  author_username: string;
  title: string;
  description: string | null;
  image_url: string;
  preview_url: string;
  width: number;
  height: number;
  created_at: string;
  tags: string[];
  likes_count: number;
}

export interface CardPage {
  items: Card[];
  next_cursor: string | null;
}

export interface LikeState {
  liked: boolean;
  likes_count: number;
}

export type CardSort = 'newest' | 'oldest' | 'popular';

export type CardFilters = {
  q?: string;
  tag?: string;
  author_id?: string;
  cursor?: string;
  limit?: number;
  sort?: CardSort;
};
