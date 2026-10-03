export interface Post {
  id: string
  author: { username: string; displayName: string }
  text: string
  images: string[]
  location?: { name: string; isHidden: boolean }
  tags: string[]
  likesCount: number
  commentsCount: number
  createdAt: string
}

export const mockPosts: Post[] = [
  {
    id: '1',
    author: { username: 'ivan_fisher', displayName: 'Іван' },
    text: 'Сьогодні зловив щуку на 5 кг! Брала на воблер на світанку.',
    images: [],
    location: { name: 'Озеро Синевир', isHidden: false },
    tags: ['щука', 'спінінг'],
    likesCount: 12,
    commentsCount: 3,
    createdAt: '2026-10-01T10:00:00Z',
  },
  {
    id: '2',
    author: { username: 'olena_fish', displayName: 'Олена' },
    text: 'Ранкова риболовля на Дністрі. Туман, тиша і перший клювання.',
    images: [],
    location: { name: '', isHidden: true },
    tags: ['дністер', 'ранок'],
    likesCount: 25,
    commentsCount: 7,
    createdAt: '2026-10-02T06:30:00Z',
  },
  {
    id: '3',
    author: { username: 'max_feeder', displayName: 'Максим' },
    text: 'Фідер на коропа: макуха і кукурудза працюють найкраще.',
    images: [],
    location: { name: 'Річка Прут', isHidden: false },
    tags: ['короп', 'фідер'],
    likesCount: 8,
    commentsCount: 2,
    createdAt: '2026-10-02T15:10:00Z',
  },
]