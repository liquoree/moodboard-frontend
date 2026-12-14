export interface Collection {
  id: string;
  owner_id: string;
  owner_username: string;
  title: string;
  is_public: boolean;
  cover_url: string | null;
  cards_count: number;
  created_at: string;
}
export interface CollectionsPage {
  items: Collection[];
  total: number;
  limit: number;
  offset: number;
}

import type { Card } from '@/modules/cards';
export interface CollectionCardsPage {
  items: Card[];
  total: number;
  limit: number;
  offset: number;
}
