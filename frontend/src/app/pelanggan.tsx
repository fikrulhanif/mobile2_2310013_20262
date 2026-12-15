import { getAuthSession } from "@/services/authService";
import {
  deletePelangganApi,
  fetchPelangganApi,
  PelangganData,
} from "@/services/pelangganService";
import { pelangganStyles } from "@/styles/pelangganStyles";
import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  RefreshControl,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function PelangganScreen() {
  const insets = useSafeAreaInsets();
  const [daftarPelanggan, setDaftarPelanggan] = useState<PelangganData[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (kataCari: string, isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const session = await getAuthSession();
      if (!session?.token) {
        router.replace("/login");
        return;
      }

      const res = await fetchPelangganApi(session.token, kataCari);
      setDaftarPelanggan(res.data);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Gagal memuat data pelanggan.";
      Alert.alert("Terjadi Kesalahan", msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData(search);
    }, [loadData, search]),
  );

  const handleHapus = (item: PelangganData) => {
    Alert.alert(
      "Hapus Pelanggan",
      `Yakin ingin menghapus pelanggan "${item.nama_pelanggan}"?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            try {
              const session = await getAuthSession();
              if (!session?.token) return;
              await deletePelangganApi(session.token, item.id);
              loadData(search);
            } catch (error) {
              const msg =
                error instanceof Error
                  ? error.message
                  : "Gagal menghapus pelanggan.";
              Alert.alert("Hapus Gagal", msg);
            }
          },
        },
      ],
    );
  };

  const renderItem = ({ item }: { item: PelangganData }) => {
    return (
      <View style={pelangganStyles.card}>
        <View style={pelangganStyles.cardHeader}>
          <View style={pelangganStyles.codeBadge}>
            <Text style={pelangganStyles.codeBadgeText}>
              {item.kode_pelanggan}
            </Text>
          </View>
        </View>

        <Text style={pelangganStyles.cardTitle} numberOfLines={1}>
          {item.nama_pelanggan}
        </Text>

        {item.no_hp ? (
          <View style={pelangganStyles.infoRow}>
            <Ionicons name="call-outline" size={14} color="#64748B" />
            <Text style={pelangganStyles.infoText}>{item.no_hp}</Text>
          </View>
        ) : null}

        {item.email ? (
          <View style={pelangganStyles.infoRow}>
            <Ionicons name="mail-outline" size={14} color="#64748B" />
            <Text style={pelangganStyles.infoText}>{item.email}</Text>
          </View>
        ) : null}

        {item.alamat ? (
          <View style={pelangganStyles.infoRow}>
            <Ionicons name="location-outline" size={14} color="#64748B" />
            <Text style={pelangganStyles.infoText} numberOfLines={2}>
              {item.alamat}
            </Text>
          </View>
        ) : null}

        <View style={pelangganStyles.actionButtons}>
          <TouchableOpacity
            style={pelangganStyles.btnEdit}
            onPress={() =>
              router.push({
                pathname: "/pelanggan-form",
                params: { id: String(item.id) },
              } as never)
            }
          >
            <Ionicons name="create-outline" size={16} color="#2563EB" />
            <Text style={pelangganStyles.btnEditText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={pelangganStyles.btnDelete}
            onPress={() => handleHapus(item)}
          >
            <Ionicons name="trash-outline" size={16} color="#DC2626" />
            <Text style={pelangganStyles.btnDeleteText}>Hapus</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={pelangganStyles.container}>
      <Stack.Screen
        options={{
          title: "Data Pelanggan",
          headerStyle: { backgroundColor: "#FFFFFF" },
          headerTintColor: "#0F172A",
          headerShadowVisible: false,
          headerBackTitle: "Kembali",
          presentation: "card",
        }}
      />

      <View style={pelangganStyles.headerSection}>
        <View style={pelangganStyles.searchBox}>
          <Ionicons name="search" size={18} color="#64748B" />
          <TextInput
            style={pelangganStyles.searchInput}
            placeholder="Cari nama atau kode pelanggan..."
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading ? (
        <View style={pelangganStyles.emptyBox}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : (
        <FlatList
          data={daftarPelanggan}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={[
            pelangganStyles.listContent,
            {
              paddingBottom: Math.max(
                96,
                insets.bottom + (Platform.OS === "android" ? 80 : 60),
              ),
            },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadData(search, true)}
              colors={["#2563EB"]}
            />
          }
          ListEmptyComponent={
            <View style={pelangganStyles.emptyBox}>
              <Ionicons name="people-outline" size={44} color="#94A3B8" />
              <Text style={pelangganStyles.emptyTitle}>
                Belum ada pelanggan
              </Text>
              <Text style={pelangganStyles.emptySubtitle}>
                Tekan tombol "+ Tambah" di kanan bawah untuk menambahkan
                pelanggan baru.
              </Text>
            </View>
          }
        />
      )}

      <TouchableOpacity
        style={[
          pelangganStyles.fabButton,
          {
            bottom: Math.max(
              20,
              insets.bottom + (Platform.OS === "android" ? 20 : 10),
            ),
          },
        ]}
        activeOpacity={0.85}
        onPress={() => router.push("/pelanggan-form" as never)}
      >
        <Ionicons name="add" size={22} color="#FFFFFF" />
        <Text style={pelangganStyles.fabText}>Tambah</Text>
      </TouchableOpacity>
    </View>
  );
}
