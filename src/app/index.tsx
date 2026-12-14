import { useRouter } from 'expo-router';
import {
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.logoContainer}>
        <Text style={styles.logo}>🏋️</Text>
        <Text style={styles.appName}>iFitCoach</Text>
        <Text style={styles.subtitle}>
          Gym & Muay Thai AI Coach
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.heading}>
          Train Smarter.
        </Text>

        <Text style={styles.greenHeading}>
          Become Stronger.
        </Text>

        <Text style={styles.description}>
          Personalized training, real-time AI coaching
          and professional trainer support.
        </Text>
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.push('/register')}
        >
          <Text style={styles.primaryText}>
            Get Started
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push('/login')}
        >
          <Text style={styles.secondaryText}>
            Log In
          </Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          Senior Project 2 • iFitCoach
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1117',
    paddingHorizontal: 25,
    paddingTop: 90,
    paddingBottom: 40,
    justifyContent: 'space-between',
  },

  logoContainer: {
    alignItems: 'center',
  },

  logo: {
    fontSize: 65,
    marginBottom: 15,
  },

  appName: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  subtitle: {
    fontSize: 16,
    color: '#94A3B8',
    marginTop: 8,
  },

  content: {
    marginVertical: 30,
  },

  heading: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  greenHeading: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#00C878',
  },

  description: {
    fontSize: 16,
    color: '#94A3B8',
    lineHeight: 25,
    marginTop: 20,
  },

  buttons: {
    gap: 15,
  },

  primaryButton: {
    backgroundColor: '#00C878',
    padding: 18,
    borderRadius: 14,
    alignItems: 'center',
  },

  primaryText: {
    color: '#0B1117',
    fontSize: 17,
    fontWeight: 'bold',
  },

  secondaryButton: {
    borderWidth: 1.5,
    borderColor: '#00C878',
    padding: 18,
    borderRadius: 14,
    alignItems: 'center',
  },

  secondaryText: {
    color: '#00C878',
    fontSize: 17,
    fontWeight: 'bold',
  },

  footer: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 10,
  },
});
