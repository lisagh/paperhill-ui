import { StyleSheet, View } from 'react-native';
import { size } from '../tokens.generated';
import { IconButton } from './IconButton';
import { TextField } from './TextField';

export type SearchFieldProps = { label: string; value: string; onChange: (value: string) => void; onSearch: () => void; help?: string };

/** Return on the keyboard and the button both search. */
export function SearchField({ label, value, onChange, onSearch, help }: SearchFieldProps) {
  return (
    <View role={'search' as 'form'} style={styles.row}>
      <View style={styles.field}>
        <TextField label={label} help={help} value={value} onChangeText={onChange} onSubmitEditing={onSearch} inputMode="search" returnKeyType="search" autoCapitalize="none" />
      </View>
      <View style={styles.button}><IconButton label={`Search: ${label}`} icon="search" variant="primary" onPress={onSearch} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  field: { flex: 1 },
  button: { marginTop: size.fontSmall * 1.2 },
});
