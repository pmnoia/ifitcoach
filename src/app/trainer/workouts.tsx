
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../utils/supabase';

type Workout = {
  id: string;
  title: string;
  description: string | null;
  client_id: string;
  assigned_date: string;
  status: string;
  client_name: string;
};

export default function TrainerWorkoutsScreen() {
  const router = useRouter();

  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadWorkouts = async () => {
    setLoading(true);
    setLoadError('');
    setWorkouts([]);

    try {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace('/login');
        return;
      }

      const { data: profile, error: profileError } =
        await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();

      if (profileError) throw profileError;

      if (profile.role !== 'trainer') {
        router.replace('/client/home');
        return;
      }

      const { data: assignments, error: assignmentError } =
        await supabase
          .from('workout_assignments')
          .select('id, title, description, client_id, assigned_date, status')
          .eq('trainer_id', data.user.id)
          .order('created_at', { ascending: false });

      if (assignmentError) throw assignmentError;

      if (!assignments?.length) return;

      const ids = [...new Set(
        assignments.map((item) => item.client_id)
      )];

      const { data: profiles, error: clientsError } =
        await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', ids);

      if (clientsError) throw clientsError;

      setWorkouts(
        assignments.map((item) => ({
          ...item,
          client_name:
            profiles?.find(
              (client) => client.id === item.client_id
            )?.full_name || 'Client',
        }))
      );

    } catch (error: any) {
      setLoadError(error.message || 'Unable to load workouts.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadWorkouts();
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={25} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.title}>Assigned Workouts</Text>

        <TouchableOpacity
          onPress={() => router.push('/trainer/create-workout')}
        >
          <Ionicons name="add-circle-outline" size={30} color="#00C878" />
        </TouchableOpacity>
      </View>

      <View style={styles.overview}>
        <Ionicons name="clipboard-outline" size={35} color="#00C878" />
        <Text style={styles.total}>
          {loading || loadError ? '—' : workouts.length}
        </Text>
        <Text style={styles.subtitle}>Total Assigned Workouts</Text>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#00C878"
          style={{ marginTop: 30 }}
        />
      ) : loadError ? (
        <View style={styles.empty}>
          <Text style={styles.subtitle}>{loadError}</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={loadWorkouts}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={workouts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshing={loading}
          onRefresh={loadWorkouts}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons
                name="clipboard-outline"
                size={55}
                color="#64748B"
              />
              <Text style={styles.workoutTitle}>No Workouts Yet</Text>
              <Text style={styles.subtitle}>
                Create your first workout assignment.
              </Text>

              <TouchableOpacity
                style={styles.button}
                onPress={() => router.push('/trainer/create-workout')}
              >
                <Text style={styles.buttonText}>Create Workout</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.status}>
                {item.status.replace('_', ' ').toUpperCase()}
              </Text>

              <Text style={styles.workoutTitle}>{item.title}</Text>

              <Text style={styles.subtitle}>
                Client: {item.client_name}
              </Text>

              {!!item.description && (
                <Text style={styles.description}>
                  {item.description}
                </Text>
              )}

              <View style={styles.dateRow}>
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color="#94A3B8"
                />
                <Text style={styles.subtitle}>
                  {item.assigned_date}
                </Text>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1117',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 22,
    gap: 10,
  },
  title: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  overview: {
    backgroundColor: '#12352A',
    marginHorizontal: 22,
    padding: 22,
    borderRadius: 18,
  },
  total: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: 'bold',
    marginTop: 12,
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 7,
  },
  list: {
    padding: 22,
  },
  card: {
    backgroundColor: '#17212B',
    padding: 20,
    borderRadius: 16,
    marginBottom: 15,
  },
  status: {
    color: '#00C878',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  workoutTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold',
    marginTop: 12,
  },
  description: {
    color: '#CBD5E1',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 15,
  },
  empty: {
    padding: 25,
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#00C878',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
  },
  buttonText: {
    color: '#0B1117',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
