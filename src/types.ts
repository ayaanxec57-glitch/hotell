export interface Suite {
  id: string;
  name: string;
  description: string;
  longDescription: string;
  price: number;
  image: string;
  images?: string[];
  features: string[];
  bestSeller?: boolean;
}

export interface Slide {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  features: string[];
  architecturalVibe: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}
