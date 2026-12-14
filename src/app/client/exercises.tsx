
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { exercises } from '../../constants/exercises';

const categories = [
  'All',
  'Upper Body',
  'Lower Body',
  'Core',
];

export default function ExerciseLibraryScreen() {
  const router = useRouter();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const filteredExercises = exercises.filter((exercise) => {
    const matchesSearch = exercise.name
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesCategory =
      category === 'All' ||
      exercise.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <SafeAreaView style={styles.container}>

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
        >
          <Ionicons
            name="arrow-back"
            size={26}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        <Text style={styles.title}>
          Exercise Library
        </Text>
      </View>

      <Text style={styles.subtitle}>
        Choose an exercise to start training.
      </Text>

      <View style={styles.searchContainer}>
        <Ionicons
          name="search"
          size={22}
          color="#94A3B8"
        />

        <TextInput
          style={styles.searchInput}
          placeholder="Search exercises..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}
        >
          {categories.map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.categoryButton,
                category === item &&
                  styles.activeCategory,
              ]}
              onPress={() => setCategory(item)}
            >
              <Text
                style={[
                  styles.categoryText,
                  category === item &&
                    styles.activeCategoryText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <Text style={styles.resultCount}>
        {filteredExercises.length} exercises
      </Text>

      <FlatList
        data={filteredExercises}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No exercises found.
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.exerciseCard}
            onPress={() =>
              router.push({
                pathname: '/client/exercise/[id]',
                params: { id: item.id },
              })
            }
          >
            <View style={styles.exerciseIcon}>
              <Ionicons
                name="barbell-outline"
                size={32}
                color="#00C878"
              />
            </View>

            <View style={styles.exerciseInfo}>
              <Text style={styles.exerciseName}>
                {item.name}
              </Text>

              <Text style={styles.exerciseDescription}>
                {item.category} · {item.difficulty}
              </Text>

              <View style={styles.trackingRow}>
                <Ionicons
                  name={
                    item.trackingMode === 'ai'
                      ? 'scan-outline'
                      : 'clipboard-outline'
                  }
                  size={15}
                  color={
                    item.trackingMode === 'ai'
                      ? '#00C878'
                      : '#94A3B8'
                  }
                />

                <Text
                  style={[
                    styles.trackingText,
                    {
                      color:
                        item.trackingMode === 'ai'
                          ? '#00C878'
                          : '#94A3B8',
                    },
                  ]}
                >
                  {item.trackingMode === 'ai'
                    ? 'AI Tracking · Planned'
                    : 'Manual Tracking'}
                </Text>
              </View>
            </View>

            <Ionicons
              name="chevron-forward"
              size={22}
              color="#94A3B8"
            />
          </TouchableOpacity>
        )}
      />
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
    gap: 18,
    paddingHorizontal: 22,
    paddingVertical: 18,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 14,
    marginHorizontal: 22,
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#17212B',
    borderRadius: 14,
    marginHorizontal: 22,
    paddingHorizontal: 15,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    paddingVertical: 15,
  },
  categories: {
    paddingHorizontal: 22,
    paddingVertical: 20,
    gap: 10,
  },
  categoryButton: {
    backgroundColor: '#17212B',
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 20,
  },
  activeCategory: {
    backgroundColor: '#00C878',
  },
  categoryText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  activeCategoryText: {
    color: '#0B1117',
  },
  resultCount: {
    color: '#94A3B8',
    marginHorizontal: 22,
    marginBottom: 15,
  },
  list: {
    paddingHorizontal: 22,
    paddingBottom: 25,
  },
  exerciseCard: {
    backgroundColor: '#17212B',
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  exerciseIcon: {
    backgroundColor: '#12352A',
    width: 65,
    height: 65,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  exerciseDescription: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 6,
  },
  trackingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
  },
  trackingText: {
    fontSize: 11,
    fontWeight: '600',
  },
  emptyText: {
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 40,
  },
});
