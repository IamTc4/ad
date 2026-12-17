import type { BlogArticle } from './types';
import { pillar1CityPosts } from './pillar1';
import { pillar2RescuePosts } from './pillar2';
import { pillar3FlatPosts } from './pillar3';
import { pillar4LawPosts } from './pillar4';
import { pillar5CatVolunteerPosts } from './pillar5';

export type { BlogArticle, BlogCategory } from './types';

export const blogArticles: BlogArticle[] = [
  ...pillar1CityPosts,
  ...pillar2RescuePosts,
  ...pillar3FlatPosts,
  ...pillar4LawPosts,
  ...pillar5CatVolunteerPosts,
];
