import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { Job, Application, SavedJob } from '@/types';

interface JobState {
  jobs: Job[];
  featuredJobs: Job[];
  savedJobs: SavedJob[];
  applications: Application[];
  loading: boolean;
  fetchJobs: (filters?: { category?: string; type?: string; search?: string }) => Promise<void>;
  fetchJobById: (id: string) => Promise<Job | null>;
  fetchSavedJobs: () => Promise<void>;
  toggleSaveJob: (jobId: string) => Promise<void>;
  isJobSaved: (jobId: string) => boolean;
  applyToJob: (jobId: string, coverLetter?: string, cvUrl?: string) => Promise<{ error: string | null }>;
  fetchMyApplications: () => Promise<void>;
  hasApplied: (jobId: string) => boolean;
  incrementView: (jobId: string) => Promise<void>;
}

export const useJobStore = create<JobState>((set, get) => ({
  jobs: [],
  featuredJobs: [],
  savedJobs: [],
  applications: [],
  loading: false,

  fetchJobs: async (filters) => {
    set({ loading: true });
    let query = supabase
      .from('jobs')
      .select('*, company:companies(*)')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (filters?.category) query = query.eq('category', filters.category);
    if (filters?.type) query = query.eq('job_type', filters.type);
    if (filters?.search) query = query.ilike('title', `%${filters.search}%`);

    const { data } = await query;
    set({ jobs: (data as Job[]) ?? [], loading: false });
  },

  fetchJobById: async (id) => {
    const { data } = await supabase
      .from('jobs')
      .select('*, company:companies(*)')
      .eq('id', id)
      .single();
    return data as Job | null;
  },

  fetchSavedJobs: async () => {
    const { data } = await supabase
      .from('saved_jobs')
      .select('*, job:jobs(*, company:companies(*))')
      .order('created_at', { ascending: false });
    set({ savedJobs: (data as SavedJob[]) ?? [] });
  },

  toggleSaveJob: async (jobId) => {
    const { savedJobs } = get();
    const existing = savedJobs.find((s) => s.job_id === jobId);
    if (existing) {
      await supabase.from('saved_jobs').delete().eq('id', existing.id);
      set({ savedJobs: savedJobs.filter((s) => s.job_id !== jobId) });
    } else {
      const { data } = await supabase.from('saved_jobs').insert({ job_id: jobId }).select('*, job:jobs(*, company:companies(*))').single();
      if (data) set({ savedJobs: [data as SavedJob, ...savedJobs] });
    }
  },

  isJobSaved: (jobId) => get().savedJobs.some((s) => s.job_id === jobId),

  applyToJob: async (jobId, coverLetter, cvUrl) => {
    const { error } = await supabase.from('applications').insert({
      job_id: jobId,
      cover_letter: coverLetter,
      cv_url: cvUrl,
    });
    if (!error) await get().fetchMyApplications();
    return { error: error?.message ?? null };
  },

  fetchMyApplications: async () => {
    const { data } = await supabase
      .from('applications')
      .select('*, job:jobs(*, company:companies(*))')
      .order('created_at', { ascending: false });
    set({ applications: (data as Application[]) ?? [] });
  },

  hasApplied: (jobId) => get().applications.some((a) => a.job_id === jobId),

  incrementView: async (jobId) => {
    await supabase.rpc('increment_job_views', { job_id: jobId });
  },
}));
