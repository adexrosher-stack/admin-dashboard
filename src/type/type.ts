export type BlogPost = {
  id?: number;
  title: string;
  date: string;
  author?: string;
  category: string;
  description: string;
  image?: string;
  image_source?: string;
  content: string;
  image_url?: string;
}

export type Post = {
  id: number;
  title: string;
  date: string;
  author: string;
  category: string;
  description: string;
  image?: string;
  image_source?: string;
  content: string;
};

export type Education ={
  degree: string;
  institution: string;
  year: string;
}

export type Publication ={
  title: string;
  year: string;
  publisher: string;
}

export type OfficeHours ={
  regular: string;
  appointmentInfo: string;
}

export type Faculty ={
  id: string;
  slug: string;
  name: string;
  title: string;
  credentials: string;
  image: string | null;
  email: string;
  phone: string;
  bio: string;
  education: Education[];
  courses: string[];
  publications: Publication[];
  research: string[];
  officeHours: OfficeHours;
}


