// Example tables that show users how their file should look.
export interface SampleFormat {
  id: string;
  title: string;
  question: string; // what the user wants to find out
  tests: string; // which tests use it
  columns: string[];
  rows: Array<Array<string | number>>;
  tip: string;
  filename: string;
}

export const SAMPLE_FORMATS: SampleFormat[] = [
  {
    id: 'two-groups',
    title: 'Compare 2 groups',
    question: 'Is the average score of Section A different from Section B?',
    tests: 'Independent Samples T-Test, Mann-Whitney U Test',
    columns: ['Student', 'Section', 'Score'],
    rows: [
      ['S01', 'A', 85], ['S02', 'A', 90], ['S03', 'A', 78], ['S04', 'A', 88], ['S05', 'A', 92], ['S06', 'A', 81],
      ['S07', 'B', 74], ['S08', 'B', 80], ['S09', 'B', 69], ['S10', 'B', 77], ['S11', 'B', 83], ['S12', 'B', 72],
    ],
    tip: 'One column names the group (A or B). One column has the score. Each student is one row.',
    filename: 'sample_two_groups.csv',
  },
  {
    id: 'three-groups',
    title: 'Compare 3 or more groups',
    question: 'Do Grade 10, 11, and 12 have different average scores?',
    tests: 'One-Way ANOVA, Kruskal-Wallis H Test',
    columns: ['Student', 'Grade', 'Score'],
    rows: [
      ['S01', 'Grade 10', 78], ['S02', 'Grade 10', 82], ['S03', 'Grade 10', 75], ['S04', 'Grade 10', 80],
      ['S05', 'Grade 11', 85], ['S06', 'Grade 11', 88], ['S07', 'Grade 11', 83], ['S08', 'Grade 11', 90],
      ['S09', 'Grade 12', 91], ['S10', 'Grade 12', 87], ['S11', 'Grade 12', 93], ['S12', 'Grade 12', 89],
    ],
    tip: 'Use the same spelling for every group. "Grade 10" and "grade 10" are counted as different groups.',
    filename: 'sample_three_groups.csv',
  },
  {
    id: 'before-after',
    title: 'Before and after (same people)',
    question: 'Did the scores improve after the lesson?',
    tests: 'Paired Samples T-Test, Wilcoxon Signed-Rank Test',
    columns: ['Student', 'Before', 'After'],
    rows: [
      ['S01', 62, 70], ['S02', 55, 64], ['S03', 71, 75], ['S04', 48, 59], ['S05', 66, 69],
      ['S06', 58, 67], ['S07', 73, 80], ['S08', 60, 61], ['S09', 52, 63], ['S10', 68, 74],
    ],
    tip: 'Each row is one person. Both the Before and After columns must have a number for every row.',
    filename: 'sample_before_after.csv',
  },
  {
    id: 'two-numbers',
    title: 'Relationship between 2 numbers',
    question: 'Do students who study longer get higher scores?',
    tests: 'Pearson Correlation, Spearman Rank Correlation',
    columns: ['Student', 'Hours_Studied', 'Exam_Score'],
    rows: [
      ['S01', 2, 61], ['S02', 4, 68], ['S03', 5, 72], ['S04', 1, 55], ['S05', 6, 79],
      ['S06', 3, 66], ['S07', 7, 84], ['S08', 8, 88], ['S09', 4, 70], ['S10', 5, 75],
    ],
    tip: 'Both columns hold numbers only. Do not write units like "2 hrs" inside the cells.',
    filename: 'sample_two_numbers.csv',
  },
  {
    id: 'predict',
    title: 'Predict a score',
    question: 'How much do study hours and sleep hours help predict the exam score?',
    tests: 'Multiple Linear Regression',
    columns: ['Student', 'Hours_Studied', 'Sleep_Hours', 'Exam_Score'],
    rows: [
      ['S01', 2, 6, 61], ['S02', 4, 7, 70], ['S03', 5, 8, 77], ['S04', 1, 5, 52], ['S05', 6, 7, 80],
      ['S06', 3, 6, 64], ['S07', 7, 8, 88], ['S08', 8, 6, 83], ['S09', 4, 8, 74], ['S10', 5, 5, 69],
      ['S11', 6, 8, 85], ['S12', 3, 7, 68],
    ],
    tip: 'The column you want to predict (Exam_Score) and the columns you use to predict it must all be numbers.',
    filename: 'sample_predict.csv',
  },
  {
    id: 'two-categories',
    title: 'Two category columns',
    question: 'Is the preferred way of learning related to gender?',
    tests: 'Chi-Square Test of Independence',
    columns: ['Respondent', 'Gender', 'Preferred_Learning'],
    rows: [
      ['R01', 'Male', 'Online'], ['R02', 'Female', 'Face-to-face'], ['R03', 'Male', 'Face-to-face'],
      ['R04', 'Female', 'Online'], ['R05', 'Female', 'Face-to-face'], ['R06', 'Male', 'Online'],
      ['R07', 'Female', 'Face-to-face'], ['R08', 'Male', 'Face-to-face'], ['R09', 'Female', 'Online'],
      ['R10', 'Male', 'Online'], ['R11', 'Female', 'Face-to-face'], ['R12', 'Male', 'Face-to-face'],
    ],
    tip: 'Both columns are words (categories), not numbers. Use the same spelling every time.',
    filename: 'sample_two_categories.csv',
  },
  {
    id: 'survey',
    title: 'Survey questions (ratings 1 to 5)',
    question: 'Do the survey questions agree with each other (reliability)?',
    tests: "Cronbach's Alpha Reliability",
    columns: ['Respondent', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5'],
    rows: [
      ['R01', 4, 5, 4, 4, 5], ['R02', 3, 3, 4, 3, 3], ['R03', 5, 5, 5, 4, 5], ['R04', 2, 3, 2, 2, 3],
      ['R05', 4, 4, 4, 5, 4], ['R06', 3, 4, 3, 3, 4], ['R07', 5, 4, 5, 5, 5], ['R08', 2, 2, 3, 2, 2],
      ['R09', 4, 4, 5, 4, 4], ['R10', 3, 3, 3, 4, 3],
    ],
    tip: 'Each question is one column, and each person is one row. Use the rating number, not words.',
    filename: 'sample_survey.csv',
  },
];

function csvCell(value: string | number): string {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildCsv(format: SampleFormat): string {
  return [format.columns, ...format.rows].map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

export function downloadSample(format: SampleFormat): void {
  const blob = new Blob(['\uFEFF' + buildCsv(format)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = format.filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const GLOSSARY: Array<{ term: string; meaning: string }> = [
  { term: 'Dataset', meaning: 'Your table of data. Each row is one person or one answer, and each column is one question or measurement.' },
  { term: 'Variable', meaning: 'One column in your table, such as "Score" or "Gender".' },
  { term: 'Mean', meaning: 'The average. Add all the numbers, then divide by how many numbers there are.' },
  { term: 'Median', meaning: 'The middle number when all numbers are lined up from smallest to largest.' },
  { term: 'Standard deviation', meaning: 'How spread out the scores are. A small number means most scores are close to the average.' },
  { term: 'P-value (Sig.)', meaning: 'A number that shows how likely your result happened by chance. A value below 0.05 usually means the difference is probably real.' },
  { term: 'Significant', meaning: 'The result is probably not just luck. In most studies this means the p-value is below 0.05.' },
  { term: 'Correlation', meaning: 'Whether two things go up or down together. It ranges from -1 to +1. Near 0 means no relationship.' },
  { term: 'Effect size', meaning: 'How big the difference or relationship is, not only whether it exists.' },
  { term: 'Normal distribution', meaning: 'A bell-shaped pattern where most scores are in the middle and few are very low or very high.' },
  { term: 'Assumption', meaning: 'A condition a test needs to give correct results, such as scores being roughly bell-shaped. The app checks these for you.' },
  { term: 'Outlier', meaning: 'A score that is much higher or lower than the rest.' },
  { term: 'Reliability (Cronbach\u2019s alpha)', meaning: 'Whether survey questions measure the same idea. A value of 0.70 or higher is usually considered acceptable.' },
  { term: 'Likert scale', meaning: 'A rating scale, such as 1 = Strongly disagree up to 5 = Strongly agree.' },
];

export const TEST_PICKER: Array<{ question: string; test: string }> = [
  { question: 'Are two separate groups different?', test: 'Independent Samples T-Test (or Mann-Whitney U Test)' },
  { question: 'Are three or more separate groups different?', test: 'One-Way ANOVA (or Kruskal-Wallis H Test)' },
  { question: 'Did the same people change from before to after?', test: 'Paired Samples T-Test (or Wilcoxon Signed-Rank Test)' },
  { question: 'Do two number columns go up or down together?', test: 'Pearson Correlation (or Spearman Rank Correlation)' },
  { question: 'Can I predict a number using other columns?', test: 'Multiple Linear Regression' },
  { question: 'Are two category columns related?', test: 'Chi-Square Test of Independence' },
  { question: 'Do my survey questions agree with each other?', test: "Cronbach's Alpha Reliability" },
];
