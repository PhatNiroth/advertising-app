import { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Colors } from '@/constants/colors';
import { useJobStore } from '@/stores/jobStore';
import { useAuthStore } from '@/stores/authStore';
import { useEmployerStore } from '@/stores/employerStore';
import { JobCard } from '@/components/ui/JobCard';
import { SearchBar } from '@/components/ui/SearchBar';
import { CategoryPill } from '@/components/ui/CategoryPill';
import { JOB_CATEGORIES, JOB_TYPES } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { EmployerJobCard } from '@/components/job/EmployerJobCard';

export default function JobsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; category?: string }>();
  const { user } = useAuthStore();
  const { jobs, fetchJobs, loading } = useJobStore();
  const { myJobs, fetchMyJobs, loading: empLoading } = useEmployerStore();
  const [search, setSearch] = useState(params.q ?? '');
  const [activeCategory, setActiveCategory] = useState(params.category ?? '');
  const [activeType, setActiveType] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const isEmployer = user?.role === 'employer';

  useEffect(() => {
    if (isEmployer) {
      fetchMyJobs();
    } else {
      fetchJobs({ search: params.q, category: params.category });
    }
  }, []);

  const handleSearch = useCallback(() => {
    fetchJobs({ search, category: activeCategory, type: activeType });
  }, [search, activeCategory, activeType]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (isEmployer) await fetchMyJobs();
    else await fetchJobs({ search, category: activeCategory, type: activeType });
    setRefreshing(false);
  }, [search, activeCategory, activeType]);

  if (isEmployer) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.headerRow}>
          <Text style={styles.screenTitle}>My Job Posts</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/job/create')}>
            <Ionicons name="add" size={22} color={Colors.white} />
          </TouchableOpacity>
        </View>
        <FlatList
          data={myJobs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <EmployerJobCard job={item} />}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
          ListEmptyComponent={
            !empLoading ? (
              <View style={styles.empty}>
                <Text style={styles.emptyIcon}>📋</Text>
                <Text style={styles.emptyTitle}>No jobs posted yet</Text>
                <Text style={styles.emptySubtitle}>Tap + to create your first job listing</Text>
              </View>
            ) : null
          }
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topBar}>
        <Text style={styles.screenTitle}>Find Jobs</Text>
      </View>

      <View style={styles.searchRow}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Job title, keyword..."
          onClear={() => { setSearch(''); fetchJobs({ category: activeCategory, type: activeType }); }}
        />
        <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
          <Ionicons name="search" size={20} color={Colors.white} />
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters} contentContainerStyle={{ paddingHorizontal: 20 }}>
        <CategoryPill label="All" active={!activeCategory} onPress={() => { setActiveCategory(''); fetchJobs({ search, type: activeType }); }} />
        {JOB_CATEGORIES.map((cat) => (
          <CategoryPill
            key={cat}
            label={cat}
            active={activeCategory === cat}
            onPress={() => {
              const next = activeCategory === cat ? '' : cat;
              setActiveCategory(next);
              fetchJobs({ search, category: next, type: activeType });
            }}
          />
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeFilters} contentContainerStyle={{ paddingHorizontal: 20 }}>
        {JOB_TYPES.map((t) => (
          <CategoryPill
            key={t.value}
            label={t.label}
            active={activeType === t.value}
            onPress={() => {
              const next = activeType === t.value ? '' : t.value;
              setActiveType(next);
              fetchJobs({ search, category: activeCategory, type: next });
            }}
          />
        ))}
      </ScrollView>

      <Text style={styles.resultCount}>{jobs.length} jobs found</Text>

      <FlatList
        data={jobs}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <JobCard job={item} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyTitle}>No jobs found</Text>
              <Text style={styles.emptySubtitle}>Try adjusting your search filters</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  topBar: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  screenTitle: { fontSize: 22, fontWeight: '800', color: Colors.text },
  addBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  searchRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 12 },
  searchBtn: { width: 48, height: 48, borderRadius: 12, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  filters: { marginBottom: 8 },
  typeFilters: { marginBottom: 8 },
  resultCount: { paddingHorizontal: 20, fontSize: 13, color: Colors.textSecondary, marginBottom: 8 },
  list: { paddingHorizontal: 20, paddingBottom: 20 },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: Colors.textSecondary },
});
