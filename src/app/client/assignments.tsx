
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

type Assignment = {
  id: string;
  title: string;
  description: string | null;
  assigned_date: string;
  status: string;
  trainer_id: string;
  trainer_name: string;
};

export default function ClientAssignmentsScreen() {
  const router = useRouter();

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadAssignments = async () => {
    setLoading(true);
    setLoadError('');
    setAssignments([]);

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

      if (profile.role !== 'client') {
        router.replace('/trainer/dashboard');
        return;
      }

      const { data: workouts, error: workoutError } =
        await supabase
          .from('workout_assignments')
          .select('id, title, description, assigned_date, status, trainer_id')
          .eq('client_id', data.user.id)
          .order('assigned_date', { ascending: false });

      if (workoutError) throw workoutError;

      if (!workouts?.length) return;

      const ids = [...new Set(
        workouts.map((item) => item.trainer_id)
      )];

      const { data: trainers, error: trainerError } =
        await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', ids);

      if (trainerError) throw trainerError;

      setAssignments(
        workouts.map((item) => ({
          ...item,
          trainer_name:
            trainers?.find(
              (trainer) => trainer.id === item.trainer_id
            )?.full_name || 'Your Trainer',
        }))
      );

    } catch (error: any) {
      setLoadError(error.message || 'Unable to load assignments.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadAssignments();
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={25} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.title}>My Workouts</Text>

        <TouchableOpacity onPress={loadAssignments}>
          <Ionicons name="refresh-outline" size={25} color="#00C878" />
        </TouchableOpacity>
      </View>

      <Text style={styles.subtitle}>
        Personalized workouts assigned by your trainer.
      </Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#00C878"
          style={{ marginTop: 30 }}
        />
      ) : loadError ? (
        <View style={styles.empty}>
          <Text style={styles.description}>{loadError}</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={loadAssignments}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={assignments}
          keyExtractor={(item) => item.id}
          refreshing={loading}
          onRefresh={loadAssignments}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons
                name="clipboard-outline"
                size={65}
                color="#64748B"
              />
              <Text style={styles.workoutTitle}>
                No Assigned Workouts
              </Text>
              <Text style={styles.description}>
                Your trainer's workouts will appear here.
              </Text>

              <TouchableOpacity
                style={styles.button}
                onPress={() => router.push('/client/connect-trainer')}
              >
                <Text style={styles.buttonText}>My Trainer</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.status}>
                {item.status.replace('_', ' ').toUpperCase()}
              </Text>

              <Text style={styles.workoutTitle}>{item.title}</Text>

              <Text style={styles.description}>
                Coach {item.trainer_name}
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
                  color="#00C878"
                />
                <Text style={styles.description}>
                  {item.assigned_date}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.button}
                onPress={() =>
                  router.push({
                    pathname: '/client/assignment/[id]',
                    params: { id: item.id },
                  })
                }
              >
                <Text style={styles.buttonText}>View Workout</Text>
                <Ionicons
                  name="arrow-forward"
                  size={20}
                  color="#0B1117"
                />
              </TouchableOpacity>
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
  },
  title: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 14,
    marginHorizontal: 22,
    marginBottom: 15,
  },
  list: {
    padding: 22,
  },
  card: {
    backgroundColor: '#12352A',
    borderWidth: 1,
    borderColor: '#1C5942',
    borderRadius: 18,
    padding: 22,
    marginBottom: 18,
  },
  status: {
    color: '#00C878',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  workoutTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 12,
  },
  description: {
    color: '#B4C9BF',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 8,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  button: {
    backgroundColor: '#00C878',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 20,
  },
  buttonText: {
    color: '#0B1117',
    fontSize: 16,
    fontWeight: 'bold',
  },
  empty: {
    alignItems: 'center',
    padding: 25,
    marginTop: 20,
  },
});
