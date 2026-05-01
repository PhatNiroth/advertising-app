import { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/colors';
import { useAuthStore } from '@/stores/authStore';
import { useJobStore } from '@/stores/jobStore';
import { Application } from '@/types';

const STATUS_CONFIG = {
  pending: { color: Colors.warning, bg: '#FEFCE8', icon: 'time-outline', label: 'Pending' },
  viewed: { color: Colors.primary, bg: Colors.primaryBg, icon: 'eye-outline', label: 'Viewed' },
  shortlisted: { color: '#4299E1', bg: '#EBF8FF', icon: 'star-outline', label: 'Shortlisted' },
  rejected: { color: Colors.error, bg: '#FFF5F5', icon: 'close-circle-outline', label: 'Rejected' },
  accepted: { color: Colors.success, bg: '#F0FFF4', icon: 'checkmark-circle-outline', label: 'Accepted' },
};

function AppCard({ app }: { app: Application }) {
  const router = useRouter();
  const cfg = STATUS_CONFIG[app.status];

  return (
    <TouchableOpacity style={styles.appCard} onPress={() => router.push(`/job/${app.job_id}`)}>
      <View style={styles.appHeader}>
        <View style={styles.appLogoBox}>
          <Text style={styles.appLogoText}>{app.job?.company?.name?.[0] ?? 'C'}</Text>
        </View>
        <View style={styles.appInfo}>
          <Text style={styles.appTitle} numberOfLines={1}>{app.job?.title}</Text>
          <Text style={styles.appCompany} numberOfLines={1}>{app.job?.company?.name}</Text>
          <Text style={styles.appDate}>Applied {new Date(app.created_at).toLocaleDateString()}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
          <Ionicons name={cfg.icon as any} size={12} color={cfg.color} />
          <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function ApplicationsScreen() {
  const { user } = useAuthStore();
  const { applications, fetchMyApplications, loading } = useJobStore();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => { fetchMyApplications(); }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchMyApplications();
    setRefreshing(false);
  }, []);

  const filtered = filter === 'all' ? applications : applications.filter((a) => a.status === filter);
  const filters = ['all', 'pending', 'viewed', 'shortlisted', 'accepted', 'rejected'];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>My Applications</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters} contentContainerStyle={{ paddingHorizontal: 20 }}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterPill, filter === f && styles.filterPillActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <AppCard app={item} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>📄</Text>
              <Text style={styles.emptyTitle}>No applications yet</Text>
              <Text style={styles.emptySubtitle}>Start applying to jobs to track them here</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  title: { fontSize: 22, fontWeight: '800', color: Colors.text, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  filters: { marginBottom: 12 },
  filterPill: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8,
    backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.border,
  },
  filterPillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  filterTextActive: { color: Colors.white },
  list: { paddingHorizontal: 20, paddingBottom: 20 },
  appCard: {
    backgroundColor: Colors.white, borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 3,
  },
  appHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  appLogoBox: {
    width: 44, height: 44, borderRadius: 10, backgroundColor: Colors.primaryBg,
    justifyContent: 'center', alignItems: 'center',
  },
  appLogoText: { fontSize: 18, fontWeight: '700', color: Colors.primary },
  appInfo: { flex: 1 },
  appTitle: { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  appCompany: { fontSize: 13, color: Colors.textSecondary, marginBottom: 2 },
  appDate: { fontSize: 11, color: Colors.textLight },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
});
