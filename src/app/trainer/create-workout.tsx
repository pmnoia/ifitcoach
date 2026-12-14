
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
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
import { exercises } from '../../constants/exercises';
import { supabase } from '../../utils/supabase';

type Client = {
  id: string;
  full_name: string;
};

type WorkoutExercise = {
  exercise_id: string;
  name: string;
  sets: string;
  reps: string;
  duration: string;
  rest_seconds: string;
  notes: string;
};

export default function CreateWorkoutScreen() {
  const router = useRouter();

  const [clients, setClients] = useState<Client[]>([]);
  const [clientId, setClientId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selected, setSelected] = useState<WorkoutExercise[]>([]);
  const [showExercises, setShowExercises] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    setLoading(true);
    setLoadError('');
    setAuthorized(false);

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

      const { data: connections, error: connectionError } =
        await supabase
          .from('trainer_clients')
          .select('client_id')
          .eq('trainer_id', data.user.id);

      if (connectionError) throw connectionError;

      const ids = (connections || []).map(
        (item) => item.client_id
      );

      if (ids.length === 0) {
        setClients([]);
        setAuthorized(true);
        return;
      }

      const { data: profiles, error: clientsError } =
        await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', ids)
          .eq('role', 'client');

      if (clientsError) throw clientsError;

      setClients(profiles || []);
      setAuthorized(true);

    } catch (error: any) {
      setLoadError(error.message || 'Unable to load clients.');
    } finally {
      setLoading(false);
    }
  };

  const addExercise = (id: string) => {
    if (selected.length >= 30) {
      Alert.alert('Limit', 'Maximum 30 exercises.');
      return;
    }

    const exercise = exercises.find(
      (item) => item.id === id
    );

    if (!exercise) return;

    setSelected((previous) => [
      ...previous,
      {
        exercise_id: exercise.id,
        name: exercise.name,
        sets: String(exercise.sets),
        reps: exercise.reps ? String(exercise.reps) : '',
        duration: exercise.duration
          ? String(exercise.duration)
          : '',
        rest_seconds: '60',
        notes: '',
      },
    ]);

    setShowExercises(false);
  };

  const updateExercise = (
    index: number,
    field: keyof WorkoutExercise,
    value: string
  ) => {
    setSelected((previous) =>
      previous.map((item, i) =>
        i === index
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const removeExercise = (index: number) => {
    setSelected((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const validNumber = (
    value: string,
    min: number,
    max: number
  ) => {
    const number = Number(value);

    return (
      value.trim() !== '' &&
      Number.isInteger(number) &&
      number >= min &&
      number <= max
    );
  };

  const assignWorkout = async () => {
    if (saving || !authorized) return;

    if (!clientId || !title.trim() || selected.length === 0) {
      Alert.alert(
        'Missing Information',
        'Select a client, enter a workout name and add exercises.'
      );
      return;
    }

    if (title.trim().length > 120) {
      Alert.alert('Error', 'Workout name is too long.');
      return;
    }

    for (const item of selected) {
      const valid =
        validNumber(item.sets, 1, 20) &&
        validNumber(item.rest_seconds, 0, 600) &&
        (
          item.exercise_id === 'plank'
            ? validNumber(item.duration, 1, 3600)
            : validNumber(item.reps, 1, 200)
        );

      if (!valid) {
        Alert.alert(
          'Invalid Exercise',
          `Please check the training targets for ${item.name}.`
        );
        return;
      }
    }

    setSaving(true);

    try {
      const today = new Date();

      const localDate =
        today.getFullYear() +
        '-' +
        String(today.getMonth() + 1).padStart(2, '0') +
        '-' +
        String(today.getDate()).padStart(2, '0');

      const payload = selected.map((item) => ({
        exercise_id: item.exercise_id,
        sets: Number(item.sets),
        reps: item.exercise_id === 'plank'
          ? null
          : Number(item.reps),
        duration: item.exercise_id === 'plank'
          ? Number(item.duration)
          : null,
        rest_seconds: Number(item.rest_seconds),
        notes: item.notes.trim(),
      }));

      const { error } = await supabase.rpc(
        'create_workout_assignment',
        {
          p_client_id: clientId,
          p_title: title.trim(),
          p_description: description.trim(),
          p_assigned_date: localDate,
          p_exercises: payload,
        }
      );

      if (error) throw error;

      Alert.alert(
        'Success',
        'Workout assigned successfully!',
        [
          {
            text: 'OK',
            onPress: () => router.replace('/trainer/workouts'),
          },
        ]
      );

    } catch (error: any) {
      Alert.alert(
        'Assignment Failed',
        error.message || 'Unable to assign workout.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading || !authorized) {
    return (
      <SafeAreaView style={styles.center}>
        {loadError ? (
          <>
            <Text style={styles.subtitle}>{loadError}</Text>
            <TouchableOpacity
              style={styles.button}
              onPress={loadClients}
            >
              <Text style={styles.buttonText}>Try Again</Text>
            </TouchableOpacity>
          </>
        ) : (
          <ActivityIndicator size="large" color="#00C878" />
        )}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          style={styles.back}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#00C878" />
          <Text style={styles.greenText}>Back</Text>
        </TouchableOpacity>

        <Text style={styles.label}>WORKOUT MANAGEMENT</Text>
        <Text style={styles.title}>Create Workout</Text>
        <Text style={styles.subtitle}>
          Build a personalized training program.
        </Text>

        <Text style={styles.sectionTitle}>Select Client</Text>

        {clients.length === 0 && (
          <Text style={styles.subtitle}>
            Connect a client before assigning workouts.
          </Text>
        )}

        {clients.map((client) => (
          <TouchableOpacity
            key={client.id}
            disabled={saving}
            style={[
              styles.clientCard,
              clientId === client.id && styles.selectedCard,
            ]}
            onPress={() => setClientId(client.id)}
          >
            <Ionicons
              name="person-circle-outline"
              size={30}
              color="#00C878"
            />

            <Text style={styles.clientName}>
              {client.full_name}
            </Text>

            <Ionicons
              name={
                clientId === client.id
                  ? 'checkmark-circle'
                  : 'ellipse-outline'
              }
              size={23}
              color="#00C878"
            />
          </TouchableOpacity>
        ))}

        <Text style={styles.sectionTitle}>Workout Name</Text>

        <TextInput
          style={styles.input}
          placeholder="e.g. Full Body Strength"
          placeholderTextColor="#64748B"
          value={title}
          onChangeText={setTitle}
          maxLength={120}
          editable={!saving}
        />

        <Text style={styles.sectionTitle}>Description</Text>

        <TextInput
          style={[styles.input, styles.multiline]}
          placeholder="Training goals or instructions"
          placeholderTextColor="#64748B"
          value={description}
          onChangeText={setDescription}
          multiline
          editable={!saving}
        />

        <Text style={styles.sectionTitle}>
          Exercises ({selected.length})
        </Text>

        {selected.map((item, index) => (
          <View key={index} style={styles.exerciseCard}>
            <View style={styles.exerciseHeader}>
              <Text style={styles.exerciseName}>
                {index + 1}. {item.name}
              </Text>

              <TouchableOpacity
                disabled={saving}
                onPress={() => removeExercise(index)}
              >
                <Ionicons
                  name="trash-outline"
                  size={22}
                  color="#F04444"
                />
              </TouchableOpacity>
            </View>

            <View style={styles.inputRow}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Sets</Text>
                <TextInput
                  style={styles.smallInput}
                  keyboardType="number-pad"
                  value={item.sets}
                  editable={!saving}
                  onChangeText={(value) =>
                    updateExercise(index, 'sets', value)
                  }
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>
                  {item.exercise_id === 'plank'
                    ? 'Hold (sec)'
                    : 'Reps'}
                </Text>

                <TextInput
                  style={styles.smallInput}
                  keyboardType="number-pad"
                  editable={!saving}
                  value={
                    item.exercise_id === 'plank'
                      ? item.duration
                      : item.reps
                  }
                  onChangeText={(value) =>
                    updateExercise(
                      index,
                      item.exercise_id === 'plank'
                        ? 'duration'
                        : 'reps',
                      value
                    )
                  }
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Rest (sec)</Text>
                <TextInput
                  style={styles.smallInput}
                  keyboardType="number-pad"
                  value={item.rest_seconds}
                  editable={!saving}
                  onChangeText={(value) =>
                    updateExercise(index, 'rest_seconds', value)
                  }
                />
              </View>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Technique notes (optional)"
              placeholderTextColor="#64748B"
              value={item.notes}
              editable={!saving}
              onChangeText={(value) =>
                updateExercise(index, 'notes', value)
              }
            />
          </View>
        ))}

        <TouchableOpacity
          style={styles.outlineButton}
          disabled={saving}
          onPress={() => setShowExercises(!showExercises)}
        >
          <Ionicons
            name={showExercises ? 'close' : 'add-circle-outline'}
            size={23}
            color="#00C878"
          />
          <Text style={styles.greenText}>
            {showExercises ? 'Close Exercise List' : 'Add Exercise'}
          </Text>
        </TouchableOpacity>

        {showExercises && exercises.map((exercise) => (
          <TouchableOpacity
            key={exercise.id}
            style={styles.clientCard}
            onPress={() => addExercise(exercise.id)}
          >
            <Ionicons name="barbell-outline" size={25} color="#00C878" />

            <Text style={styles.clientName}>
              {exercise.name}
            </Text>

            <Ionicons name="add" size={25} color="#00C878" />
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[styles.button, saving && { opacity: 0.5 }]}
          onPress={assignWorkout}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#0B1117" />
          ) : (
            <Text style={styles.buttonText}>
              Assign Workout
            </Text>
          )}
        </TouchableOpacity>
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
    marginVertical: 12,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 22,
    marginBottom: 12,
  },
  clientCard: {
    backgroundColor: '#17212B',
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#293541',
    marginBottom: 10,
  },
  selectedCard: {
    borderColor: '#00C878',
    backgroundColor: '#12352A',
  },
  clientName: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#17212B',
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#293541',
    padding: 15,
    borderRadius: 12,
    fontSize: 15,
  },
  multiline: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  exerciseCard: {
    backgroundColor: '#17212B',
    padding: 16,
    borderRadius: 15,
    marginBottom: 15,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  exerciseName: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 18,
  },
  field: {
    flex: 1,
  },
  fieldLabel: {
    color: '#94A3B8',
    fontSize: 12,
    marginBottom: 8,
  },
  smallInput: {
    backgroundColor: '#0B1117',
    color: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    textAlign: 'center',
    fontSize: 17,
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: '#00C878',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#00C878',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#0B1117',
    fontSize: 17,
    fontWeight: 'bold',
  },
});
