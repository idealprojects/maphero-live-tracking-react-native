import {
  LiveTrackingError,
  MapHeroLiveTracking,
  type LiveTrackingConfig,
} from '@mapngin/maphero-live-tracking';
import { useCallback, useEffect, useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';

// Your key from the MapHero Console. A publishable key is meant to be shipped in an app.
const config: LiveTrackingConfig = {
  publishableKey: 'mh_pk_your_publishable_key',
  userId: 'user-123',
  timeIntervalSeconds: 10,
  androidNotification: {
    title: 'On duty',
    text: 'Your location is shared with your dispatcher.',
  },
};

export default function App() {
  const [summary, setSummary] = useState('');
  const [log, setLog] = useState<string[]>([]);

  const refresh = useCallback(async () => {
    setSummary(
      [
        `Tracking: ${await MapHeroLiveTracking.isTracking()}`,
        `Status: ${await MapHeroLiveTracking.getTrackingStatus()}`,
        `Permission: ${await MapHeroLiveTracking.getPermissionStatus()}`,
        `Waiting: ${await MapHeroLiveTracking.getPendingLocationCount()}`,
      ].join('\n'),
    );
  }, []);

  const show = useCallback(
    (line: string) => {
      const time = new Date().toLocaleTimeString();
      setLog(lines => [`${time}  ${line}`, ...lines].slice(0, 100));
      refresh();
    },
    [refresh],
  );

  const attempt = useCallback(
    async (action: () => Promise<void>) => {
      try {
        await action();
        refresh();
      } catch (error) {
        const { code, message } = error as LiveTrackingError;
        show(`${code}: ${message}`);
      }
    },
    [refresh, show],
  );

  useEffect(() => {
    const subscriptions = [
      MapHeroLiveTracking.addLocationListener(l =>
        show(
          `${l.latitude.toFixed(5)}, ${l.longitude.toFixed(5)}` +
            `  ±${Math.round(l.accuracy ?? 0)} m`,
        ),
      ),
      MapHeroLiveTracking.addStatusListener(s => show(`Status: ${s}`)),
      MapHeroLiveTracking.addErrorListener(e =>
        show(`${e.code}: ${e.message}`),
      ),
    ];
    // Configuring never starts tracking. In a real app, do this once you know who the user is.
    attempt(async () => {
      await MapHeroLiveTracking.setLoggingEnabled(true);
      await MapHeroLiveTracking.configure(config);
    });
    return () => subscriptions.forEach(s => s.remove());
  }, [attempt, show]);

  const requestPermissions = () =>
    attempt(async () => {
      const status = await MapHeroLiveTracking.requestPermissions({
        includeBackground: true,
      });
      show(`Permission: ${status}`);
    });

  return (
    <View style={styles.screen}>
      <Text style={styles.text}>{summary}</Text>
      <Button title="Allow location" onPress={requestPermissions} />
      <Button
        title="Start tracking"
        onPress={() => attempt(MapHeroLiveTracking.startTracking)}
      />
      <Button
        title="Stop tracking"
        onPress={() => attempt(MapHeroLiveTracking.stopTracking)}
      />
      <ScrollView>
        {log.map((line, index) => (
          <Text key={log.length - index} style={styles.text}>
            {line}
          </Text>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    gap: 12,
    padding: 16,
    paddingTop: 64,
    backgroundColor: 'white',
  },
  text: { color: 'black' },
});
