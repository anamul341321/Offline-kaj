// Parallel lanes all read the same "least recently served" batch list. Starting
// each lane at a random batch near the front spreads them over several batches,
// so every running batch moves at once instead of one batch per round.
export function spreadAcrossJobs<T>(jobs: T[], lanes: number, rand: () => number = Math.random): T[] {
  if (jobs.length <= 1) return jobs;
  const front = Math.min(jobs.length, Math.max(1, lanes));
  const start = Math.floor(rand() * front) % front;
  return [...jobs.slice(start), ...jobs.slice(0, start)];
}

// A flagged active batch temporarily owns every lane. Once it completes it
// disappears from the active-job query, so all waiting batches resume without
// an operator remembering to turn them back on.
export function selectGasJobs<T extends { exclusive_priority?: boolean | null }>(jobs: T[]): T[] {
  const exclusive = jobs.filter((job) => job.exclusive_priority === true);
  return exclusive.length > 0 ? exclusive : jobs;
}
