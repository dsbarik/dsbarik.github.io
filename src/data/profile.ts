export const profile = {
  name: 'Dibya Sampad Barik',
  title: 'AI/ML Engineer & Data Scientist',
  // Short hero bio (2-3 sentences)
  bio: 'AI/ML Engineer and Data Scientist passionate about building intelligent systems that solve real-world problems. I specialize in machine learning, deep learning, and turning data into actionable insights.',
  // Extended about bio
  about: `I'm a data-driven problem solver with a strong foundation in machine learning, deep learning, and statistical analysis. My journey in AI/ML began with curiosity about how machines can learn from data, and has evolved into building end-to-end ML pipelines — from data wrangling to model deployment.

I love working at the intersection of research and engineering, experimenting with the latest in NLP, computer vision, and predictive modeling. When I'm not training models, you'll find me exploring Kaggle competitions, contributing to open source, or writing about what I learn.`,
  email: 'dibya.barik@example.com',
  // Profile photo path (relative to public/, Astro's base is auto-prepended in components)
  photo: '/images/profile.svg',
  // Resume PDF path (place a PDF at public/resume.pdf)
  resume: '/resume.pdf',
  location: 'India',
  social: {
    github: 'https://github.com/dsbarik',
    linkedin: 'https://www.linkedin.com/in/dibya-sampad-barik',
    kaggle: 'https://www.kaggle.com/',
    twitter: '',
  },
  // Highlight badges shown in About section
  highlights: [
    'Machine Learning',
    'Deep Learning',
    'Data Science',
    'NLP',
    'Computer Vision',
    'Python',
  ],
};

export type Profile = typeof profile;
