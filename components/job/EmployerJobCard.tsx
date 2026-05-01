import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/colors';
import { Job } from '@/types';
import { useEmployerStore } from '@/stores/employerStore';

interface Props { job: Job }

export function EmployerJobCard({ job }: Props) {
  const router = useRouter();
  const { deleteJob } = useEmployerStore();

  const handleDelete = () => {
    Alert.alert('Delete Job', 'Are you sure you want to delete this job?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteJob(job.id) },
    ]);
  };

  const daysLeft = Math.ceil((new Date(job.deadline).getTime() - Date.now()) / 86400000);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>{job.title}</Text>
          <Text style={styles.meta}>{job.job_type.replace('_', ' ')} · {job.location}</Text>
        </View>
        <View style={[styles.statusBadge, !job.is_active && styles.statusInactive]}>
          <Text style={[styles.statusText, !job.is_active && styles.statusTextInactive]}>
            {job.is_active ? 'Active' : 'Closed'}
          </Text>
        </View>
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Ionicons name="eye-outline" size={14} color={Colors.textSecondary} />
          <Text style={styles.statText}>{job.views} views</Text>
        </View>
        <View style={styles.stat}>
          <Ionicons name="time-outline" size={14} color={daysLeft < 3 ? Colors.error : Colors.textSecondary} />
          <Text style={[styles.statText, daysLeft < 3 && { color: Colors.error }]}>
            {daysLeft > 0 ? `${daysLeft}d left` : 'Expired'}
          </Text>
        </View>
        <View style={styles.stat}>
          <Ionicons name="calendar-outline" size={14} color={Colors.textSecondary} />
          <Text style={styles.statText}>{new Date(job.created_at).toLocaleDateString()}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => router.push(`/job/${job.id}/applicants`)}>
          <Ionicons name="people-outline" size={16} color={Colors.primary} />
          <Text style={styles.actionBtnText}>Applicants</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => router.push(`/job/${job.id}/edit`)}>
          <Ionicons name="create-outline" size={16} color={Colors.secondary} />
          <Text style={[styles.actionBtnText, { color: Colors.secondary }]}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={16} color={Colors.error} />
          <Text style={[styles.actionBtnText, { color: Colors.error }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white, borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 3,
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  info: { flex: 1, marginRight: 12 },
  title: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  meta: { fontSize: 13, color: Colors.textSecondary, textTransform: 'capitalize' },
  statusBadge: { backgroundColor: '#C6F6D5', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  statusInactive: { backgroundColor: '#FED7D7' },
  statusText: { fontSize: 11, fontWeight: '700', color: Colors.success },
  statusTextInactive: { color: Colors.error },
  stats: { flexDirection: 'row', gap: 16, marginBottom: 12 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontSize: 12, color: Colors.textSecondary },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 4, paddingVertical: 8, borderRadius: 8, backgroundColor: Colors.primaryBg,
  },
  deleteBtn: { backgroundColor: '#FFF5F5' },
  actionBtnText: { fontSize: 12, fontWeight: '600', color: Colors.primary },
});
