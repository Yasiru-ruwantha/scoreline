import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';

type Props = {
  title: string;
  message: string;
  actionLabel?: string; // button text; the button is hidden when omitted
  onAction?: () => void;
};

// Shown when a search or filter matches nothing. Purely presentational:
// the parent decides which text and action to pass in.
function EmptyState({ title, message, actionLabel, onAction }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🔍</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 24 },
  icon: { fontSize: 40, marginBottom: 12 },
  title: { fontSize: 18, fontWeight: '600', color: '#111827', textAlign: 'center' },
  message: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 12,
  },
});

export default EmptyState;
