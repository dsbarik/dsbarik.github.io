import siteConfig from './siteConfig.json';

export interface SkillCategory {
  name: string;
  icon: string;
  skills: string[];
}

export const skillCategories: SkillCategory[] = siteConfig.skillCategories;
