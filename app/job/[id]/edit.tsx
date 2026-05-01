import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { useEmployerStore } from '@/stores/employerStore';
import { JOB_CATEGORIES, JOB_TYPES } from '@/types';

export default function EditJobScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { myJobs, updateJob } = useEmployerStore();
  const job = myJobs.find((j) => j.id === id);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: job?.title ?? '',
    description: job?.description ?? '',
    requirements: job?.requirements ?? '',
    salary_min: String(job?.salary_min ?? ''),
    salary_max: String(job?.salary_max ?? ''),
    job_type: job?.job_type ?? 'full_time',
    category: job?.category ?? '',
    location: job?.location ?? '',
    deadline: job?.deadline ?? '',
    is_active: job?.is_active ?? true,
  });

  const set = (key: string, value: any) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    setLoading(true);
    const { error } = await updateJob(id, {
      ...form,
      salary_min: form.salary_min ? Number(form.salary_min) : undefined,
      salary_max: form.salary_max ? Number(form.salary_max) : undefined,
      job_type: form.job_type as any,
    });
    setLoading(false);
    if (error) { Alert.alert('Error', error); return; }
    Alert.alert('Saved!', 'Job updated successfully.', [{ text: 'OK', onPress: () => router.back() }]);
  };

  if (!job) return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Job not found</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Job</Text>
        <TouchableOpacity style={[styles.saveBtn, loading && { opacity: 0.6 }]} onPress={handleSave} disabled={loading}>
          {loading ? <ActivityIndicator size="small" color={Colors.white} /> : <Text style={styles.saveBtnText}>Save</Text>}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>
          {[
            { label: 'Job Title', key: 'title', placeholder: 'Job title' },
            { label: 'Location', key: 'location', placeholder: 'Location' },
            { label: 'Deadline (YYYY-MM-DD)', key: 'deadline', placeholder: '2024-12-31' },
          ].map(({ label, key, placeholder }) => (
            <View key={key} style={styles.field}>
              <Text style={styles.fieldLabel}>{label}</Text>
              <TextInput style={styles.input} placeholder={placeholder} value={(form as any)[key]} onChangeText={(v) => set(key, v)} placeholderTextColor={Colors.textLight} />
            </View>
          ))}

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {JOB_CATEGORIES.map((cat) => (
                <TouchableOpacity key={cat} style={[styles.pill, form.category === cat && styles.pillActive]} onPress={() => set('category', cat)}>
                  <Text style={[styles.pillText, form.category === cat && styles.pillTextActive]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Job Type</Text>
            <View style={styles.typeRow}>
              {JOB_TYPES.map((t) => (
                <TouchableOpacity key={t.value} style={[styles.typePill, form.job_type === t.value && styles.typePillActive]} onPress={() => set('job_type', t.value)}>
                  <Text style={[styles.typePillText, form.job_type === t.value && styles.typePillTextActive]}>{t.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={styles.fieldLabel}>Min Salary</Text>
              <TextInput style={styles.input} placeholder="500" value={form.salary_min} onChangeText={(v) => set('salary_min', v)} keyboardType="numeric" placeholderTextColor={Colors.textLight} />
            </View>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={styles.fieldLabel}>Max Salary</Text>
              <TextInput style={styles.input} placeholder="2000" value={form.salary_max} onChangeText={(v) => set('salary_max', v)} keyboardType="numeric" placeholderTextColor={Colors.textLight} />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Description</Text>
            <TextInput style={[styles.input, styles.textarea]} multiline textAlignVertical="top" value={form.description} onChangeText={(v) => set('description', v)} placeholderTextColor={Colors.textLight} />
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Requirements</Text>
            <TextInput style={[styles.input, styles.textarea]} multiline textAlignVertical="top" value={form.requirements} onChangeText={(v) => set('requirements', v)} placeholderTextColor={Colors.textLight} />
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Status</Text>
            <TouchableOpacity style={[styles.toggleBtn, form.is_active && styles.toggleActive]} onPress={() => set('is_active', !form.is_active)}>
              <Ionicons name={form.is_active ? 'checkmark-circle' : 'close-circle'} size={18} color={form.is_active ? Colors.success : Colors.error} />
              <Text style={{ fontWeight: '600', color: form.is_active ? Colors.success : Colors.error }}>
                {form.is_active ? 'Active' : 'Closed'}
              </Text>
            </TouchableOpacity>
          </View>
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
  saveBtn: { backgroundColor: Colors.primary, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 10 },
  saveBtnText: { color: Colors.white, fontWeight: '700', fontSize: 14 },
  form: { padding: 20, gap: 4, paddingBottom: 40 },
  field: { marginBottom: 16 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: 8 },
  input: { backgroundColor: Colors.background, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: Colors.text },
  textarea: { minHeight: 120, paddingTop: 12 },
  row: { flexDirection: 'row', gap: 12 },
  pill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1.5, borderColor: Colors.border, marginRight: 6 },
  pillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pillText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  pillTextActive: { color: Colors.white },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typePill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.border },
  typePillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  typePillText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  typePillTextActive: { color: Colors.white },
  toggleBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.border, alignSelf: 'flex-start' },
  toggleActive: { borderColor: Colors.success, backgroundColor: '#F0FFF4' },
});
