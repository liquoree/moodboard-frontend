export interface Profile {
  id: string;
  username: string;
  avatar_url: string;
  bio: string | null;
  created_at: string;
  stats: { cards_count: number; likes_received: number; public_collections_count: number };
}
