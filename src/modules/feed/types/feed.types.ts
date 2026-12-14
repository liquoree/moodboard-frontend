export type FeedProps = {
  q?: string;
  tag?: string;
  authorId?: string;
  mine?: boolean;
  likedOnly?: boolean;
  sort?: 'newest' | 'oldest' | 'popular';
};
