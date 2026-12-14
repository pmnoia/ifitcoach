
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../utils/supabase';

export default function ClientHomeScreen() {
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    loadProfile();

    const { data: listener } =
      supabase.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') {
          setAuthorized(false);
          router.replace('/login');
        }
      });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Load client profile
  const loadProfile = async () => {
    try {
      const { data, error } =
        await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace('/login');
        return;
      }

      const { data: profile, error: profileError } =
        await supabase
          .from('profiles')
          .select('full_name, role')
          .eq('id', data.user.id)
          .single();

      if (profileError || !profile) {
        Alert.alert(
          'Profile Error',
          'Unable to load your profile.'
        );

        router.replace('/login');
        return;
      }

      if (profile.role !== 'client') {
        Alert.alert(
          'Access Restricted',
          'This dashboard is for clients.'
        );

        router.replace('/login');
        return;
      }

      setFullName(profile.full_name);
      setAuthorized(true);

    } catch {
      Alert.alert(
        'Error',
        'Unable to load dashboard.'
      );

      router.replace('/login');

    } finally {
      setLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            const { error } =
              await supabase.auth.signOut();

            if (error) {
              Alert.alert('Error', error.message);
              return;
            }

            setAuthorized(false);
            router.replace('/login');
          },
        },
      ]
    );
  };

  // Features under development
  const comingSoon = (feature: string) => {
    Alert.alert(
      feature,
      'This feature is currently under development.'
    );
  };

  // Loading screen
  if (loading || !authorized) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#00C878"
        />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.brandContainer}>
          <Ionicons
            name="barbell"
            size={30}
            color="#00C878"
          />

          <Text style={styles.brand}>
            iFitCoach
          </Text>
        </View>

        <TouchableOpacity onPress={handleLogout}>
          <Ionicons
            name="log-out-outline"
            size={27}
            color="#94A3B8"
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >

        {/* Greeting */}
        <Text style={styles.welcome}>
          WELCOME BACK
        </Text>

        <Text style={styles.greeting}>
          Hi, {fullName}
        </Text>

        <Text style={styles.subtitle}>
          Ready to achieve your goals?
        </Text>

        {/* Today's Workout */}
        <View style={styles.workoutCard}>
          <Text style={styles.cardLabel}>
            TODAY'S TRAINING
          </Text>

          <Text style={styles.workoutTitle}>
            Full Body Strength
          </Text>

          <Text style={styles.workoutDescription}>
            Squat · Push-up · Plank
          </Text>

          <Text style={styles.demoLabel}>
            Sample workout
          </Text>

          <View style={styles.workoutInfo}>
            <View style={styles.infoItem}>
              <Ionicons
                name="time-outline"
                size={18}
                color="#00C878"
              />

              <Text style={styles.infoText}>
                25 min
              </Text>
            </View>

            <View style={styles.infoItem}>
              <Ionicons
                name="barbell-outline"
                size={18}
                color="#00C878"
              />

              <Text style={styles.infoText}>
                3 exercises
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.startButton}
            onPress={() => router.push('/client/assignments')}
          >
            <Text style={styles.startButtonText}>
              Start Workout
            </Text>

            <Ionicons
              name="arrow-forward"
              size={20}
              color="#0B1117"
            />
          </TouchableOpacity>
        </View>

        {/* Personal Trainer */}
        <Text style={styles.sectionTitle}>
          Personal Trainer
        </Text>

        <TouchableOpacity
          style={styles.modeCard}
          onPress={() =>
            router.push('/client/connect-trainer')
          }
        >
          <View style={styles.gymIcon}>
            <Ionicons
              name="people-outline"
              size={28}
              color="#00C878"
            />
          </View>

          <View style={styles.modeInfo}>
            <Text style={styles.modeTitle}>
              My Trainer
            </Text>

            <Text style={styles.modeDescription}>
              Connect or view your trainer
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={22}
            color="#94A3B8"
          />
        </TouchableOpacity>

        {/* Training Modes */}
        <Text style={styles.sectionTitle}>
          Training Modes
        </Text>

        {/* Gym Training */}
        <TouchableOpacity
          style={styles.modeCard}
          onPress={() =>
            router.push('/client/exercises')
          }
        >
          <View style={styles.gymIcon}>
            <Ionicons
              name="barbell"
              size={28}
              color="#00C878"
            />
          </View>

          <View style={styles.modeInfo}>
            <Text style={styles.modeTitle}>
              Gym Training
            </Text>

            <Text style={styles.modeDescription}>
              Strength & conditioning
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={22}
            color="#94A3B8"
          />
        </TouchableOpacity>

        {/* Muay Thai */}
        <TouchableOpacity
          style={styles.modeCard}
          onPress={() => comingSoon('Muay Thai')}
        >
          <View style={styles.muayThaiIcon}>
            <Ionicons
              name="fitness"
              size={28}
              color="#F04444"
            />
          </View>

          <View style={styles.modeInfo}>
            <Text style={styles.modeTitle}>
              Muay Thai
            </Text>

            <Text style={styles.modeDescription}>
              Coming soon
            </Text>
          </View>

          <Ionicons
            name="lock-closed-outline"
            size={20}
            color="#94A3B8"
          />
        </TouchableOpacity>

        {/* Progress */}
        <Text style={styles.sectionTitle}>
          Your Progress
        </Text>

        <View style={styles.statsContainer}>

          <View style={styles.statCard}>
            <Ionicons
              name="pulse"
              size={26}
              color="#00C878"
            />

            <Text style={styles.statNumber}>
              0
            </Text>

            <Text style={styles.statLabel}>
              Completed Sessions
            </Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons
              name="flame-outline"
              size={26}
              color="#00C878"
            />

            <Text style={styles.statNumber}>
              0
            </Text>

            <Text style={styles.statLabel}>
              Training Minutes
            </Text>
          </View>

        </View>

        <Text style={styles.demoLabel}>
          Progress tracking will be connected
          after workout result saving is implemented.
        </Text>

      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>

        {/* Home */}
        <TouchableOpacity style={styles.navItem}>
          <Ionicons
            name="home"
            size={24}
            color="#00C878"
          />

          <Text style={styles.activeNavText}>
            Home
          </Text>
        </TouchableOpacity>

        {/* Training */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() =>
            router.push('/client/exercises')
          }
        >
          <Ionicons
            name="barbell-outline"
            size={24}
            color="#94A3B8"
          />

          <Text style={styles.navText}>
            Training
          </Text>
        </TouchableOpacity>

        {/* Progress */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => comingSoon('Progress')}
        >
          <Ionicons
            name="stats-chart-outline"
            size={24}
            color="#94A3B8"
          />

          <Text style={styles.navText}>
            Progress
          </Text>
        </TouchableOpacity>

        {/* Profile */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => comingSoon('Profile')}
        >
          <Ionicons
            name="person-outline"
            size={24}
            color="#94A3B8"
          />

          <Text style={styles.navText}>
            Profile
          </Text>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1117',
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: '#0B1117',
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 15,
  },

  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  brand: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },

  content: {
    paddingHorizontal: 22,
    paddingBottom: 25,
  },

  welcome: {
    color: '#00C878',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 2,
    marginTop: 15,
  },

  greeting: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 8,
  },

  subtitle: {
    color: '#94A3B8',
    fontSize: 15,
    marginTop: 8,
    marginBottom: 25,
  },

  workoutCard: {
    backgroundColor: '#12352A',
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: '#1C5942',
  },

  cardLabel: {
    color: '#00C878',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  workoutTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 12,
  },

  workoutDescription: {
    color: '#B4C9BF',
    fontSize: 14,
    marginTop: 8,
  },

  demoLabel: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 8,
  },

  workoutInfo: {
    flexDirection: 'row',
    gap: 20,
    marginVertical: 20,
  },

  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  infoText: {
    color: '#FFFFFF',
    fontSize: 13,
  },

  startButton: {
    backgroundColor: '#00C878',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },

  startButtonText: {
    color: '#0B1117',
    fontWeight: 'bold',
    fontSize: 16,
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 28,
    marginBottom: 15,
  },

  modeCard: {
    backgroundColor: '#17212B',
    borderRadius: 15,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  gymIcon: {
    backgroundColor: '#12352A',
    padding: 13,
    borderRadius: 12,
  },

  muayThaiIcon: {
    backgroundColor: '#382124',
    padding: 13,
    borderRadius: 12,
  },

  modeInfo: {
    flex: 1,
    marginLeft: 15,
  },

  modeTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },

  modeDescription: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 5,
  },

  statsContainer: {
    flexDirection: 'row',
    gap: 12,
  },

  statCard: {
    flex: 1,
    backgroundColor: '#17212B',
    padding: 18,
    borderRadius: 15,
  },

  statNumber: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 12,
  },

  statLabel: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 5,
  },

  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#293541',
    backgroundColor: '#0B1117',
  },

  navItem: {
    alignItems: 'center',
    gap: 5,
  },

  navText: {
    color: '#94A3B8',
    fontSize: 11,
  },

  activeNavText: {
    color: '#00C878',
    fontSize: 11,
    fontWeight: 'bold',
  },
});
