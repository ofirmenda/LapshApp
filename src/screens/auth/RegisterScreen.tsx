import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { colors, logoUrl, radii, shadows, spacing, typography } from '../../theme';

type Props = { onSwitchToLogin: () => void };

export function RegisterScreen({ onSwitchToLogin }: Props) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!name || !email || !password) {
      Alert.alert('שדות חסרים', 'מלא שם, אימייל וסיסמה.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('סיסמה קצרה מדי', 'בחר סיסמה באורך 6 תווים לפחות.');
      return;
    }
    setBusy(true);
    try {
      await register(email, password, name);
    } catch (e: any) {
      Alert.alert('הרשמה נכשלה', e?.message ?? 'שגיאה לא צפויה');
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.content}>
          <Image source={{ uri: logoUrl }} style={styles.logo} />
          <Text style={styles.title}>הצטרפות</Text>
          <Text style={styles.subtitle}>פותחים פרופיל חדש בהלפשה.</Text>

          <View style={styles.card}>
            <Field label="שם תצוגה" value={name} onChangeText={setName} autoCapitalize="words" />
            <Field
              label="אימייל"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Field label="סיסמה" value={password} onChangeText={setPassword} secureTextEntry />

            <Pressable onPress={submit} disabled={busy} style={[styles.cta, busy && styles.ctaDisabled]}>
              {busy ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <Text style={styles.ctaText}>יצירת חשבון</Text>
              )}
            </Pressable>
          </View>

          <Pressable onPress={onSwitchToLogin} style={styles.switchRow}>
            <Text style={styles.switchText}>כבר רשום? </Text>
            <Text style={styles.switchLink}>התחברות</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field(props: React.ComponentProps<typeof TextInput> & { label: string }) {
  const { label, ...input } = props;
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput {...input} style={styles.input} placeholderTextColor={colors.outline} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { flex: 1, paddingHorizontal: spacing.marginPage, justifyContent: 'center', gap: spacing.stackMd },
  logo: { width: 88, height: 88, borderRadius: 44, alignSelf: 'center' },
  title: { ...typography.displayAccent, color: colors.primary, textAlign: 'center' },
  subtitle: { ...typography.bodyMd, color: colors.onSurfaceVariant, textAlign: 'center' },

  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii['2xl'],
    padding: spacing.marginPage,
    gap: spacing.stackMd,
    ...shadows.ambientPrimary,
  },
  field: { gap: 6 },
  fieldLabel: { ...typography.labelSm, color: colors.onSurfaceVariant, textTransform: 'uppercase' },
  input: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.onSurface,
    fontSize: 16,
    textAlign: 'right',
  },

  cta: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  ctaDisabled: { opacity: 0.6 },
  ctaText: { ...typography.bodyLg, color: colors.onPrimary, fontWeight: '700' },

  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 8 },
  switchText: { color: colors.onSurfaceVariant },
  switchLink: { color: colors.primary, fontWeight: '700' },
});
