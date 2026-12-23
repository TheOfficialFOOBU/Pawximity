import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { serviceCategories } from '@/constants/service-categories';
import { supabase } from '@/lib/supabase';
import { useAppTheme } from '@/shared/theme/ThemeProvider';
import { fonts, radii, spacing, typography } from '@/shared/theme/tokens';
import { Button } from '@/shared/ui/Button';
import { LegalConsent } from '@/shared/ui/LegalConsent';

type Props = { visible: boolean; onClose: () => void; onOpenTerms: () => void; onOpenPrivacy: () => void };

export function CommunityProviderSuggestionSheet({ visible, onClose, onOpenTerms, onOpenPrivacy }: Props) {
  const { colors, overlays } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('veterinary');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [legalAccepted, setLegalAccepted] = useState(false);

  function close() {
    setLegalAccepted(false);
    onClose();
  }

  function openTerms() {
    setLegalAccepted(false);
    onOpenTerms();
  }

  function openPrivacy() {
    setLegalAccepted(false);
    onOpenPrivacy();
  }

  async function submit() {
    if (busy) return;
    if (!name.trim() || !address.trim() || !city.trim()) {
      setMessage('Add a shop name, street address, and city to continue.');
      return;
    }
    if (phone.trim() && (!/^\+?[0-9][0-9 ()-]{5,23}$/.test(phone.trim()) || phone.replace(/[^0-9]/g, '').length < 7 || phone.replace(/[^0-9]/g, '').length > 15)) {
      setMessage('Enter a valid phone number or leave it blank.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const { error } = await supabase.rpc('submit_community_provider', {
        p_name: name.trim(),
        p_category_id: categoryId,
        p_address: address.trim(),
        p_city: city.trim(),
        p_phone: phone.trim() || null,
      });
      if (error) throw error;
      setMessage('Thanks. Your suggestion was sent for review.');
      setName('');
      setAddress('');
      setCity('');
      setPhone('');
    } catch (error) {
      setMessage(error instanceof Error && error.message.includes('limit')
        ? 'Please wait before sending another suggestion.'
        : 'Could not send your suggestion. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={close}>
      <View style={[styles.backdrop, { backgroundColor: overlays.scrim }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Dismiss shop suggestion" onPress={close} style={StyleSheet.absoluteFill} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardAvoiding}>
          <ScrollView accessibilityViewIsModal contentContainerStyle={[styles.sheet, { backgroundColor: overlays.sheet.backgroundColor, borderColor: overlays.sheet.borderColor, paddingBottom: Math.max(spacing.xl, insets.bottom + spacing.md) }]} keyboardShouldPersistTaps="handled">
            <View style={styles.heading}>
              <View style={styles.headingCopy}>
                <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>Suggest a Missing Shop</Text>
                <Text style={[styles.description, { color: colors.textSecondary }]}>Help other pet owners find local care. Suggestions are reviewed before they appear.</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Close suggestion form" onPress={close} style={styles.closeButton}>
                <Ionicons name="close" size={22} color={colors.textPrimary} />
              </Pressable>
            </View>
            <TextInput accessibilityLabel="Shop or clinic name" autoCapitalize="words" maxLength={120} onChangeText={setName} placeholder="Shop or clinic name" placeholderTextColor={colors.textSecondary} style={[styles.input, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.surface }]} value={name} />
            <Text style={[styles.label, { color: colors.textPrimary }]}>Category</Text>
            <View style={styles.categories}>
              {serviceCategories.map((category) => {
                const id = category.providerCategoryIds[0];
                const selected = categoryId === id;
                return <Pressable key={category.id} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => setCategoryId(id)} style={[styles.category, { backgroundColor: selected ? colors.primarySoft : colors.surface, borderColor: colors.border }]}><Text style={[styles.categoryText, { color: colors.textPrimary }]}>{category.name}</Text></Pressable>;
              })}
            </View>
            <TextInput accessibilityLabel="Street address" autoCapitalize="words" maxLength={200} onChangeText={setAddress} placeholder="Street address" placeholderTextColor={colors.textSecondary} style={[styles.input, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.surface }]} value={address} />
            <TextInput accessibilityLabel="City or municipality" autoCapitalize="words" maxLength={120} onChangeText={setCity} placeholder="City or municipality" placeholderTextColor={colors.textSecondary} style={[styles.input, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.surface }]} value={city} />
            <TextInput accessibilityLabel="Phone number, optional" autoComplete="tel" keyboardType="phone-pad" maxLength={24} onChangeText={setPhone} placeholder="Phone number (optional)" placeholderTextColor={colors.textSecondary} style={[styles.input, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.surface }]} value={phone} />
            <Text style={[styles.footnote, { color: colors.textSecondary }]}>Your suggestion is sent to Pawximity for moderation.</Text>
            {message ? <Text accessibilityLiveRegion="polite" style={[styles.message, { color: message.startsWith('Could not') || message.startsWith('Please') || message.startsWith('Add') ? colors.error : colors.success }]}>{message}</Text> : null}
            {message.startsWith('Thanks.') ? <Button label="Done" onPress={close} variant="secondary" /> : <>
              <LegalConsent accepted={legalAccepted} onToggle={() => setLegalAccepted((accepted) => !accepted)} onTerms={openTerms} onPrivacy={openPrivacy} />
              <Button label={busy ? 'Sending…' : 'Send suggestion'} onPress={() => { void submit(); }} disabled={!legalAccepted || busy} />
            </>}
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  keyboardAvoiding: { maxHeight: '92%', justifyContent: 'flex-end' },
  sheet: { gap: spacing.md, padding: spacing.lg, paddingBottom: spacing.xl, borderTopWidth: 1, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headingCopy: { flex: 1, gap: spacing.xs },
  title: { ...typography.h2 },
  description: { ...typography.bodySmall },
  closeButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  input: { minHeight: 52, paddingHorizontal: spacing.md, borderWidth: 1, borderRadius: radii.md, ...typography.body },
  label: { ...typography.bodySmall, fontFamily: fonts.semibold },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  category: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.sm, borderWidth: 1, borderRadius: radii.pill },
  categoryText: { ...typography.caption },
  footnote: { ...typography.caption },
  message: { ...typography.bodySmall },
});
