/**
 * Data-driven categories and skill tags for the interactive Skills Wall.
 * Preserve exact category titles and skill names.
 */
export const SKILL_CATEGORIES = [
  {
    id: 'programming-languages',
    index: '01',
    title: 'Programming Languages',
    symbol: 'code',
    skills: ['C', 'C++', 'Python', 'Java', 'HTML', 'CSS', 'JavaScript'],
  },
  {
    id: 'frameworks-libraries',
    index: '02',
    title: 'Frameworks & Libraries',
    symbol: 'layers',
    skills: [
      'Scikit-learn',
      'Pandas',
      'NumPy',
      'Matplotlib',
      'Git',
      'Node.js',
      'React.js',
      'Tailwind CSS',
    ],
  },
  {
    id: 'machine-learning',
    index: '03',
    title: 'Machine Learning',
    symbol: 'nodes',
    skills: [
      'Classification',
      'Feature Scaling',
      'EDA',
      'Outlier Analysis',
    ],
  },
  {
    id: 'core-concepts',
    index: '04',
    title: 'Core Concepts',
    symbol: 'graph',
    skills: ['DSA', 'Computer Networks', 'Probability'],
  },
  {
    id: 'engineering-tools',
    index: '05',
    title: 'Engineering Tools',
    symbol: 'circuit',
    skills: ['Multisim', 'Proteus', 'ModelSim', 'Quartus', 'Verilog'],
  },
];

export const ALL_SKILLS = SKILL_CATEGORIES.flatMap((category, categoryIndex) =>
  category.skills.map((label, skillIndex) => ({
    id: `${category.id}-${skillIndex}`,
    label,
    categoryId: category.id,
    categoryIndex,
  }))
);
