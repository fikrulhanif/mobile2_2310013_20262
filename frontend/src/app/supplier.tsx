import { getAuthSession } from "@/services/authService";
import {
  deleteSupplierApi,
  fetchSupplierApi,
  SupplierData,
} from "@/services/supplierService";
import { supplierStyles } from "@/styles/supplierStyles";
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

export default function SupplierScreen() {
  const insets = useSafeAreaInsets();
  const [daftarSupplier, setDaftarSupplier] = useState<SupplierData[]>([]);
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

      const res = await fetchSupplierApi(session.token, kataCari);
      setDaftarSupplier(res.data);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Gagal memuat data supplier.";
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

  const handleHapus = (item: SupplierData) => {
    Alert.alert(
      "Hapus Supplier",
      `Yakin ingin menghapus supplier "${item.nama_supplier}"?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            try {
              const session = await getAuthSession();
              if (!session?.token) return;
              await deleteSupplierApi(session.token, item.id);
              loadData(search);
            } catch (error) {
              const msg =
                error instanceof Error
                  ? error.message
                  : "Gagal menghapus supplier.";
              Alert.alert("Hapus Gagal", msg);
            }
          },
        },
      ],
    );
  };

  const renderItem = ({ item }: { item: SupplierData }) => {
    return (
      <View style={supplierStyles.card}>
        <View style={supplierStyles.cardHeader}>
          <View style={supplierStyles.codeBadge}>
            <Text style={supplierStyles.codeBadgeText}>
              {item.kode_supplier}
            </Text>
          </View>
        </View>

        <Text style={supplierStyles.cardTitle} numberOfLines={1}>
          {item.nama_supplier}
        </Text>

        {item.nama_kontak ? (
          <View style={supplierStyles.infoRow}>
            <Ionicons name="person-outline" size={14} color="#64748B" />
            <Text style={supplierStyles.infoText}>PIC: {item.nama_kontak}</Text>
          </View>
        ) : null}

        <View style={supplierStyles.infoRow}>
          <Ionicons name="call-outline" size={14} color="#64748B" />
          <Text style={supplierStyles.infoText}>{item.no_hp}</Text>
        </View>

        {item.email ? (
          <View style={supplierStyles.infoRow}>
            <Ionicons name="mail-outline" size={14} color="#64748B" />
            <Text style={supplierStyles.infoText}>{item.email}</Text>
          </View>
        ) : null}

        {item.alamat ? (
          <View style={supplierStyles.infoRow}>
            <Ionicons name="location-outline" size={14} color="#64748B" />
            <Text style={supplierStyles.infoText} numberOfLines={2}>
              {item.alamat}
            </Text>
          </View>
        ) : null}

        <View style={supplierStyles.actionButtons}>
          <TouchableOpacity
            style={supplierStyles.btnEdit}
            onPress={() =>
              router.push({
                pathname: "/supplier-form",
                params: { id: String(item.id) },
              } as never)
            }
          >
            <Ionicons name="create-outline" size={16} color="#2563EB" />
            <Text style={supplierStyles.btnEditText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={supplierStyles.btnDelete}
            onPress={() => handleHapus(item)}
          >
            <Ionicons name="trash-outline" size={16} color="#DC2626" />
            <Text style={supplierStyles.btnDeleteText}>Hapus</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={supplierStyles.container}>
      <Stack.Screen
        options={{
          title: "Data Supplier",
          headerStyle: { backgroundColor: "#FFFFFF" },
          headerTintColor: "#0F172A",
          headerShadowVisible: false,
          headerBackTitle: "Kembali",
          presentation: "card",
        }}
      />

      <View style={supplierStyles.headerSection}>
        <View style={supplierStyles.searchBox}>
          <Ionicons name="search" size={18} color="#64748B" />
          <TextInput
            style={supplierStyles.searchInput}
            placeholder="Cari nama atau kode supplier..."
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
        <View style={supplierStyles.emptyBox}>
          <ActivityIndicator size="large" color="#059669" />
        </View>
      ) : (
        <FlatList
          data={daftarSupplier}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={[
            supplierStyles.listContent,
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
              colors={["#059669"]}
            />
          }
          ListEmptyComponent={
            <View style={supplierStyles.emptyBox}>
              <Ionicons name="briefcase-outline" size={44} color="#94A3B8" />
              <Text style={supplierStyles.emptyTitle}>Belum ada supplier</Text>
              <Text style={supplierStyles.emptySubtitle}>
                Tekan tombol "+ Tambah" di kanan bawah untuk menambahkan
                supplier baru.
              </Text>
            </View>
          }
        />
      )}

      <TouchableOpacity
        style={[
          supplierStyles.fabButton,
          {
            bottom: Math.max(
              20,
              insets.bottom + (Platform.OS === "android" ? 20 : 10),
            ),
          },
        ]}
        activeOpacity={0.85}
        onPress={() => router.push("/supplier-form" as never)}
      >
        <Ionicons name="add" size={22} color="#FFFFFF" />
        <Text style={supplierStyles.fabText}>Tambah</Text>
      </TouchableOpacity>
    </View>
  );
}
