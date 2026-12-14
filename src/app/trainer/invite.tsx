
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../utils/supabase';

export default function InviteClientScreen() {
  const router = useRouter();

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const generateCode = async () => {
    if (loading) return;

    setLoading(true);

    try {
      const { data, error } = await supabase.rpc(
        'create_trainer_invite'
      );

      if (error) throw error;

      if (typeof data !== 'string' || !data) {
        throw new Error('No invitation code received.');
      }

      setCode(data);
    } catch (error: any) {
      Alert.alert(
        'Invitation Error',
        error.message || 'Unable to generate code.'
      );
    } finally {
      setLoading(false);
    }
  };

  const shareCode = async () => {
    if (!code) return;

    try {
      await Share.share({
        message:
          `Join me on iFitCoach!\n\n` +
          `Invitation code:\n${code}\n\n` +
          `Open iFitCoach and select Connect Trainer.\n` +
          `This code expires after 24 hours.`,
      });
    } catch {
      Alert.alert('Error', 'Unable to share invitation.');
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

        <Text style={styles.label}>CLIENT MANAGEMENT</Text>
        <Text style={styles.title}>Invite Client</Text>

        <Text style={styles.subtitle}>
          Connect with your clients using a secure invitation code.
        </Text>

        <View style={styles.hero}>
          <Ionicons
            name="person-add-outline"
            size={75}
            color="#00C878"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Invitation Code</Text>

          <Text selectable style={styles.code}>
            {code || 'Not generated yet'}
          </Text>

          <Text style={styles.subtitle}>
            Valid for 24 hours. Each code can only be used once.
          </Text>

          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.5 }]}
            onPress={generateCode}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#0B1117" />
            ) : (
              <Text style={styles.buttonText}>
                {code ? 'Generate New Code' : 'Generate Code'}
              </Text>
            )}
          </TouchableOpacity>

          {!!code && (
            <TouchableOpacity
              style={styles.shareButton}
              onPress={shareCode}
            >
              <Ionicons
                name="share-social-outline"
                size={22}
                color="#00C878"
              />
              <Text style={styles.greenText}>
                Share Invitation
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.sectionTitle}>How It Works</Text>

        {[
          'Generate a unique invitation code.',
          'Share the code with your client.',
          'Ask your client to open Connect Trainer.',
          'Your client enters the code to connect.',
        ].map((item, index) => (
          <View style={styles.step} key={index}>
            <View style={styles.number}>
              <Text style={styles.greenText}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{item}</Text>
          </View>
        ))}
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
    fontWeight: '600',
    fontSize: 15,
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
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 20,
  },
  hero: {
    backgroundColor: '#12352A',
    borderRadius: 20,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#17212B',
    padding: 20,
    borderRadius: 18,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
  },
  code: {
    color: '#00C878',
    backgroundColor: '#0B1117',
    padding: 18,
    borderRadius: 12,
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 15,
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
  shareButton: {
    borderWidth: 1,
    borderColor: '#00C878',
    padding: 15,
    borderRadius: 12,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 25,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginBottom: 20,
  },
  number: {
    backgroundColor: '#12352A',
    width: 35,
    height: 35,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    flex: 1,
    color: '#CBD5E1',
    fontSize: 15,
    lineHeight: 22,
  },
});
