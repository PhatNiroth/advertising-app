import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { useEmployerStore } from '@/stores/employerStore';
import { JOB_CATEGORIES, JOB_TYPES } from '@/types';

export default function CreateJobScreen() {
  const router = useRouter();
  const { company, createJob } = useEmployerStore();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    requirements: '',
    salary_min: '',
    salary_max: '',
    job_type: 'full_time',
    category: '',
    location: '',
    deadline: '',
  });

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleCreate = async () => {
    if (!form.title || !form.description || !form.requirements || !form.category || !form.location || !form.deadline) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }
    if (!company) {
      Alert.alert('No Company', 'Please set up your company profile first.');
      return;
    }
    setLoading(true);
    const { error } = await createJob({
      company_id: company.id,
      title: form.title,
      description: form.description,
      requirements: form.requirements,
      salary_min: form.salary_min ? Number(form.salary_min) : undefined,
      salary_max: form.salary_max ? Number(form.salary_max) : undefined,
      job_type: form.job_type as any,
      category: form.category,
      location: form.location,
      deadline: form.deadline,
      is_active: true,
    });
    setLoading(false);
    if (error) { Alert.alert('Error', error); return; }
    Alert.alert('Success!', 'Job posted successfully.', [{ text: 'OK', onPress: () => router.back() }]);
  };

  const Field = ({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) => (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}{required && <Text style={{ color: Colors.error }}> *</Text>}</Text>
      {children}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Post a Job</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>
          <Field label="Job Title" required>
            <TextInput style={styles.input} placeholder="e.g. Senior React Native Developer" value={form.title} onChangeText={(v) => set('title', v)} placeholderTextColor={Colors.textLight} />
          </Field>

          <Field label="Category" required>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 4 }}>
              {JOB_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.pill, form.category === cat && styles.pillActive]}
                  onPress={() => set('category', cat)}
                >
                  <Text style={[styles.pillText, form.category === cat && styles.pillTextActive]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Field>

          <Field label="Job Type" required>
            <View style={styles.typeRow}>
              {JOB_TYPES.map((t) => (
                <TouchableOpacity
                  key={t.value}
                  style={[styles.typePill, form.job_type === t.value && styles.typePillActive]}
                  onPress={() => set('job_type', t.value)}
                >
                  <Text style={[styles.typePillText, form.job_type === t.value && styles.typePillTextActive]}>{t.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Field>

          <Field label="Location" required>
            <TextInput style={styles.input} placeholder="e.g. Phnom Penh, Cambodia" value={form.location} onChangeText={(v) => set('location', v)} placeholderTextColor={Colors.textLight} />
          </Field>

          <View style={styles.row}>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={styles.fieldLabel}>Min Salary (USD)</Text>
              <TextInput style={styles.input} placeholder="500" value={form.salary_min} onChangeText={(v) => set('salary_min', v)} keyboardType="numeric" placeholderTextColor={Colors.textLight} />
            </View>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={styles.fieldLabel}>Max Salary (USD)</Text>
              <TextInput style={styles.input} placeholder="1500" value={form.salary_max} onChangeText={(v) => set('salary_max', v)} keyboardType="numeric" placeholderTextColor={Colors.textLight} />
            </View>
          </View>

          <Field label="Application Deadline" required>
            <TextInput style={styles.input} placeholder="YYYY-MM-DD" value={form.deadline} onChangeText={(v) => set('deadline', v)} placeholderTextColor={Colors.textLight} />
          </Field>

          <Field label="Job Description" required>
            <TextInput
              style={[styles.input, styles.textarea]}
              placeholder="Describe the role, responsibilities, and what the candidate will be doing..."
              value={form.description}
              onChangeText={(v) => set('description', v)}
              multiline
              textAlignVertical="top"
              placeholderTextColor={Colors.textLight}
            />
          </Field>

          <Field label="Requirements" required>
            <TextInput
              style={[styles.input, styles.textarea]}
              placeholder="List qualifications, experience, skills required..."
              value={form.requirements}
              onChangeText={(v) => set('requirements', v)}
              multiline
              textAlignVertical="top"
              placeholderTextColor={Colors.textLight}
            />
          </Field>

          <TouchableOpacity style={[styles.submitBtn, loading && { opacity: 0.6 }]} onPress={handleCreate} disabled={loading}>
            {loading ? <ActivityIndicator color={Colors.white} /> : (
              <>
                <Ionicons name="send" size={18} color={Colors.white} />
                <Text style={styles.submitText}>Post Job</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' },
  title: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '700', color: Colors.text },
  form: { padding: 20, gap: 4 },
  field: { marginBottom: 16 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: 8 },
  input: { backgroundColor: Colors.background, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: Colors.text },
  textarea: { minHeight: 120, paddingTop: 12 },
  row: { flexDirection: 'row', gap: 12 },
  pill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1.5, borderColor: Colors.border, marginRight: 6 },
  pillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pillText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  pillTextActive: { color: Colors.white },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  typePill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.border },
  typePillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  typePillText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  typePillTextActive: { color: Colors.white },
  submitBtn: { backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8, marginBottom: 32 },
  submitText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
});
