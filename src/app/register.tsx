
import { useRouter } from 'expo-router';
import { useState } from 'react';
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
import { supabase } from '../utils/supabase';

export default function RegisterScreen() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('client');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (loading) return;

    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Error', 'Please complete all fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Error', 'Please enter a valid email address.');
      return;
    }

    if (password.length < 8) {
      Alert.alert('Error', 'Use at least 8 characters.');
      return;
    }

    if (role === 'trainer') {
      Alert.alert(
        'Trainer Registration',
        'Trainer accounts require administrator approval.'
      );
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            full_name: name.trim(),
          },
        },
      });

      if (error) {
        Alert.alert('Registration Failed', error.message);
        return;
      }

      if (data.session) {
        const { error: signOutError } =
          await supabase.auth.signOut();

        if (signOutError) {
          Alert.alert('Account Created', signOutError.message);
          return;
        }

        Alert.alert(
          'Success',
          'Account created successfully!',
          [
            {
              text: 'OK',
              onPress: () => router.replace('/login'),
            },
          ]
        );
      } else {
        Alert.alert(
          'Check Your Email',
          'Please check your email for a confirmation link before logging in.',
          [
            {
              text: 'OK',
              onPress: () => router.replace('/login'),
            },
          ]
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
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.back}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.brand}>iFitCoach</Text>

      <Text style={styles.title}>Create Account</Text>

      <Text style={styles.subtitle}>
        Start your fitness journey today.
      </Text>

      <Text style={styles.label}>Full Name</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your name"
        placeholderTextColor="#64748B"
        autoCapitalize="words"
        value={name}
        onChangeText={setName}
        editable={!loading}
      />

      <Text style={styles.label}>Email Address</Text>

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

      <Text style={styles.label}>Password</Text>

      <TextInput
        style={styles.input}
        placeholder="Create a password"
        placeholderTextColor="#64748B"
        secureTextEntry
        autoCapitalize="none"
        value={password}
        onChangeText={setPassword}
        editable={!loading}
      />

      <Text style={styles.label}>Choose your role</Text>

      <View style={styles.roleContainer}>
        <TouchableOpacity
          style={[
            styles.roleButton,
            role === 'client' && styles.activeRole,
          ]}
          onPress={() => setRole('client')}
          disabled={loading}
        >
          <Text style={styles.roleIcon}>🏋️</Text>
          <Text style={styles.roleText}>Client</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.roleButton,
            role === 'trainer' && styles.activeRole,
          ]}
          onPress={() => setRole('trainer')}
          disabled={loading}
        >
          <Text style={styles.roleIcon}>📋</Text>
          <Text style={styles.roleText}>Trainer</Text>
        </TouchableOpacity>
      </View>

      {role === 'trainer' && (
        <Text style={styles.roleNotice}>
          Trainer accounts require administrator approval.
        </Text>
      )}

      <TouchableOpacity
        style={[
          styles.button,
          loading && styles.disabledButton,
        ]}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#0B1117" />
        ) : (
          <Text style={styles.buttonText}>
            Create Account
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => router.replace('/login')}
        disabled={loading}
      >
        <Text style={styles.footer}>
          Already have an account?
          <Text style={styles.link}> Log In</Text>
        </Text>
      </TouchableOpacity>
    </ScrollView>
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
    marginBottom: 25,
  },

  brand: {
    color: '#00C878',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#94A3B8',
    marginTop: 10,
    marginBottom: 25,
  },

  label: {
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 10,
  },

  input: {
    backgroundColor: '#17212B',
    color: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#293541',
    fontSize: 16,
  },

  roleContainer: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 25,
  },

  roleButton: {
    flex: 1,
    backgroundColor: '#17212B',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#293541',
    padding: 20,
    alignItems: 'center',
  },

  activeRole: {
    borderColor: '#00C878',
  },

  roleIcon: {
    fontSize: 30,
    marginBottom: 8,
  },

  roleText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  roleNotice: {
    color: '#FBBF24',
    fontSize: 13,
    marginBottom: 15,
    lineHeight: 20,
  },

  button: {
    backgroundColor: '#00C878',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonText: {
    color: '#0B1117',
    fontWeight: 'bold',
    fontSize: 17,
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
