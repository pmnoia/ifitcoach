
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../utils/supabase';

export default function ConnectTrainerScreen() {
  const router = useRouter();

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [connected, setConnected] = useState(false);
  const [trainerName, setTrainerName] = useState('');
  const [loadError, setLoadError] = useState('');

  const loadTrainer = async () => {
    setChecking(true);
    setLoadError('');

    try {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace('/login');
        return;
      }

      const { data: connection, error: connectionError } =
        await supabase
          .from('trainer_clients')
          .select('trainer_id')
          .eq('client_id', data.user.id)
          .maybeSingle();

      if (connectionError) throw connectionError;

      setConnected(!!connection);
      setTrainerName('');

      if (connection) {
        const { data: trainer, error: trainerError } =
          await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', connection.trainer_id)
            .single();

        if (trainerError) throw trainerError;

        setTrainerName(trainer.full_name);
      }
    } catch (error: any) {
      setLoadError(error.message || 'Unable to load trainer.');
    } finally {
      setChecking(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadTrainer();
    }, [])
  );

  const connectTrainer = async () => {
    if (loading || connected) return;

    const cleanedCode = code.trim().toUpperCase();

    if (!/^[A-F0-9]{32}$/.test(cleanedCode)) {
      Alert.alert(
        'Invalid Code',
        'Please enter the complete invitation code.'
      );
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.rpc('join_trainer', {
        invite_code: cleanedCode,
      });

      if (error) throw error;

      setConnected(true);
      setCode('');

      await loadTrainer();

      Alert.alert(
        'Successfully Connected',
        'You are now connected to your trainer.'
      );
    } catch (error: any) {
      Alert.alert(
        'Connection Failed',
        error.message || 'Unable to connect.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity
          style={styles.back}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#00C878" />
          <Text style={styles.greenText}>Back</Text>
        </TouchableOpacity>

        <Text style={styles.label}>PERSONAL COACHING</Text>
        <Text style={styles.title}>Connect Trainer</Text>

        <Text style={styles.subtitle}>
          Connect with your trainer to receive personalized workouts.
        </Text>

        <View style={styles.hero}>
          <Ionicons
            name="people-outline"
            size={80}
            color="#00C878"
          />
        </View>

        {checking ? (
          <ActivityIndicator size="large" color="#00C878" />
        ) : loadError ? (
          <View style={styles.card}>
            <Text style={styles.subtitle}>{loadError}</Text>
            <TouchableOpacity
              style={styles.button}
              onPress={loadTrainer}
            >
              <Text style={styles.buttonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : connected ? (
          <View style={styles.card}>
            <Ionicons
              name="checkmark-circle"
              size={50}
              color="#00C878"
            />

            <Text style={styles.connectedTitle}>
              Successfully Connected
            </Text>

            <Text style={styles.subtitle}>Your trainer</Text>

            <Text style={styles.trainerName}>
              {trainerName || 'Connected Trainer'}
            </Text>

            <TouchableOpacity
              style={styles.button}
              onPress={() => router.replace('/client/home')}
            >
              <Text style={styles.buttonText}>
                Back to Dashboard
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.inputLabel}>
              Invitation Code
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter invitation code"
              placeholderTextColor="#64748B"
              value={code}
              onChangeText={setCode}
              autoCapitalize="characters"
              autoCorrect={false}
              editable={!loading}
              maxLength={32}
            />

            <TouchableOpacity
              style={[styles.button, loading && { opacity: 0.5 }]}
              onPress={connectTrainer}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#0B1117" />
              ) : (
                <Text style={styles.buttonText}>
                  Connect to Trainer
                </Text>
              )}
            </TouchableOpacity>

            <Text style={styles.notice}>
              Ask your trainer for an invitation code.
              You can connect to one trainer at a time.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1117',
  },
  content: {
    padding: 22,
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 30,
  },
  greenText: {
    color: '#00C878',
    fontSize: 16,
    fontWeight: '600',
  },
  label: {
    color: '#00C878',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 10,
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 15,
    lineHeight: 22,
    marginVertical: 15,
  },
  hero: {
    backgroundColor: '#12352A',
    height: 180,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#17212B',
    padding: 20,
    borderRadius: 18,
  },
  inputLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#0B1117',
    borderWidth: 1,
    borderColor: '#293541',
    borderRadius: 12,
    padding: 16,
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#00C878',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#0B1117',
    fontSize: 16,
    fontWeight: 'bold',
  },
  notice: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 15,
  },
  connectedTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 15,
  },
  trainerName: {
    color: '#00C878',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 25,
  },
});
