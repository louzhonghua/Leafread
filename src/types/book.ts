export type BookFormat = 'txt' | 'epub' | 'pdf';

export interface BookMetadata {
  hash: string;
  title: string;
  author: string;
  cover?: string;
  format: BookFormat;
  totalChapters: number;
}

export interface Chapter {
  id: string;
  index: number;
  title: string;
  content: string;
  charCount?: number;
}
