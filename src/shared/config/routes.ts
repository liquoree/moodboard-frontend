export const routes = {
  home: '/',
  tags: '/tags',
  tag: (name: string) => `/tags/${encodeURIComponent(name)}`,
  card: (id: string) => `/cards/${id}`,
  upload: '/upload',
  myCards: '/my/cards',
  collections: '/collections',
  collection: (id: string) => `/collections/${id}`,
  profile: (username: string) => `/profile/${encodeURIComponent(username)}`,
  editProfile: '/profile/edit',
  login: '/login',
  register: '/register',
} as const;

export const editCardRoute = (id: string) => `/cards/${id}/edit`;
