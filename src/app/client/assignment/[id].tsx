
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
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
import { exercises } from '../../../constants/exercises';
import { supabase } from '../../../utils/supabase';

type Assignment = {
  id: string;
  title: string;
  description: string | null;
  assigned_date: string;
  status: string;
};

type AssignedExercise = {
  id: string;
  exercise_id: string;
  sets: number;
  reps: number | null;
  duration: number | null;
  rest_seconds: number;
  notes: string | null;
  exercise_order: number;
};

export default function AssignmentDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [assignment, setAssignment] =
    useState<Assignment | null>(null);

  const [items, setItems] = useState<AssignedExercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    loadAssignment();
  }, [id]);

  const loadAssignment = async () => {
    setLoading(true);
    setLoadError('');
    setAssignment(null);
    setItems([]);

    try {
      if (!id) throw new Error('Workout ID is missing.');

      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace('/login');
        return;
      }

      const { data: workout, error: workoutError } =
        await supabase
          .from('workout_assignments')
          .select('id, title, description, assigned_date, status')
          .eq('id', id)
          .eq('client_id', data.user.id)
          .single();

      if (workoutError) throw workoutError;

      const { data: workoutExercises, error: exerciseError } =
        await supabase
          .from('workout_assignment_exercises')
          .select('*')
          .eq('assignment_id', id)
          .order('exercise_order', { ascending: true });

      if (exerciseError) throw exerciseError;

      setAssignment(workout);
      setItems(workoutExercises || []);

    } catch (error: any) {
      setLoadError(error.message || 'Unable to load workout.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#00C878" />
      </SafeAreaView>
    );
  }

  if (loadError || !assignment) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.title}>Workout Unavailable</Text>
        <Text style={styles.subtitle}>{loadError}</Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.replace('/client/assignments')}
        >
          <Text style={styles.buttonText}>Back to My Workouts</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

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

        <View style={styles.hero}>
          <Ionicons name="barbell" size={65} color="#00C878" />

          <Text style={styles.status}>
            {assignment.status.replace('_', ' ').toUpperCase()}
          </Text>

          <Text style={styles.title}>{assignment.title}</Text>

          {!!assignment.description && (
            <Text style={styles.subtitle}>
              {assignment.description}
            </Text>
          )}

          <Text style={styles.subtitle}>
            Assigned: {assignment.assigned_date}
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{items.length}</Text>
            <Text style={styles.subtitle}>Exercises</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {items.reduce((total, item) => total + item.sets, 0)}
            </Text>
            <Text style={styles.subtitle}>Total Sets</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Workout Plan</Text>

        {items.map((item, index) => {
          const exercise = exercises.find(
            (entry) => entry.id === item.exercise_id
          );

          return (
            <View key={item.id} style={styles.card}>
              <View style={styles.exerciseHeader}>
                <View style={styles.number}>
                  <Text style={styles.greenText}>{index + 1}</Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.exerciseName}>
                    {exercise?.name || item.exercise_id}
                  </Text>

                  <Text style={styles.subtitle}>
                    {exercise?.category || 'Gym Training'}
                  </Text>
                </View>
              </View>

              <View style={styles.targets}>
                <View style={styles.target}>
                  <Text style={styles.targetValue}>{item.sets}</Text>
                  <Text style={styles.targetLabel}>Sets</Text>
                </View>

                <View style={styles.target}>
                  <Text style={styles.targetValue}>
                    {item.duration !== null
                      ? `${item.duration}s`
                      : item.reps}
                  </Text>
                  <Text style={styles.targetLabel}>
                    {item.duration !== null ? 'Hold' : 'Reps'}
                  </Text>
                </View>

                <View style={styles.target}>
                  <Text style={styles.targetValue}>
                    {item.rest_seconds}s
                  </Text>
                  <Text style={styles.targetLabel}>Rest</Text>
                </View>
              </View>

              {!!item.notes && (
                <View style={styles.notes}>
                  <Text style={styles.greenText}>Trainer Notes</Text>
                  <Text style={styles.subtitle}>{item.notes}</Text>
                </View>
              )}
            </View>
          );
        })}

        <TouchableOpacity
          style={styles.button}
          onPress={() =>
            Alert.alert(
              'Workout Execution',
              'Assigned workout tracking and result saving will be connected in the next stage.'
            )
          }
        >
          <Ionicons name="play-circle-outline" size={25} color="#0B1117" />
          <Text style={styles.buttonText}>Start Assigned Workout</Text>
        </TouchableOpacity>

        <Text style={styles.notice}>
          Your trainer's exercise targets are saved.
          Workout execution will be available in the next update.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1117',
  },
  center: {
    flex: 1,
    backgroundColor: '#0B1117',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 22,
  },
  content: {
    padding: 22,
    paddingBottom: 40,
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 25,
  },
  greenText: {
    color: '#00C878',
    fontSize: 15,
    fontWeight: '600',
  },
  hero: {
    backgroundColor: '#12352A',
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
  },
  status: {
    color: '#00C878',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: 20,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 12,
    textAlign: 'center',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 6,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#17212B',
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
  },
  statValue: {
    color: '#00C878',
    fontSize: 30,
    fontWeight: 'bold',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 28,
    marginBottom: 15,
  },
  card: {
    backgroundColor: '#17212B',
    padding: 18,
    borderRadius: 16,
    marginBottom: 15,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  number: {
    backgroundColor: '#12352A',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  targets: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  target: {
    flex: 1,
    backgroundColor: '#0B1117',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  targetValue: {
    color: '#00C878',
    fontSize: 23,
    fontWeight: 'bold',
  },
  targetLabel: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 5,
  },
  notes: {
    backgroundColor: '#12352A',
    borderRadius: 12,
    padding: 14,
    marginTop: 15,
  },
  button: {
    backgroundColor: '#00C878',
    padding: 17,
    borderRadius: 12,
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
  notice: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 15,
  },
});
