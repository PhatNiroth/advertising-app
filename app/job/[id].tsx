import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal,
  TextInput, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Job } from '@/types';
import { useJobStore } from '@/stores/jobStore';
import { useAuthStore } from '@/stores/authStore';

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { fetchJobById, toggleSaveJob, isJobSaved, applyToJob, hasApplied, incrementView } = useJobStore();
  const { user } = useAuthStore();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applyModal, setApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const saved = job ? isJobSaved(job.id) : false;
  const applied = job ? hasApplied(job.id) : false;

  useEffect(() => {
    (async () => {
      const data = await fetchJobById(id);
      setJob(data);
      setLoading(false);
      if (data) incrementView(id);
    })();
  }, [id]);

  const handleApply = async () => {
    setApplying(true);
    const { error } = await applyToJob(id, coverLetter, user?.cv_url);
    setApplying(false);
    setApplyModal(false);
    if (error) { Alert.alert('Error', error); return; }
    Alert.alert('Success! 🎉', 'Your application has been submitted.');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!job) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Job not found</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const formatSalary = () => {
    if (!job.salary_min && !job.salary_max) return 'Negotiable';
    if (job.salary_min && job.salary_max)
      return `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()}`;
    return `$${(job.salary_min ?? job.salary_max)?.toLocaleString()}`;
  };

  const daysLeft = Math.ceil((new Date(job.deadline).getTime() - Date.now()) / 86400000);
  const typeLabel = job.job_type.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backCircle} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Job Detail</Text>
        {user?.role === 'seeker' && (
          <TouchableOpacity style={styles.saveCircle} onPress={() => toggleSaveJob(job.id)}>
            <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={22} color={saved ? Colors.primary : Colors.text} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Company Info */}
        <View style={styles.companySection}>
          <View style={styles.companyLogo}>
            <Text style={styles.companyLogoText}>{job.company?.name?.[0] ?? 'C'}</Text>
          </View>
          <Text style={styles.jobTitle}>{job.title}</Text>
          <TouchableOpacity onPress={() => job.company_id && router.push(`/company/${job.company_id}`)}>
            <Text style={styles.companyName}>{job.company?.name}</Text>
          </TouchableOpacity>
          <Text style={styles.companyLocation}>{job.company?.location ?? job.location}</Text>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Ionicons name="cash-outline" size={20} color={Colors.primary} />
            <Text style={styles.statValue}>{formatSalary()}</Text>
            <Text style={styles.statLabel}>Salary</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="briefcase-outline" size={20} color={Colors.primary} />
            <Text style={styles.statValue}>{typeLabel}</Text>
            <Text style={styles.statLabel}>Job Type</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="location-outline" size={20} color={Colors.primary} />
            <Text style={styles.statValue} numberOfLines={1}>{job.location}</Text>
            <Text style={styles.statLabel}>Location</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="time-outline" size={20} color={daysLeft < 3 ? Colors.error : Colors.primary} />
            <Text style={[styles.statValue, daysLeft < 3 && { color: Colors.error }]}>
              {daysLeft > 0 ? `${daysLeft}d` : 'Expired'}
            </Text>
            <Text style={styles.statLabel}>Deadline</Text>
          </View>
        </View>

        {/* Tags */}
        <View style={styles.section}>
          <View style={styles.tags}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>#{job.category}</Text>
            </View>
            <View style={styles.tag}>
              <Ionicons name="eye-outline" size={12} color={Colors.textSecondary} />
              <Text style={styles.tagText}>{job.views} views</Text>
            </View>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Job Description</Text>
          <Text style={styles.bodyText}>{job.description}</Text>
        </View>

        {/* Requirements */}
        <View style={[styles.section, { marginBottom: 120 }]}>
          <Text style={styles.sectionTitle}>Requirements</Text>
          <Text style={styles.bodyText}>{job.requirements}</Text>
        </View>
      </ScrollView>

      {/* Apply Button */}
      {user?.role === 'seeker' && (
        <View style={styles.applyBar}>
          <TouchableOpacity
            style={[styles.applyBtn, applied && styles.applyBtnApplied]}
            onPress={() => !applied && setApplyModal(true)}
            disabled={applied}
          >
            <Ionicons name={applied ? 'checkmark-circle' : 'send'} size={20} color={Colors.white} />
            <Text style={styles.applyBtnText}>{applied ? 'Already Applied' : 'Apply Now'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Apply Modal */}
      <Modal visible={applyModal} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView style={styles.modal} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Apply for {job.title}</Text>
            <TouchableOpacity onPress={() => setApplyModal(false)}>
              <Ionicons name="close" size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalBody}>
            <Text style={styles.modalLabel}>Cover Letter (optional)</Text>
            <TextInput
              style={styles.coverLetterInput}
              multiline
              numberOfLines={8}
              placeholder="Write a brief message to the employer..."
              value={coverLetter}
              onChangeText={setCoverLetter}
              textAlignVertical="top"
              placeholderTextColor={Colors.textLight}
            />
            <View style={styles.cvNote}>
              <Ionicons name="document-attach-outline" size={16} color={Colors.primary} />
              <Text style={styles.cvNoteText}>
                {user?.cv_url ? 'Your saved CV will be attached' : 'No CV attached. Update your profile to add one.'}
              </Text>
            </View>
          </ScrollView>
          <View style={styles.modalFooter}>
            <TouchableOpacity style={[styles.applyBtn, applying && { opacity: 0.6 }]} onPress={handleApply} disabled={applying}>
              {applying ? <ActivityIndicator color={Colors.white} size="small" /> : <Text style={styles.applyBtnText}>Submit Application</Text>}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.white },
  errorText: { fontSize: 16, color: Colors.textSecondary, marginBottom: 16 },
  backBtn: { backgroundColor: Colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10 },
  backBtnText: { color: Colors.white, fontWeight: '700' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  backCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '700', color: Colors.text },
  saveCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' },
  companySection: { alignItems: 'center', paddingHorizontal: 20, paddingVertical: 24, backgroundColor: Colors.primaryBg },
  companyLogo: {
    width: 72, height: 72, borderRadius: 18, backgroundColor: Colors.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  companyLogoText: { fontSize: 28, fontWeight: '800', color: Colors.white },
  jobTitle: { fontSize: 22, fontWeight: '800', color: Colors.text, textAlign: 'center', marginBottom: 6 },
  companyName: { fontSize: 15, fontWeight: '600', color: Colors.primary, marginBottom: 4 },
  companyLocation: { fontSize: 13, color: Colors.textSecondary },
  statsGrid: { flexDirection: 'row', margin: 20, backgroundColor: Colors.background, borderRadius: 16, padding: 4 },
  statItem: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  statValue: { fontSize: 12, fontWeight: '700', color: Colors.text, marginTop: 4, textAlign: 'center' },
  statLabel: { fontSize: 10, color: Colors.textSecondary, marginTop: 2 },
  section: { paddingHorizontal: 20, marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 10 },
  bodyText: { fontSize: 14, lineHeight: 22, color: Colors.textSecondary },
  tags: { flexDirection: 'row', gap: 8 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.background, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  tagText: { fontSize: 12, color: Colors.textSecondary, fontWeight: '600' },
  applyBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: Colors.white, padding: 20, borderTopWidth: 1, borderTopColor: Colors.border },
  applyBtn: { backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  applyBtnApplied: { backgroundColor: Colors.success },
  applyBtnText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  modal: { flex: 1, backgroundColor: Colors.white },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: Colors.border },
  modalTitle: { fontSize: 17, fontWeight: '700', color: Colors.text, flex: 1, marginRight: 12 },
  modalBody: { flex: 1, padding: 20 },
  modalLabel: { fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 8 },
  coverLetterInput: {
    backgroundColor: Colors.background, borderRadius: 12, padding: 14, fontSize: 14,
    color: Colors.text, borderWidth: 1, borderColor: Colors.border, minHeight: 160, marginBottom: 16,
  },
  cvNote: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.primaryBg, padding: 12, borderRadius: 10 },
  cvNoteText: { fontSize: 13, color: Colors.text, flex: 1 },
  modalFooter: { padding: 20, borderTopWidth: 1, borderTopColor: Colors.border },
});
