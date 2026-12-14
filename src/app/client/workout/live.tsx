
import { Ionicons } from '@expo/vector-icons';
import type { CameraType } from 'expo-camera';
import {
    CameraView,
    useCameraPermissions,
} from 'expo-camera';
import {
    useFocusEffect,
    useLocalSearchParams,
    useRouter,
} from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    AppState,
    Linking,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { exercises } from '../../../constants/exercises';

export default function LiveWorkoutScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [permission, requestPermission, getPermission] =
    useCameraPermissions();

  // Rear camera is the default
  const [facing, setFacing] =
    useState<CameraType>('back');

  const [isFocused, setIsFocused] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [reps, setReps] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [cameraReady, setCameraReady] = useState(false);

  const [isActive, setIsActive] = useState(
    AppState.currentState === 'active'
  );

  const exercise = exercises.find(
    (item) => item.id === id
  );

  // Manage camera screen focus
  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);

      return () => {
        setIsFocused(false);
        setIsRunning(false);
        setCameraReady(false);
      };
    }, [])
  );

  // Pause workout when app enters background
  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (state) => {
        setIsActive(state === 'active');

        if (state !== 'active') {
          setIsRunning(false);
          setCameraReady(false);
        } else {
          getPermission();
        }
      }
    );

    return () => subscription.remove();
  }, [getPermission]);

  // Workout timer
  useEffect(() => {
    if (!isRunning || !isFocused || !isActive) return;

    const timer = setInterval(() => {
      setSeconds((previous) => previous + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, isFocused, isActive]);

  // Format timer
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const remainingSeconds = time % 60;

    return (
      String(minutes).padStart(2, '0') +
      ':' +
      String(remainingSeconds).padStart(2, '0')
    );
  };

  // Select front or back camera
  const changeCamera = (camera: CameraType) => {
    if (camera === facing) return;

    setCameraReady(false);
    setIsRunning(false);
    setFacing(camera);
  };

  // Flip between front and back
  const switchCamera = () => {
    changeCamera(
      facing === 'front' ? 'back' : 'front'
    );
  };

  // Manual repetition counter
  const addRep = () => {
    if (!isRunning || !exercise?.reps) return;

    const targetReps = exercise.reps;

    setReps((previous) =>
      Math.min(previous + 1, targetReps)
    );
  };

  // Next workout set
  const nextSet = () => {
    if (!exercise) return;

    if (currentSet >= exercise.sets) {
      Alert.alert(
        'Workout',
        'You are on your final set.'
      );
      return;
    }

    setIsRunning(false);
    setCurrentSet((previous) => previous + 1);
    setReps(0);
    setSeconds(0);
  };

  // End workout
  const endWorkout = () => {
    setIsRunning(false);

    Alert.alert(
      'End Workout',
      'Your test workout results will not be saved yet.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'End Workout',
          style: 'destructive',
          onPress: () =>
            router.replace('/client/exercises'),
        },
      ]
    );
  };

  // Check exercise
  if (!exercise || exercise.trackingMode !== 'ai') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.title}>
            Camera mode unavailable
          </Text>

          <TouchableOpacity
            onPress={() => router.back()}
          >
            <Text style={styles.greenText}>
              Go Back
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Loading camera permission
  if (!permission) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.title}>
            Loading camera...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Request camera permission
  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Ionicons
            name="camera-outline"
            size={65}
            color="#00C878"
          />

          <Text style={styles.title}>
            Camera Permission Required
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => {
              if (permission.canAskAgain) {
                requestPermission();
              } else {
                Linking.openSettings();
              }
            }}
          >
            <Text style={styles.primaryText}>
              {permission.canAskAgain
                ? 'Allow Camera'
                : 'Open Settings'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.back()}
          >
            <Text style={styles.greenText}>
              Go Back
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={endWorkout}>
          <Ionicons
            name="arrow-back"
            size={25}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <Text style={styles.title}>
            {exercise.name}
          </Text>

          <Text style={styles.subtitle}>
            Live Workout
          </Text>
        </View>

        {/* Flip Camera Button */}
        <TouchableOpacity
          style={styles.flipButton}
          onPress={switchCamera}
          accessibilityLabel="Flip camera"
        >
          <Ionicons
            name="camera-reverse-outline"
            size={25}
            color="#00C878"
          />

          <Text style={styles.flipText}>
            Flip Camera
          </Text>
        </TouchableOpacity>
      </View>

      {/* Front and Back Camera Selection */}
      <View style={styles.cameraSelector}>

        <TouchableOpacity
          style={[
            styles.cameraOption,
            facing === 'front' &&
              styles.activeCameraOption,
          ]}
          onPress={() => changeCamera('front')}
        >
          <Ionicons
            name="person-outline"
            size={19}
            color={
              facing === 'front'
                ? '#0B1117'
                : '#94A3B8'
            }
          />

          <Text
            style={[
              styles.cameraOptionText,
              facing === 'front' &&
                styles.activeCameraText,
            ]}
          >
            Front Camera
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.cameraOption,
            facing === 'back' &&
              styles.activeCameraOption,
          ]}
          onPress={() => changeCamera('back')}
        >
          <Ionicons
            name="camera-outline"
            size={19}
            color={
              facing === 'back'
                ? '#0B1117'
                : '#94A3B8'
            }
          />

          <Text
            style={[
              styles.cameraOptionText,
              facing === 'back' &&
                styles.activeCameraText,
            ]}
          >
            Back Camera
          </Text>
        </TouchableOpacity>

      </View>

      {/* Live Camera Preview */}
      <View style={styles.cameraContainer}>
        {isFocused && isActive && (
          <CameraView
            key={facing}
            style={styles.camera}
            facing={facing}
            onCameraReady={() => {
              setCameraReady(true);
            }}
            onMountError={(error) => {
              setCameraReady(false);
              setIsRunning(false);

              Alert.alert(
                'Camera Error',
                error.message
              );
            }}
          />
        )}

        {/* Camera Overlay */}
        <View
          pointerEvents="none"
          style={styles.cameraOverlay}
        >
          <View style={styles.cameraTopRow}>

            <View style={styles.cameraStatus}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: cameraReady
                      ? '#00C878'
                      : '#FBBF24',
                  },
                ]}
              />

              <Text style={styles.cameraStatusText}>
                {cameraReady
                  ? 'CAMERA READY'
                  : 'LOADING'}
              </Text>
            </View>

            <View style={styles.cameraTypeBadge}>
              <Text style={styles.cameraStatusText}>
                {facing === 'front'
                  ? 'FRONT'
                  : 'BACK'}
              </Text>
            </View>

          </View>

          {/* Body Position Guide */}
          <View style={styles.bodyFrame} />

          <View style={styles.cameraNotice}>
            <Text style={styles.cameraNoticeText}>
              AI pose tracking not connected yet
            </Text>
          </View>
        </View>
      </View>

      {/* Workout Statistics */}
      <View style={styles.statsRow}>

        <View style={styles.statCard}>
          <Text style={styles.statLabel}>
            {exercise.duration
              ? 'Duration'
              : 'Reps'}
          </Text>

          <Text style={styles.statValue}>
            {exercise.duration
              ? `${seconds}s`
              : `${reps}/${exercise.reps}`}
          </Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statLabel}>
            Set
          </Text>

          <Text style={styles.statValue}>
            {currentSet}/{exercise.sets}
          </Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statLabel}>
            Timer
          </Text>

          <Text style={styles.statValue}>
            {formatTime(seconds)}
          </Text>
        </View>

      </View>

      {/* Feedback */}
      <View style={styles.feedbackCard}>
        <Ionicons
          name="information-circle-outline"
          size={24}
          color="#00C878"
        />

        <View style={styles.feedbackInfo}>
          <Text style={styles.feedbackTitle}>
            Camera Test Mode
          </Text>

          <Text style={styles.feedbackText}>
            {isRunning
              ? 'Workout timer running.'
              : 'Press Start when you are ready.'}
          </Text>
        </View>
      </View>

      {/* Workout Controls */}
      <View style={styles.controls}>

        <TouchableOpacity
          style={[
            styles.primaryButton,
            !cameraReady && styles.disabledButton,
          ]}
          disabled={!cameraReady}
          onPress={() =>
            setIsRunning((previous) => !previous)
          }
        >
          <Ionicons
            name={isRunning ? 'pause' : 'play'}
            size={22}
            color="#0B1117"
          />

          <Text style={styles.primaryText}>
            {isRunning
              ? 'Pause Workout'
              : seconds > 0
                ? 'Resume Workout'
                : 'Start Workout'}
          </Text>
        </TouchableOpacity>

        <View style={styles.actionRow}>

          {/* Manual Repetition */}
          {!exercise.duration && (
            <TouchableOpacity
              style={[
                styles.secondaryButton,
                !isRunning && styles.disabledButton,
              ]}
              disabled={!isRunning}
              onPress={addRep}
            >
              <Ionicons
                name="add-circle-outline"
                size={20}
                color="#00C878"
              />

              <Text style={styles.greenText}>
                Manual Rep
              </Text>
            </TouchableOpacity>
          )}

          {/* Next Set */}
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={nextSet}
          >
            <Text style={styles.greenText}>
              Next Set
            </Text>
          </TouchableOpacity>

        </View>

        {/* End Workout */}
        <TouchableOpacity
          style={styles.endButton}
          onPress={endWorkout}
        >
          <Ionicons
            name="stop-circle-outline"
            size={22}
            color="#F04444"
          />

          <Text style={styles.endText}>
            End Workout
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

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
    gap: 20,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    gap: 12,
  },

  headerInfo: {
    flex: 1,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 4,
  },

  flipButton: {
    backgroundColor: '#17212B',
    padding: 9,
    borderRadius: 12,
    alignItems: 'center',
    gap: 4,
  },

  flipText: {
    color: '#00C878',
    fontSize: 10,
    fontWeight: '600',
  },

  cameraSelector: {
    flexDirection: 'row',
    backgroundColor: '#17212B',
    borderRadius: 14,
    padding: 5,
    marginHorizontal: 18,
    marginBottom: 12,
    gap: 5,
  },

  cameraOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 10,
    gap: 7,
  },

  activeCameraOption: {
    backgroundColor: '#00C878',
  },

  cameraOptionText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },

  activeCameraText: {
    color: '#0B1117',
    fontWeight: 'bold',
  },

  cameraContainer: {
    flex: 1,
    minHeight: 160,
    marginHorizontal: 18,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000000',
  },

  camera: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },

  cameraOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },

  cameraTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },

  cameraStatus: {
    backgroundColor: '#000000AA',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  cameraTypeBadge: {
    backgroundColor: '#000000AA',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },

  statusDot: {
    width: 8,
    height: 8,
    backgroundColor: '#00C878',
    borderRadius: 4,
  },

  cameraStatusText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },

  bodyFrame: {
    width: '75%',
    flex: 1,
    marginVertical: 12,
    borderWidth: 2,
    borderColor: '#00C878',
    borderStyle: 'dashed',
    borderRadius: 15,
  },

  cameraNotice: {
    backgroundColor: '#000000AA',
    padding: 8,
    borderRadius: 8,
  },

  cameraNoticeText: {
    color: '#FFFFFF',
    fontSize: 11,
    textAlign: 'center',
  },

  statsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 18,
    marginVertical: 12,
  },

  statCard: {
    flex: 1,
    backgroundColor: '#17212B',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },

  statLabel: {
    color: '#94A3B8',
    fontSize: 12,
  },

  statValue: {
    color: '#00C878',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 6,
  },

  feedbackCard: {
    backgroundColor: '#12352A',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  feedbackInfo: {
    flex: 1,
  },

  feedbackTitle: {
    color: '#00C878',
    fontSize: 14,
    fontWeight: 'bold',
  },

  feedbackText: {
    color: '#B4C9BF',
    fontSize: 12,
    marginTop: 4,
  },

  controls: {
    padding: 18,
    gap: 10,
  },

  primaryButton: {
    backgroundColor: '#00C878',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },

  primaryText: {
    color: '#0B1117',
    fontSize: 16,
    fontWeight: 'bold',
  },

  disabledButton: {
    opacity: 0.5,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },

  secondaryButton: {
    flex: 1,
    backgroundColor: '#17212B',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  greenText: {
    color: '#00C878',
    fontSize: 14,
    fontWeight: '600',
  },

  endButton: {
    borderWidth: 1,
    borderColor: '#F04444',
    borderRadius: 12,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  endText: {
    color: '#F04444',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
