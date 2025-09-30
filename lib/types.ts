export type ID = string;

export type User = {
  id: ID;
  email: string;
  name?: string;
};

export type LoginResponse = {
  access_token: string;
  user: User;
};

// Backend uses Chroma collections; FE lists user collections via /documents/collections
export type CollectionInfo = {
  name: string; // full collection name
  document_name: string; // extracted doc name
  count: number; // number of vectors
};

export type Message = {
  id: ID;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

export type ApiError = {
  status: number;
  message: string;
  details?: unknown;
};

export type UploadResponse = {
  message: string;
  filename: string;
  user_id: string;
  collection_name: string;
  pages_loaded: number;
  chunks_created: number;
};

export type SearchResultItem = {
  document: string;
  metadata: Record<string, any>;
  rank: number;
  collection_name: string;
};

export type SearchResponse = {
  query: string;
  user_id: string;
  collection_name?: string;
  message?: string;
  results: SearchResultItem[];
};
