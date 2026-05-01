import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { Company, Job, Application } from '@/types';

interface EmployerState {
  company: Company | null;
  myJobs: Job[];
  jobApplications: Application[];
  loading: boolean;
  fetchMyCompany: () => Promise<void>;
  createCompany: (data: Partial<Company>) => Promise<{ error: string | null }>;
  updateCompany: (data: Partial<Company>) => Promise<{ error: string | null }>;
  fetchMyJobs: () => Promise<void>;
  createJob: (data: Partial<Job>) => Promise<{ error: string | null; id?: string }>;
  updateJob: (id: string, data: Partial<Job>) => Promise<{ error: string | null }>;
  deleteJob: (id: string) => Promise<{ error: string | null }>;
  fetchJobApplications: (jobId: string) => Promise<void>;
  updateApplicationStatus: (appId: string, status: Application['status']) => Promise<void>;
}

export const useEmployerStore = create<EmployerState>((set, get) => ({
  company: null,
  myJobs: [],
  jobApplications: [],
  loading: false,

  fetchMyCompany: async () => {
    const { data } = await supabase.from('companies').select('*').single();
    set({ company: data as Company | null });
  },

  createCompany: async (data) => {
    const { error } = await supabase.from('companies').insert(data);
    if (!error) await get().fetchMyCompany();
    return { error: error?.message ?? null };
  },

  updateCompany: async (data) => {
    const { company } = get();
    if (!company) return { error: 'No company found' };
    const { error } = await supabase.from('companies').update(data).eq('id', company.id);
    if (!error) set({ company: { ...company, ...data } as Company });
    return { error: error?.message ?? null };
  },

  fetchMyJobs: async () => {
    set({ loading: true });
    const { data } = await supabase
      .from('jobs')
      .select('*, company:companies(*)')
      .order('created_at', { ascending: false });
    set({ myJobs: (data as Job[]) ?? [], loading: false });
  },

  createJob: async (data) => {
    const { data: created, error } = await supabase.from('jobs').insert(data).select().single();
    if (!error) await get().fetchMyJobs();
    return { error: error?.message ?? null, id: (created as Job)?.id };
  },

  updateJob: async (id, data) => {
    const { error } = await supabase.from('jobs').update(data).eq('id', id);
    if (!error) await get().fetchMyJobs();
    return { error: error?.message ?? null };
  },

  deleteJob: async (id) => {
    const { error } = await supabase.from('jobs').delete().eq('id', id);
    if (!error) set({ myJobs: get().myJobs.filter((j) => j.id !== id) });
    return { error: error?.message ?? null };
  },

  fetchJobApplications: async (jobId) => {
    const { data } = await supabase
      .from('applications')
      .select('*, user:profiles(*)')
      .eq('job_id', jobId)
      .order('created_at', { ascending: false });
    set({ jobApplications: (data as Application[]) ?? [] });
  },

  updateApplicationStatus: async (appId, status) => {
    await supabase.from('applications').update({ status }).eq('id', appId);
    set({
      jobApplications: get().jobApplications.map((a) =>
        a.id === appId ? { ...a, status } : a
      ),
    });
  },
}));
