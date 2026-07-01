export interface SkillCategory {
  name: string;
  icon: string; // Font Awesome icon class
  skills: string[];
}

export const skillCategories: SkillCategory[] = [
  {
    name: 'Programming Languages',
    icon: 'fas fa-code',
    skills: ['Python', 'SQL', 'R', 'Bash', 'JavaScript'],
  },
  {
    name: 'Machine Learning & Deep Learning',
    icon: 'fas fa-brain',
    skills: [
      'Scikit-learn',
      'TensorFlow',
      'PyTorch',
      'Keras',
      'XGBoost',
      'Transformers (HuggingFace)',
    ],
  },
  {
    name: 'Data Science & Analysis',
    icon: 'fas fa-chart-line',
    skills: [
      'Pandas',
      'NumPy',
      'Matplotlib',
      'Seaborn',
      'Plotly',
      'Jupyter',
    ],
  },
  {
    name: 'Tools & Platforms',
    icon: 'fas fa-tools',
    skills: ['Git', 'Docker', 'Linux', 'VS Code', 'Google Colab', 'Kaggle'],
  },
  {
    name: 'Cloud & Deployment',
    icon: 'fas fa-cloud',
    skills: ['AWS', 'Streamlit', 'Flask', 'FastAPI', 'HuggingFace Spaces'],
  },
  {
    name: 'Databases',
    icon: 'fas fa-database',
    skills: ['MySQL', 'PostgreSQL', 'MongoDB', 'SQLite'],
  },
];
