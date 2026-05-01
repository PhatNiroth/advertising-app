import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Company, Job } from '@/types';
import { supabase } from '@/lib/supabase';
import { JobCard } from '@/components/ui/JobCard';

export default function CompanyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [{ data: co }, { data: jb }] = await Promise.all([
        supabase.from('companies').select('*').eq('id', id).single(),
        supabase.from('jobs').select('*, company:companies(*)').eq('company_id', id).eq('is_active', true),
      ]);
      setCompany(co as Company);
      setJobs((jb as Job[]) ?? []);
      setLoading(false);
    })();
  }, [id]);

  if (loading) {
    return <View style={styles.loading}><ActivityIndicator size="large" color={Colors.primary} /></View>;
  }

  if (!company) {
    return <View style={styles.loading}><Text>Company not found</Text></View>;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Company Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>{company.name[0]}</Text>
          </View>
          <Text style={styles.companyName}>{company.name}</Text>
          <Text style={styles.industry}>{company.industry}</Text>
          <View style={styles.meta}>
            <View style={styles.metaItem}>
              <Ionicons name="location-outline" size={14} color={Colors.textSecondary} />
              <Text style={styles.metaText}>{company.location}</Text>
            </View>
            {company.size && (
              <View style={styles.metaItem}>
                <Ionicons name="people-outline" size={14} color={Colors.textSecondary} />
                <Text style={styles.metaText}>{company.size} employees</Text>
              </View>
            )}
          </View>
          {company.website && (
            <TouchableOpacity style={styles.websiteBtn} onPress={() => Linking.openURL(company.website!)}>
              <Ionicons name="globe-outline" size={14} color={Colors.primary} />
              <Text style={styles.websiteText}>{company.website}</Text>
            </TouchableOpacity>
          )}
        </View>

        {company.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.description}>{company.description}</Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Open Positions ({jobs.length})</Text>
          {jobs.length > 0 ? (
            jobs.map((job) => <JobCard key={job.id} job={job} />)
          ) : (
            <Text style={styles.noJobs}>No open positions at the moment</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '700', color: Colors.text },
  hero: { backgroundColor: Colors.white, alignItems: 'center', padding: 24, marginBottom: 16 },
  logoBox: { width: 72, height: 72, borderRadius: 18, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  logoText: { fontSize: 28, fontWeight: '800', color: Colors.white },
  companyName: { fontSize: 22, fontWeight: '800', color: Colors.text, marginBottom: 4 },
  industry: { fontSize: 14, color: Colors.textSecondary, marginBottom: 12 },
  meta: { flexDirection: 'row', gap: 16, marginBottom: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 13, color: Colors.textSecondary },
  websiteBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  websiteText: { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  section: { backgroundColor: Colors.white, marginHorizontal: 16, borderRadius: 16, padding: 20, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 12 },
  description: { fontSize: 14, lineHeight: 22, color: Colors.textSecondary },
  noJobs: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', paddingVertical: 20 },
});
