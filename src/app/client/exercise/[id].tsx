
import { Ionicons } from '@expo/vector-icons';
import {
    useLocalSearchParams,
    useRouter,
} from 'expo-router';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { exercises } from '../../../constants/exercises';

export default function ExerciseDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const exercise = exercises.find(
    (item) => item.id === id
  );

  if (!exercise) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>
          Exercise not found
        </Text>

        <TouchableOpacity
          onPress={() =>
            router.replace('/client/exercises')
          }
        >
          <Text style={styles.backText}>
            Back to Exercise Library
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }


const startExercise = () => {
  if (exercise.trackingMode === 'ai') {
    router.push({
      pathname: '/client/workout/camera-setup',
      params: { id: exercise.id },
    });
  } else {
    Alert.alert(
      'Manual Workout',
      'Manual workout logging will be added later.'
    );
  }
};


  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color="#FFFFFF"
          />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

        <View style={styles.hero}>
          <Ionicons
            name="barbell"
            size={85}
            color="#00C878"
          />
        </View>

        <Text style={styles.category}>
          {exercise.category.toUpperCase()}
        </Text>

        <Text style={styles.title}>
          {exercise.name}
        </Text>

        <Text style={styles.description}>
          {exercise.description}
        </Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {exercise.sets}
            </Text>
            <Text style={styles.statLabel}>Sets</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {exercise.duration
                ? `${exercise.duration}s`
                : exercise.reps}
            </Text>
            <Text style={styles.statLabel}>
              {exercise.duration
                ? 'Duration'
                : 'Repetitions'}
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.levelValue}>
              {exercise.difficulty}
            </Text>
            <Text style={styles.statLabel}>
              Level
            </Text>
          </View>
        </View>

        <View style={styles.trackingCard}>
          <Ionicons
            name={
              exercise.trackingMode === 'ai'
                ? 'scan-outline'
                : 'clipboard-outline'
            }
            size={30}
            color="#00C878"
          />

          <View style={styles.trackingInfo}>
            <Text style={styles.trackingTitle}>
              {exercise.trackingMode === 'ai'
                ? 'AI Camera Coaching'
                : 'Manual Tracking'}
            </Text>

            <Text style={styles.trackingDescription}>
              {exercise.trackingMode === 'ai'
                ? 'Camera analysis coming soon.'
                : 'Record your exercise results manually.'}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>
          How to Perform
        </Text>

        {exercise.instructions.map(
          (instruction, index) => (
            <View
              key={index}
              style={styles.instructionRow}
            >
              <View style={styles.stepNumber}>
                <Text style={styles.stepText}>
                  {index + 1}
                </Text>
              </View>

              <Text style={styles.instruction}>
                {instruction}
              </Text>
            </View>
          )
        )}
      </ScrollView>

      <View style={styles.bottom}>
        <TouchableOpacity
          style={styles.startButton}
          onPress={startExercise}
        >
          <Ionicons
            name="play-circle-outline"
            size={24}
            color="#0B1117"
          />

          <Text style={styles.startText}>
            Start Exercise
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
  content: {
    padding: 22,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  backText: {
    color: '#00C878',
    fontSize: 16,
  },
  hero: {
    backgroundColor: '#12352A',
    height: 200,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },
  category: {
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
  description: {
    color: '#94A3B8',
    fontSize: 15,
    lineHeight: 23,
    marginTop: 10,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 25,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#17212B',
    borderRadius: 14,
    paddingVertical: 20,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  statValue: {
    color: '#00C878',
    fontSize: 27,
    fontWeight: 'bold',
  },
  levelValue: {
    color: '#00C878',
    fontSize: 13,
    fontWeight: 'bold',
    marginVertical: 8,
  },
  statLabel: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 7,
  },
  trackingCard: {
    backgroundColor: '#12352A',
    borderRadius: 15,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  trackingInfo: {
    flex: 1,
  },
  trackingTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  trackingDescription: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 6,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 28,
    marginBottom: 20,
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginBottom: 20,
  },
  stepNumber: {
    backgroundColor: '#12352A',
    width: 35,
    height: 35,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    color: '#00C878',
    fontWeight: 'bold',
  },
  instruction: {
    flex: 1,
    color: '#CBD5E1',
    fontSize: 15,
    lineHeight: 22,
  },
  bottom: {
    padding: 22,
    borderTopWidth: 1,
    borderTopColor: '#293541',
  },
  startButton: {
    backgroundColor: '#00C878',
    borderRadius: 14,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  startText: {
    color: '#0B1117',
    fontSize: 17,
    fontWeight: 'bold',
  },
});
