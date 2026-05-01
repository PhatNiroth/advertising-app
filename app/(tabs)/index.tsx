import { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { useAuthStore } from '@/stores/authStore';
import { useJobStore } from '@/stores/jobStore';
import { JobCard } from '@/components/ui/JobCard';
import { SearchBar } from '@/components/ui/SearchBar';
import { CategoryPill } from '@/components/ui/CategoryPill';
import { JOB_CATEGORIES } from '@/types';

const CATEGORY_ICONS: Record<string, string> = {
  'Information Technology': '💻',
  'Finance & Banking': '💰',
  'Marketing': '📢',
  'Sales': '🤝',
  'Engineering': '⚙️',
  'Healthcare': '🏥',
  'Education': '📚',
  'Hospitality': '🏨',
};

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { jobs, fetchJobs, loading } = useJobStore();
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { fetchJobs(); }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchJobs();
    setRefreshing(false);
  }, []);

  const handleSearch = () => {
    if (search.trim()) router.push({ pathname: '/(tabs)/jobs', params: { q: search } });
  };

  const featuredJobs = jobs.slice(0, 5);
  const recentJobs = jobs.slice(0, 10);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.full_name?.split(' ')[0] ?? 'there'} 👋</Text>
            <Text style={styles.subGreeting}>Find your dream job today</Text>
          </View>
          <TouchableOpacity style={styles.notifBtn} onPress={() => {}}>
            <Ionicons name="notifications-outline" size={22} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Search jobs, companies..."
            onClear={() => setSearch('')}
          />
          <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
            <Ionicons name="search" size={20} color={Colors.white} />
          </TouchableOpacity>
        </View>

        {/* Stats banner */}
        <View style={styles.banner}>
          <View style={styles.bannerStat}>
            <Text style={styles.bannerNum}>{jobs.length}+</Text>
            <Text style={styles.bannerLabel}>Active Jobs</Text>
          </View>
          <View style={styles.bannerDivider} />
          <View style={styles.bannerStat}>
            <Text style={styles.bannerNum}>500+</Text>
            <Text style={styles.bannerLabel}>Companies</Text>
          </View>
          <View style={styles.bannerDivider} />
          <View style={styles.bannerStat}>
            <Text style={styles.bannerNum}>10K+</Text>
            <Text style={styles.bannerLabel}>Job Seekers</Text>
          </View>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Browse by Category</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/jobs')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categories}>
            {JOB_CATEGORIES.slice(0, 8).map((cat) => (
              <TouchableOpacity
                key={cat}
                style={styles.categoryCard}
                onPress={() => router.push({ pathname: '/(tabs)/jobs', params: { category: cat } })}
              >
                <Text style={styles.categoryIcon}>{CATEGORY_ICONS[cat] ?? '💼'}</Text>
                <Text style={styles.categoryLabel} numberOfLines={2}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Featured Jobs */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Jobs</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/jobs')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          {loading ? (
            <Text style={styles.loadingText}>Loading jobs...</Text>
          ) : featuredJobs.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyText}>No jobs available yet</Text>
            </View>
          ) : (
            featuredJobs.map((job) => <JobCard key={job.id} job={job} />)
          )}
        </View>

        {/* Recent Jobs */}
        {recentJobs.length > 0 && (
          <View style={[styles.section, { marginBottom: 32 }]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Jobs</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/jobs')}>
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>
            {recentJobs.map((job) => <JobCard key={job.id} job={job} />)}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16,
  },
  greeting: { fontSize: 22, fontWeight: '800', color: Colors.text },
  subGreeting: { fontSize: 14, color: Colors.textSecondary, marginTop: 2 },
  notifBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 4, elevation: 2,
  },
  searchContainer: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 20 },
  searchBtn: {
    width: 48, height: 48, borderRadius: 12, backgroundColor: Colors.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  banner: {
    flexDirection: 'row', backgroundColor: Colors.primary, marginHorizontal: 20,
    borderRadius: 16, padding: 20, marginBottom: 24, alignItems: 'center',
  },
  bannerStat: { flex: 1, alignItems: 'center' },
  bannerNum: { fontSize: 20, fontWeight: '800', color: Colors.white },
  bannerLabel: { fontSize: 11, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  bannerDivider: { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.3)' },
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: Colors.text },
  seeAll: { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  categories: { marginLeft: -4 },
  categoryCard: {
    width: 80, marginHorizontal: 4, backgroundColor: Colors.white, borderRadius: 12,
    padding: 12, alignItems: 'center', gap: 6,
    shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 6, elevation: 2,
  },
  categoryIcon: { fontSize: 24 },
  categoryLabel: { fontSize: 10, fontWeight: '600', color: Colors.text, textAlign: 'center' },
  loadingText: { textAlign: 'center', color: Colors.textSecondary, paddingVertical: 20 },
  empty: { alignItems: 'center', paddingVertical: 32 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: 15, color: Colors.textSecondary },
});
