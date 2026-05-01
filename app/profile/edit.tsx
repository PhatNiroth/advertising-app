import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { useAuthStore } from '@/stores/authStore';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, updateProfile } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: user?.full_name ?? '',
    phone: user?.phone ?? '',
    location: user?.location ?? '',
    bio: user?.bio ?? '',
    skills: user?.skills?.join(', ') ?? '',
  });

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    if (!form.full_name.trim()) { Alert.alert('Error', 'Name is required'); return; }
    setLoading(true);
    const { error } = await updateProfile({
      full_name: form.full_name.trim(),
      phone: form.phone.trim(),
      location: form.location.trim(),
      bio: form.bio.trim(),
      skills: form.skills ? form.skills.split(',').map((s) => s.trim()).filter(Boolean) : [],
    });
    setLoading(false);
    if (error) { Alert.alert('Error', error); return; }
    Alert.alert('Saved!', 'Profile updated successfully.', [{ text: 'OK', onPress: () => router.back() }]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Profile</Text>
        <TouchableOpacity style={[styles.saveBtn, loading && { opacity: 0.6 }]} onPress={handleSave} disabled={loading}>
          {loading ? <ActivityIndicator size="small" color={Colors.white} /> : <Text style={styles.saveBtnText}>Save</Text>}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>
          {/* Avatar placeholder */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{user?.full_name?.[0]?.toUpperCase() ?? 'U'}</Text>
            </View>
            <TouchableOpacity style={styles.changeAvatarBtn}>
              <Ionicons name="camera" size={16} color={Colors.primary} />
              <Text style={styles.changeAvatarText}>Change Photo</Text>
            </TouchableOpacity>
          </View>

          {[
            { label: 'Full Name *', key: 'full_name', placeholder: 'Your full name', icon: 'person-outline' },
            { label: 'Phone', key: 'phone', placeholder: '+855 xx xxx xxx', icon: 'call-outline', keyboard: 'phone-pad' },
            { label: 'Location', key: 'location', placeholder: 'e.g. Phnom Penh', icon: 'location-outline' },
          ].map(({ label, key, placeholder, icon, keyboard }) => (
            <View key={key} style={styles.field}>
              <Text style={styles.fieldLabel}>{label}</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name={icon as any} size={18} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder={placeholder}
                  value={(form as any)[key]}
                  onChangeText={(v) => set(key, v)}
                  keyboardType={keyboard as any}
                  placeholderTextColor={Colors.textLight}
                />
              </View>
            </View>
          ))}

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Bio</Text>
            <TextInput
              style={[styles.inputWrapper, styles.textarea, { paddingVertical: 12 }]}
              placeholder="Tell employers about yourself..."
              value={form.bio}
              onChangeText={(v) => set('bio', v)}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              placeholderTextColor={Colors.textLight}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Skills</Text>
            <Text style={styles.fieldHint}>Separate with commas: React Native, TypeScript, Node.js</Text>
            <TextInput
              style={[styles.inputWrapper, styles.textarea, { paddingVertical: 12 }]}
              placeholder="e.g. JavaScript, React Native, Figma"
              value={form.skills}
              onChangeText={(v) => set('skills', v)}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              placeholderTextColor={Colors.textLight}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Resume / CV</Text>
            <TouchableOpacity style={styles.uploadBtn}>
              <Ionicons name="document-attach-outline" size={20} color={Colors.primary} />
              <Text style={styles.uploadBtnText}>
                {user?.cv_url ? 'Update CV (PDF)' : 'Upload CV (PDF)'}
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
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' },
  title: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '700', color: Colors.text },
  saveBtn: { backgroundColor: Colors.primary, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 10 },
  saveBtnText: { color: Colors.white, fontWeight: '700', fontSize: 14 },
  form: { padding: 20, gap: 4, paddingBottom: 40 },
  avatarSection: { alignItems: 'center', paddingVertical: 20, gap: 12 },
  avatarCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 32, fontWeight: '700', color: Colors.white },
  changeAvatarBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  changeAvatarText: { fontSize: 14, color: Colors.primary, fontWeight: '600' },
  field: { marginBottom: 16 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: 6 },
  fieldHint: { fontSize: 11, color: Colors.textSecondary, marginBottom: 6 },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.background,
    borderRadius: 12, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 14,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 12, fontSize: 14, color: Colors.text },
  textarea: { minHeight: 100, paddingHorizontal: 14, fontSize: 14, color: Colors.text, backgroundColor: Colors.background, borderRadius: 12, borderWidth: 1, borderColor: Colors.border },
  uploadBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderColor: Colors.primary,
    borderStyle: 'dashed', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 20, justifyContent: 'center',
  },
  uploadBtnText: { fontSize: 14, fontWeight: '600', color: Colors.primary },
});
