import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Button, TextField, size, useTheme } from '../src';

export default function App() {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);

  const save = () => {
    const valid = /^\S+@\S+\.\S+$/.test(email);
    setError(valid ? undefined : 'Enter an email address, for example name@example.com.');
    setSaved(valid);
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <SafeAreaView style={[styles.fill, { backgroundColor: theme.surface }]}>
        <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
          <Text role="heading" style={[styles.title, { color: theme.text }]}>Account settings</Text>
          <TextField
            label="Email"
            help="We send receipts to this address."
            error={error}
            value={email}
            onChangeText={(value) => { setEmail(value); setSaved(false); }}
            onSubmitEditing={save}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
          />
          <Button label="Save changes" onPress={save} />
          <Button label="Cancel" variant="secondary" onPress={() => { setEmail(''); setError(undefined); setSaved(false); }} />
          <Button label="Delete account" variant="danger" onPress={() => {}} />
          <Button label="Saving" loading onPress={() => {}} />
          <View accessibilityLiveRegion="polite" role="status">
            {saved && <Text style={[styles.saved, { color: theme.text }]}>Changes saved.</Text>}
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { padding: size.spaceMd, gap: size.spaceSm, width: '100%', maxWidth: 480, alignSelf: 'center' },
  title: { fontSize: size.fontTitle, fontWeight: '700', margin: size.focusRing * 2 },
  saved: { fontSize: size.fontBody, textAlign: 'center' },
});
