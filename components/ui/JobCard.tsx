import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/colors';
import { Job } from '@/types';
import { useJobStore } from '@/stores/jobStore';
import { useAuthStore } from '@/stores/authStore';

interface Props {
  job: Job;
  compact?: boolean;
}

const JOB_TYPE_COLORS: Record<string, string> = {
  full_time: '#48BB78',
  part_time: '#4299E1',
  contract: '#ECC94B',
  internship: '#9F7AEA',
  remote: '#FC8181',
};

export function JobCard({ job, compact }: Props) {
  const router = useRouter();
  const { toggleSaveJob, isJobSaved } = useJobStore();
  const { user } = useAuthStore();
  const saved = isJobSaved(job.id);

  const formatSalary = () => {
    if (!job.salary_min && !job.salary_max) return 'Negotiable';
    if (job.salary_min && job.salary_max)
      return `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()}`;
    if (job.salary_min) return `From $${job.salary_min.toLocaleString()}`;
    return `Up to $${job.salary_max?.toLocaleString()}`;
  };

  const typeLabel = job.job_type.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <TouchableOpacity
      style={[styles.card, compact && styles.cardCompact]}
      onPress={() => router.push(`/job/${job.id}`)}
      activeOpacity={0.85}
    >
      <View style={styles.header}>
        <View style={styles.logoBox}>
          {job.company?.logo_url ? (
            <Image source={{ uri: job.company.logo_url }} style={styles.logo} />
          ) : (
            <Text style={styles.logoFallback}>{job.company?.name?.[0] ?? 'C'}</Text>
          )}
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.title} numberOfLines={1}>{job.title}</Text>
          <Text style={styles.company} numberOfLines={1}>{job.company?.name}</Text>
        </View>
        {user?.role === 'seeker' && (
          <TouchableOpacity onPress={() => toggleSaveJob(job.id)} style={styles.saveBtn}>
            <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={20} color={saved ? Colors.primary : Colors.textLight} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.tags}>
        <View style={[styles.tag, { backgroundColor: JOB_TYPE_COLORS[job.job_type] + '20' }]}>
          <Text style={[styles.tagText, { color: JOB_TYPE_COLORS[job.job_type] }]}>{typeLabel}</Text>
        </View>
        <View style={styles.tag}>
          <Ionicons name="location-outline" size={12} color={Colors.textSecondary} />
          <Text style={styles.tagText}>{job.location}</Text>
        </View>
      </View>

      {!compact && (
        <View style={styles.footer}>
          <View style={styles.salary}>
            <Ionicons name="cash-outline" size={14} color={Colors.primary} />
            <Text style={styles.salaryText}>{formatSalary()}</Text>
          </View>
          <Text style={styles.date}>{new Date(job.created_at).toLocaleDateString()}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardCompact: { padding: 12 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  logoBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    overflow: 'hidden',
  },
  logo: { width: 48, height: 48 },
  logoFallback: { fontSize: 20, fontWeight: '700', color: Colors.primary },
  headerInfo: { flex: 1 },
  title: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  company: { fontSize: 13, color: Colors.textSecondary },
  saveBtn: { padding: 4 },
  tags: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  tag: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.background, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6,
  },
  tagText: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  salary: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  salaryText: { fontSize: 13, fontWeight: '600', color: Colors.primary },
  date: { fontSize: 11, color: Colors.textLight },
});
