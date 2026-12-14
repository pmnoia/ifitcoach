
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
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

export default function TrainerDashboardScreen() {
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [totalClients, setTotalClients] = useState<number | null>(null);
  const [loadError, setLoadError] = useState('');

  // Load trainer profile and connected clients
  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setAuthorized(false);
    setLoadError('');
    setTotalClients(null);

    try {
      const { data, error } = await supabase.auth.getUser();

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
        throw new Error(
          profileError?.message || 'Profile not found.'
        );
      }

      if (profile.role !== 'trainer') {
        Alert.alert(
          'Access Restricted',
          'This dashboard is for approved trainers.'
        );

        router.replace('/client/home');
        return;
      }

      setFullName(profile.full_name);
      setAuthorized(true);

      // Count real connected clients
      const { count, error: countError } =
        await supabase
          .from('trainer_clients')
          .select('id', {
            count: 'exact',
            head: true,
          })
          .eq('trainer_id', data.user.id);

      if (countError) {
        setTotalClients(null);
      } else {
        setTotalClients(count ?? 0);
      }

    } catch (error: any) {
      setLoadError(
        error.message || 'Unable to load dashboard.'
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  // Refresh dashboard when returning to this screen
  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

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

  // Quick action navigation
  const handleAction = (title: string) => {
  if (title === 'Invite Client') {
    router.push('/trainer/invite');
  } else if (title === 'Manage Clients') {
    router.push('/trainer/clients');
  } else if (title === 'Create Workout') {
    router.push('/trainer/create-workout');
  } else {
    comingSoon(title);
  }
};

  const statistics = [
    {
      icon: 'people-outline' as const,
      value: totalClients === null
        ? '—'
        : String(totalClients),
      label: 'Total Clients',
    },
    {
      icon: 'clipboard-outline' as const,
      value: '—',
      label: 'Assigned Workouts',
    },
    {
      icon: 'checkmark-circle-outline' as const,
      value: '—',
      label: 'Completed Sessions',
    },
    {
      icon: 'pulse-outline' as const,
      value: '—',
      label: 'Active Clients',
    },
  ];

  const actions = [
    {
      icon: 'person-add-outline' as const,
      title: 'Invite Client',
      description: 'Connect with new clients',
    },
    {
      icon: 'add-circle-outline' as const,
      title: 'Create Workout',
      description: 'Build personalized workouts',
    },
    {
      icon: 'people-outline' as const,
      title: 'Manage Clients',
      description: 'View and manage your clients',
    },
    {
      icon: 'stats-chart-outline' as const,
      title: 'Review Performance',
      description: 'Monitor client progress',
    },
  ];

  // Loading screen
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#00C878"
        />

        <Text style={styles.loadingText}>
          Loading dashboard...
        </Text>
      </View>
    );
  }

  // Error screen
  if (loadError) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Ionicons
          name="alert-circle-outline"
          size={55}
          color="#F04444"
        />

        <Text style={styles.errorTitle}>
          Dashboard Error
        </Text>

        <Text style={styles.loadingText}>
          {loadError}
        </Text>

        <TouchableOpacity
          style={styles.retryButton}
          onPress={loadDashboard}
        >
          <Text style={styles.retryText}>
            Try Again
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.greenText}>
            Log Out
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (!authorized) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator color="#00C878" />
      </SafeAreaView>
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

        <TouchableOpacity
          onPress={handleLogout}
          accessibilityLabel="Log out"
        >
          <Ionicons
            name="log-out-outline"
            size={28}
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
          TRAINER DASHBOARD
        </Text>

        <Text style={styles.greeting}>
          Welcome, Coach {fullName}
        </Text>

        <Text style={styles.subtitle}>
          Manage your clients and training programs.
        </Text>

        {/* Approved Trainer */}
        <View style={styles.trainerCard}>
          <View style={styles.trainerIcon}>
            <Ionicons
              name="shield-checkmark-outline"
              size={30}
              color="#00C878"
            />
          </View>

          <View style={styles.trainerInfo}>
            <Text style={styles.trainerTitle}>
              Approved Trainer
            </Text>

            <Text style={styles.trainerDescription}>
              Gym Coaching
            </Text>
          </View>

          <Ionicons
            name="checkmark-circle"
            size={24}
            color="#00C878"
          />
        </View>

        {/* Statistics */}
        <Text style={styles.sectionTitle}>
          Overview
        </Text>

        <View style={styles.statsContainer}>
          {statistics.map((item) => (
            <View
              key={item.label}
              style={styles.statCard}
            >
              <Ionicons
                name={item.icon}
                size={27}
                color="#00C878"
              />

              <Text style={styles.statNumber}>
                {item.value}
              </Text>

              <Text style={styles.statLabel}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>

        <Text style={styles.notice}>
          Total Clients uses real database records.
          Other statistics will be available after
          implementing workout assignments.
        </Text>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>
          Quick Actions
        </Text>

        {actions.map((item) => (
          <TouchableOpacity
            key={item.title}
            style={styles.actionCard}
            onPress={() => handleAction(item.title)}
          >
            <View style={styles.actionIcon}>
              <Ionicons
                name={item.icon}
                size={25}
                color="#00C878"
              />
            </View>

            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>
                {item.title}
              </Text>

              <Text style={styles.actionDescription}>
                {item.description}
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={22}
              color="#94A3B8"
            />
          </TouchableOpacity>
        ))}

        {/* Recent Activity */}
        <Text style={styles.sectionTitle}>
          Recent Activity
        </Text>

        <View style={styles.emptyCard}>
          <Ionicons
            name="time-outline"
            size={40}
            color="#64748B"
          />

          <Text style={styles.emptyTitle}>
            No activity to display
          </Text>

          <Text style={styles.emptyDescription}>
            Client workout activity will appear here
            once the assignment system is connected.
          </Text>
        </View>

      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>

        {/* Home */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={loadDashboard}
        >
          <Ionicons
            name="home"
            size={24}
            color="#00C878"
          />

          <Text style={styles.activeNavText}>
            Home
          </Text>
        </TouchableOpacity>

        {/* Clients */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/trainer/clients')}
        >
          <Ionicons
            name="people-outline"
            size={24}
            color="#94A3B8"
          />

          <Text style={styles.navText}>
            Clients
          </Text>
        </TouchableOpacity>

        {/* Workouts */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/trainer/workouts')}
        >
          <Ionicons
            name="clipboard-outline"
            size={24}
            color="#94A3B8"
          />

          <Text style={styles.navText}>
            Workouts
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
    padding: 25,
    gap: 15,
  },

  loadingText: {
    color: '#94A3B8',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },

  errorTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },

  retryButton: {
    backgroundColor: '#00C878',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 12,
  },

  retryText: {
    color: '#0B1117',
    fontSize: 16,
    fontWeight: 'bold',
  },

  greenText: {
    color: '#00C878',
    fontSize: 15,
    fontWeight: '600',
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
    fontWeight: 'bold',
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
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 25,
  },

  trainerCard: {
    backgroundColor: '#12352A',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1C5942',
    gap: 15,
  },

  trainerIcon: {
    backgroundColor: '#1C5942',
    padding: 12,
    borderRadius: 12,
  },

  trainerInfo: {
    flex: 1,
  },

  trainerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },

  trainerDescription: {
    color: '#B4C9BF',
    fontSize: 13,
    marginTop: 5,
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold',
    marginTop: 28,
    marginBottom: 16,
  },

  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },

  statCard: {
    width: '48%',
    backgroundColor: '#17212B',
    borderRadius: 16,
    padding: 18,
  },

  statNumber: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 12,
  },

  statLabel: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 5,
  },

  notice: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 12,
  },

  actionCard: {
    backgroundColor: '#17212B',
    borderRadius: 15,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    marginBottom: 12,
  },

  actionIcon: {
    backgroundColor: '#12352A',
    width: 50,
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  actionInfo: {
    flex: 1,
  },

  actionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  actionDescription: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 5,
  },

  emptyCard: {
    backgroundColor: '#17212B',
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
  },

  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 12,
  },

  emptyDescription: {
    color: '#94A3B8',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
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
