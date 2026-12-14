
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../utils/supabase';

type Client = {
  id: string;
  full_name: string;
  connected_at: string;
};

export default function TrainerClientsScreen() {
  const router = useRouter();

  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadClients = async () => {
    setLoading(true);
    setLoadError('');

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
          .select('client_id, created_at')
          .eq('trainer_id', data.user.id)
          .order('created_at', { ascending: false });

      if (connectionError) throw connectionError;

      if (!connections?.length) {
        setClients([]);
        return;
      }

      const ids = connections.map((item) => item.client_id);

      const { data: profiles, error: clientsError } =
        await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', ids);

      if (clientsError) throw clientsError;

      const result = connections.map((connection) => {
        const client = profiles?.find(
          (item) => item.id === connection.client_id
        );

        return {
          id: connection.client_id,
          full_name: client?.full_name || 'Client',
          connected_at: connection.created_at,
        };
      });

      setClients(result);
    } catch (error: any) {
      setClients([]);
      setLoadError(error.message || 'Unable to load clients.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadClients();
    }, [])
  );

  const filteredClients = clients.filter((client) =>
    client.full_name.toLowerCase().includes(
      search.trim().toLowerCase()
    )
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={25} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.title}>My Clients</Text>

        <TouchableOpacity
          onPress={() => router.push('/trainer/invite')}
        >
          <Ionicons
            name="person-add-outline"
            size={26}
            color="#00C878"
          />
        </TouchableOpacity>
      </View>

      <View style={styles.overview}>
        <Ionicons name="people-outline" size={35} color="#00C878" />
        <Text style={styles.total}>
          {loading || loadError ? '—' : clients.length}
        </Text>
        <Text style={styles.subtitle}>Connected Clients</Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={22} color="#94A3B8" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search clients..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#00C878"
          style={{ marginTop: 40 }}
        />
      ) : loadError ? (
        <View style={styles.empty}>
          <Text style={styles.subtitle}>{loadError}</Text>
          <TouchableOpacity
            style={styles.inviteButton}
            onPress={loadClients}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredClients}
          keyExtractor={(item) => item.id}
          refreshing={loading}
          onRefresh={loadClients}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons
                name="people-outline"
                size={55}
                color="#64748B"
              />

              <Text style={styles.emptyTitle}>
                {clients.length === 0
                  ? 'No Clients Yet'
                  : 'No Matching Clients'}
              </Text>

              {clients.length === 0 && (
                <>
                  <Text style={styles.subtitle}>
                    Invite your first client to get started.
                  </Text>

                  <TouchableOpacity
                    style={styles.inviteButton}
                    onPress={() => router.push('/trainer/invite')}
                  >
                    <Text style={styles.buttonText}>
                      Invite Client
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.clientCard}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {item.full_name.charAt(0).toUpperCase()}
                </Text>
              </View>

              <View style={styles.clientInfo}>
                <Text style={styles.clientName}>
                  {item.full_name}
                </Text>

                <Text style={styles.connectedDate}>
                  Joined {new Date(item.connected_at).toLocaleDateString()}
                </Text>

                <Text style={styles.status}>Connected</Text>
              </View>

              <Ionicons
                name="checkmark-circle-outline"
                size={24}
                color="#00C878"
              />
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
    fontSize: 25,
    fontWeight: 'bold',
  },
  overview: {
    backgroundColor: '#12352A',
    marginHorizontal: 22,
    borderRadius: 18,
    padding: 22,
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
    marginTop: 8,
    textAlign: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#17212B',
    margin: 22,
    borderRadius: 12,
    paddingHorizontal: 15,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    paddingVertical: 15,
    fontSize: 15,
  },
  list: {
    paddingHorizontal: 22,
    paddingBottom: 25,
  },
  clientCard: {
    backgroundColor: '#17212B',
    padding: 16,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
  },
  avatar: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: '#12352A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#00C878',
    fontSize: 24,
    fontWeight: 'bold',
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  connectedDate: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 5,
  },
  status: {
    color: '#00C878',
    fontSize: 12,
    marginTop: 7,
  },
  empty: {
    alignItems: 'center',
    padding: 25,
    marginTop: 20,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold',
    marginTop: 15,
  },
  inviteButton: {
    backgroundColor: '#00C878',
    padding: 15,
    borderRadius: 12,
    marginTop: 25,
    alignItems: 'center',
  },
  buttonText: {
    color: '#0B1117',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
