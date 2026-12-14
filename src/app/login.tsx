
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
} from 'react-native';
import { supabase } from '../utils/supabase';

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (loading) return;

    if (!email.trim() || !password) {
      Alert.alert(
        'Error',
        'Please enter email and password.'
      );
      return;
    }

    setLoading(true);

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });

      if (error) {
        Alert.alert('Login Failed', error.message);
        return;
      }

      if (!data.user) {
        Alert.alert('Error', 'User not found.');
        return;
      }

      // Retrieve user profile
      const { data: profile, error: profileError } =
        await supabase
          .from('profiles')
          .select('full_name, role')
          .eq('id', data.user.id)
          .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();

        Alert.alert(
          'Profile Error',
          profileError?.message || 'Profile not found.'
        );
        return;
      }

      // Navigate according to database role
      if (profile.role === 'trainer') {
        router.replace('/trainer/dashboard');

      } else if (profile.role === 'client') {
        router.replace('/client/home');

      } else {
        await supabase.auth.signOut();

        Alert.alert(
          'Error',
          'Invalid user role.'
        );
      }

    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior="padding"
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          onPress={() => router.back()}
          disabled={loading}
        >
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.logo}>🏋️</Text>

        <Text style={styles.brand}>
          iFitCoach
        </Text>

        <Text style={styles.title}>
          Welcome Back
        </Text>

        <Text style={styles.subtitle}>
          Log in to continue your fitness journey.
        </Text>

        <Text style={styles.label}>
          Email Address
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          placeholderTextColor="#64748B"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
          editable={!loading}
        />

        <Text style={styles.label}>
          Password
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your password"
          placeholderTextColor="#64748B"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          value={password}
          onChangeText={setPassword}
          editable={!loading}
        />

        <TouchableOpacity
          style={[
            styles.button,
            loading && styles.disabledButton,
          ]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#0B1117" />
          ) : (
            <Text style={styles.buttonText}>
              Log In
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push('/register')}
          disabled={loading}
        >
          <Text style={styles.footer}>
            Don't have an account?
            <Text style={styles.link}>
              {' '}Sign Up
            </Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1117',
  },

  content: {
    paddingHorizontal: 25,
    paddingTop: 65,
    paddingBottom: 40,
  },

  back: {
    color: '#00C878',
    fontSize: 16,
    marginBottom: 30,
  },

  logo: {
    fontSize: 50,
    textAlign: 'center',
  },

  brand: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 40,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#94A3B8',
    fontSize: 15,
    marginTop: 10,
    marginBottom: 30,
  },

  label: {
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 10,
  },

  input: {
    backgroundColor: '#17212B',
    color: '#FFFFFF',
    borderRadius: 12,
    padding: 17,
    fontSize: 16,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: '#293541',
  },

  button: {
    backgroundColor: '#00C878',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 15,
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonText: {
    color: '#0B1117',
    fontSize: 17,
    fontWeight: 'bold',
  },

  footer: {
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 25,
  },

  link: {
    color: '#00C878',
    fontWeight: 'bold',
  },
});
