
import { Ionicons } from '@expo/vector-icons';
import { useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    Alert,
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { exercises } from '../../../constants/exercises';

export default function CameraSetupScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [permission, requestPermission] =
    useCameraPermissions();

  const exercise = exercises.find(
    (item) => item.id === id
  );

  const startCamera = async () => {
    if (!exercise || exercise.trackingMode !== 'ai') {
      Alert.alert('Error', 'Camera mode is unavailable.');
      return;
    }

    try {
      let result = permission;

      if (!result?.granted) {
        result = await requestPermission();
      }

      if (!result?.granted) {
        Alert.alert(
          'Camera Permission Required',
          'Please allow camera access to continue.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Open Settings',
              onPress: () => Linking.openSettings(),
            },
          ]
        );
        return;
      }

      router.push({
        pathname: '/client/workout/live',
        params: { id: exercise.id },
      });
    } catch {
      Alert.alert('Error', 'Unable to open camera.');
    }
  };

  const instructions = [
    {
      icon: 'sunny-outline' as const,
      title: 'Good Lighting',
      description: 'Train in a well-lit environment.',
    },
    {
      icon: 'body-outline' as const,
      title: 'Full Body Visible',
      description: 'Keep your entire body inside the camera frame.',
    },
    {
      icon: 'phone-portrait-outline' as const,
      title: 'Stable Phone Position',
      description: 'Place your phone on a stable surface.',
    },
    {
      icon: 'scan-outline' as const,
      title: 'Side Camera View',
      description: 'Position your body sideways to the camera.',
    },
  ];

  if (!exercise || exercise.trackingMode !== 'ai') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>
            Camera mode unavailable
          </Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color="#FFFFFF"
          />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

        <Text style={styles.label}>WORKOUT PREPARATION</Text>

        <Text style={styles.title}>Camera Setup</Text>

        <Text style={styles.subtitle}>
          Prepare your camera for {exercise.name}.
        </Text>

        <View style={styles.hero}>
          <Ionicons
            name="body-outline"
            size={100}
            color="#00C878"
          />

          <Text style={styles.heroText}>
            Keep your body inside the frame
          </Text>
        </View>

        <Text style={styles.sectionTitle}>
          Before You Start
        </Text>

        {instructions.map((item) => (
          <View
            key={item.title}
            style={styles.instructionCard}
          >
            <View style={styles.iconContainer}>
              <Ionicons
                name={item.icon}
                size={26}
                color="#00C878"
              />
            </View>

            <View style={styles.instructionInfo}>
              <Text style={styles.instructionTitle}>
                {item.title}
              </Text>

              <Text style={styles.instructionDescription}>
                {item.description}
              </Text>
            </View>
          </View>
        ))}

        <Text style={styles.notice}>
          Camera preview is available. Automatic pose
          detection will be added in the next stage.
        </Text>
      </ScrollView>

      <View style={styles.bottom}>
        <TouchableOpacity
          style={styles.button}
          onPress={startCamera}
        >
          <Ionicons
            name="camera-outline"
            size={24}
            color="#0B1117"
          />
          <Text style={styles.buttonText}>
            Start Camera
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
    marginBottom: 25,
  },
  backText: {
    color: '#00C878',
    fontSize: 16,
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
    fontSize: 15,
    marginTop: 10,
    marginBottom: 25,
  },
  hero: {
    height: 210,
    backgroundColor: '#12352A',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#00C878',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroText: {
    color: '#B4C9BF',
    fontSize: 13,
    marginTop: 15,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 28,
    marginBottom: 18,
  },
  instructionCard: {
    backgroundColor: '#17212B',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
  },
  iconContainer: {
    backgroundColor: '#12352A',
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionInfo: {
    flex: 1,
  },
  instructionTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  instructionDescription: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  notice: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 10,
  },
  bottom: {
    padding: 22,
    borderTopWidth: 1,
    borderTopColor: '#293541',
  },
  button: {
    backgroundColor: '#00C878',
    borderRadius: 14,
    padding: 17,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  buttonText: {
    color: '#0B1117',
    fontSize: 17,
    fontWeight: 'bold',
  },
});
