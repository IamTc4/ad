export type BlogCategory =
  | 'City Adoption'
  | 'Rescue & First Aid'
  | 'Flat & Training'
  | 'Laws & ABC'
  | 'Cats & Volunteering';

export interface BlogArticle {
  slug: string;
  title: string;
  metaDescription: string;
  targetKeyword: string;
  category: BlogCategory;
  readingMinutes: number;
  publishedDate: string;
  updatedDate: string;
  reviewedBy: string;
  directAnswer: string;
  sections: { heading: string; body: string }[];
  checklist: string[];
  faqs: { question: string; answer: string }[];
}
