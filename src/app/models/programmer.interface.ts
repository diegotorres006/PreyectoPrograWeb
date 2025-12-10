export interface Project {
  title: string;
  description: string;
  category: 'Académico' | 'Laboral';
  role: string;
  tech: string[];
  repo?: string;
  demo?: string;
}

export interface Programmer {
  id?: string;
  name: string;
  specialty: string;
  description: string;
  photoUrl: string;
  availability?: { day: string, start: string, end: string }[]; // Array de horarios
  projects?: Project[]; // <--- Agrega esto
  contact: {
    email: string;
    linkedin?: string;
    github?: string;
    portfolioUrl?: string;
  };
}