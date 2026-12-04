// Turns technical error messages into plain, helpful sentences.
export function friendlyError(raw: string | null | undefined): string {
  const msg = (raw ?? '').trim();
  if (!msg) return 'Something went wrong. Please try again.';

  let m = msg.match(/requires at least (\d+) complete numeric pairs/i);
  if (m) {
    return `Not enough complete data. This test needs at least ${m[1]} rows where both columns have a number. Please fill in the blank cells or remove the incomplete rows, then try again.`;
  }
  if (/at least 3 groups with 2 or more numeric observations/i.test(msg)) {
    return 'This test needs at least 3 groups, and each group needs at least 2 numbers. Check that your group column has 3 or more groups and that the score column has no blanks.';
  }
  if (/at least 2 groups|two groups|2 groups/i.test(msg)) {
    return 'This test needs exactly 2 groups, and each group needs at least 2 numbers. Check your group column and your score column for blanks.';
  }
  if (/collinear|singular matrix/i.test(msg)) {
    return 'Two of the columns you chose are almost the same, so the test cannot tell them apart. Remove one of the repeated columns and try again.';
  }
  m = msg.match(/requires more complete observations \((\d+)\)/i);
  if (m) {
    return `You only have ${m[1]} complete rows, which is too few for the number of columns you picked. Add more rows or choose fewer predictor columns.`;
  }
  if (/at least 2 distinct categories/i.test(msg)) {
    return 'Each column needs at least 2 different answers (for example, Yes and No). One of your columns has only one answer.';
  }
  if (/at least 3 numeric\/Likert item columns/i.test(msg)) {
    return 'This test needs at least 3 survey question columns with numbers (for example, ratings from 1 to 5).';
  }
  if (/at least 3 complete cases/i.test(msg)) {
    return 'Too many survey answers are missing. At least 3 respondents must have answered every question. Please complete the blanks or remove incomplete rows.';
  }
  if (/at least 1 independent predictor/i.test(msg)) {
    return 'Please choose at least 1 column to use for the prediction.';
  }
  if (/dataset not found|not found or access denied/i.test(msg)) {
    return 'We could not find that dataset. Please choose it again from the list.';
  }
  return msg;
}
