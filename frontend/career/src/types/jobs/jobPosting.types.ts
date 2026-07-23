export type JobPostingJobCard = {
  title: string;
  description: string;
};

export type JobPosting = {
  id: number;
  request: number;
  isActive: boolean;
  created: string;
  jobCard: JobPostingJobCard | null;
  disclosure: string;
  numberOfOpenings: number;
  openingsFilled: number;
  assessmentRequired: boolean;
};

export type JobPostingsPage = {
  count: number;
  next: string | null;
  previous: string | null;
  results: JobPosting[];
};
