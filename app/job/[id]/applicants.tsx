import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { useEmployerStore } from '@/stores/employerStore';
import { Application } from '@/types';

const STATUS_OPTIONS = ['pending', 'viewed', 'shortlisted', 'accepted', 'rejected'] as const;
const STATUS_COLORS = {
  pending: Colors.warning,
  viewed: Colors.primary,
  shortlisted: '#4299E1',
  accepted: Colors.success,
  rejected: Colors.error,
};

export default function ApplicantsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { jobApplications, fetchJobApplications, updateApplicationStatus } = useEmployerStore();

  useEffect(() => { fetchJobApplications(id); }, [id]);

  const handleStatusChange = (appId: string, current: Application['status']) => {
    Alert.alert('Update Status', 'Change application status to:', [
      ...STATUS_OPTIONS.filter((s) => s !== current).map((s) => ({
        text: s.charAt(0).toUpperCase() + s.slice(1),
        onPress: () => updateApplicationStatus(appId, s),
      })),
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Applicants ({jobApplications.length})</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={jobApplications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.avatarBox}>
                {item.user?.avatar_url ? (
                  <Image source={{ uri: item.user.avatar_url }} style={styles.avatar} />
                ) : (
                  <Text style={styles.avatarText}>{item.user?.full_name?.[0] ?? 'U'}</Text>
                )}
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>{item.user?.full_name}</Text>
                <Text style={styles.email}>{item.user?.email}</Text>
                <Text style={styles.date}>{new Date(item.created_at).toLocaleDateString()}</Text>
              </View>
              <TouchableOpacity
                style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] + '20' }]}
                onPress={() => handleStatusChange(item.id, item.status)}
              >
                <Text style={[styles.statusText, { color: STATUS_COLORS[item.status] }]}>
                  {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                </Text>
                <Ionicons name="chevron-down" size={12} color={STATUS_COLORS[item.status]} />
              </TouchableOpacity>
            </View>

            {item.cover_letter ? (
              <View style={styles.coverLetter}>
                <Text style={styles.coverLetterLabel}>Cover Letter</Text>
                <Text style={styles.coverLetterText} numberOfLines={3}>{item.cover_letter}</Text>
              </View>
            ) : null}

            <View style={styles.actions}>
              {item.cv_url && (
                <TouchableOpacity style={styles.actionBtn}>
                  <Ionicons name="document-outline" size={14} color={Colors.primary} />
                  <Text style={styles.actionText}>View CV</Text>
                </TouchableOpacity>
              )}
              {item.user?.phone && (
                <TouchableOpacity style={styles.actionBtn}>
                  <Ionicons name="call-outline" size={14} color={Colors.success} />
                  <Text style={[styles.actionText, { color: Colors.success }]}>{item.user.phone}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>👥</Text>
            <Text style={styles.emptyTitle}>No applicants yet</Text>
            <Text style={styles.emptySubtitle}>Applicants will appear here once they apply</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' },
  title: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '700', color: Colors.text },
  list: { padding: 20, gap: 12 },
  card: { backgroundColor: Colors.white, borderRadius: 16, padding: 16, shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 3 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 10 },
  avatarBox: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primaryBg, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  avatar: { width: 44, height: 44 },
  avatarText: { fontSize: 18, fontWeight: '700', color: Colors.primary },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  email: { fontSize: 12, color: Colors.textSecondary, marginBottom: 2 },
  date: { fontSize: 11, color: Colors.textLight },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  statusText: { fontSize: 11, fontWeight: '700' },
  coverLetter: { backgroundColor: Colors.background, borderRadius: 10, padding: 10, marginBottom: 10 },
  coverLetterLabel: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary, marginBottom: 4 },
  coverLetterText: { fontSize: 13, color: Colors.text, lineHeight: 18 },
  actions: { flexDirection: 'row', gap: 10 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.primaryBg, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  actionText: { fontSize: 12, fontWeight: '600', color: Colors.primary },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
});
