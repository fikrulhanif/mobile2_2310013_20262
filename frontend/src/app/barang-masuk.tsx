import AnimatedPressable from "@/components/AnimatedPressable";
import { getAuthSession } from "@/services/authService";
import {
  deleteBarangMasukApi,
  fetchBarangMasukApi,
  formatTanggalIndo,
} from "@/services/barangMasukService";
import type {
  BarangMasukData,
  BarangMasukListResponse,
} from "@/services/barangMasukService";
import { barangMasukStyles } from "@/styles/barangMasukStyles";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, { FadeInDown, FadeOutUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function BarangMasukScreen() {
  const [data, setData] = useState<BarangMasukData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  // Pagination & Search
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [search, setSearch] = useState("");
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // KPI
  const [totalTransaksi, setTotalTransaksi] = useState(0);
  const [totalNominal, setTotalNominal] = useState(0);

  const fetchData = useCallback(
    async (page = 1, searchQuery = "", isRefresh = false) => {
      try {
        if (page === 1 && !isRefresh) {
          setLoading(true);
        }
        if (page > 1) {
          setLoadingMore(true);
        }

        const session = await getAuthSession();
        if (!session?.token) {
          router.replace("/login");
          return;
        }

        const response: BarangMasukListResponse = await fetchBarangMasukApi(
          session.token,
          searchQuery,
          page,
        );

        if (page === 1) {
          setData(response.data);
        } else {
          setData((prev) => [...prev, ...response.data]);
        }

        setCurrentPage(response.pagination.current_page);
        setLastPage(response.pagination.last_page);
        setTotalTransaksi(response.pagination.total);
        setTotalNominal(response.ringkasan.total_nilai);
      } catch (error: unknown) {
        const errMsg =
          error instanceof Error ? error.message : "Gagal memuat data";
        Alert.alert("Error", errMsg);
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData(1, search);
  }, [search, fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData(1, search, true);
  };

  const onEndReached = () => {
    if (!loadingMore && currentPage < lastPage) {
      fetchData(currentPage + 1, search);
    }
  };

  const handleSearch = (text: string) => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      setSearch(text);
      setCurrentPage(1);
    }, 350);
  };

  const handleDelete = (id: number, noFaktur: string) => {
    Alert.alert(
      "Konfirmasi Hapus",
      `Yakin ingin menghapus transaksi ${noFaktur}? Stok produk akan dikurangi kembali.`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            try {
              const session = await getAuthSession();
              if (!session?.token) return;
              await deleteBarangMasukApi(session.token, id);
              Alert.alert("Berhasil", "Transaksi berhasil dihapus");
              fetchData(1, search);
            } catch (error: unknown) {
              const errMsg =
                error instanceof Error ? error.message : "Gagal menghapus data";
              Alert.alert("Error", errMsg);
            }
          },
        },
      ],
    );
  };

  const renderItem = ({
    item,
    index,
  }: {
    item: BarangMasukData;
    index: number;
  }) => {
    const displayData = {
      no_faktur: item.no_faktur,
      tanggal_formatted: formatTanggalIndo(item.tanggal_masuk),
      total_nominal_formatted: item.total_harga.toLocaleString("id-ID"),
      supplier_nama: item.supplier?.nama_supplier || "-",
      detail_count: item.details_count || item.total_item || 0,
      user_name: item.user?.name || "-",
    };

    return (
      <Animated.View
        entering={FadeInDown.delay(index * 50).springify()}
        exiting={FadeOutUp.springify()}
        style={barangMasukStyles.listCard}
      >
        <View style={barangMasukStyles.listCardHeader}>
          <View style={barangMasukStyles.listCardHeaderLeft}>
            <View style={barangMasukStyles.iconCircleTeal}>
              <Ionicons name="download" size={18} color="#0D9488" />
            </View>
            <View>
              <Text style={barangMasukStyles.listNoFaktur}>
                {displayData.no_faktur}
              </Text>
              <Text style={barangMasukStyles.listTanggal}>
                {displayData.tanggal_formatted}
              </Text>
            </View>
          </View>
          <Text style={barangMasukStyles.listTotalNominal}>
            Rp {displayData.total_nominal_formatted}
          </Text>
        </View>

        <View style={barangMasukStyles.listCardDivider} />

        <View style={barangMasukStyles.listCardBody}>
          <View style={barangMasukStyles.listInfoRow}>
            <Ionicons name="business-outline" size={14} color="#64748B" />
            <Text style={barangMasukStyles.listInfoLabel}>Supplier:</Text>
            <Text style={barangMasukStyles.listInfoValue}>
              {displayData.supplier_nama}
            </Text>
          </View>
          <View style={barangMasukStyles.listInfoRow}>
            <Ionicons name="cube-outline" size={14} color="#64748B" />
            <Text style={barangMasukStyles.listInfoLabel}>Jumlah Item:</Text>
            <Text style={barangMasukStyles.listInfoValue}>
              {displayData.detail_count} produk
            </Text>
          </View>
          <View style={barangMasukStyles.listInfoRow}>
            <Ionicons name="person-outline" size={14} color="#64748B" />
            <Text style={barangMasukStyles.listInfoLabel}>Dibuat oleh:</Text>
            <Text style={barangMasukStyles.listInfoValue}>
              {displayData.user_name}
            </Text>
          </View>
        </View>

        <View style={barangMasukStyles.listCardFooter}>
          <AnimatedPressable
            style={barangMasukStyles.listBtnDetail}
            onPress={() =>
              router.push(`/barang-masuk-detail?id=${item.id}` as never)
            }
          >
            <Ionicons name="eye-outline" size={16} color="#0D9488" />
            <Text style={barangMasukStyles.listBtnDetailText}>Detail</Text>
          </AnimatedPressable>

          <AnimatedPressable
            style={barangMasukStyles.listBtnDelete}
            onPress={() => handleDelete(item.id, item.no_faktur)}
          >
            <Ionicons name="trash-outline" size={16} color="#DC2626" />
          </AnimatedPressable>
        </View>
      </Animated.View>
    );
  };

  const renderEmpty = () => {
    if (loading) return null;
    return (
      <View style={barangMasukStyles.emptyContainer}>
        <Ionicons name="document-text-outline" size={80} color="#CBD5E1" />
        <Text style={barangMasukStyles.emptyTitle}>
          Belum Ada Transaksi Barang Masuk
        </Text>
        <Text style={barangMasukStyles.emptySubtitle}>
          Klik tombol + di bawah untuk membuat transaksi baru
        </Text>
      </View>
    );
  };

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={barangMasukStyles.loadingMoreContainer}>
        <ActivityIndicator size="small" color="#0D9488" />
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={barangMasukStyles.safeArea} edges={["top"]}>
        <View style={barangMasukStyles.header}>
          <AnimatedPressable
            style={barangMasukStyles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#1E293B" />
          </AnimatedPressable>
          <Text style={barangMasukStyles.headerTitle}>Barang Masuk</Text>
          <View style={barangMasukStyles.headerPlaceholder} />
        </View>
        <View style={barangMasukStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#0D9488" />
          <Text style={barangMasukStyles.loadingText}>Memuat data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={barangMasukStyles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={barangMasukStyles.header}>
        <AnimatedPressable
          style={barangMasukStyles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </AnimatedPressable>
        <Text style={barangMasukStyles.headerTitle}>Barang Masuk</Text>
        <View style={barangMasukStyles.headerPlaceholder} />
      </View>

      {/* Hero KPI */}
      <View style={barangMasukStyles.heroContainer}>
        <View style={barangMasukStyles.heroCard}>
          <View style={barangMasukStyles.heroIconWrapper}>
            <Ionicons name="receipt-outline" size={24} color="#0D9488" />
          </View>
          <Text style={barangMasukStyles.heroValue}>{totalTransaksi}</Text>
          <Text style={barangMasukStyles.heroLabel} numberOfLines={2}>
            Total Transaksi
          </Text>
        </View>
        <View style={barangMasukStyles.heroCard}>
          <View style={barangMasukStyles.heroIconWrapper}>
            <Ionicons name="cash-outline" size={24} color="#0D9488" />
          </View>
          <Text
            style={barangMasukStyles.heroValue}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            Rp {totalNominal.toLocaleString("id-ID")}
          </Text>
          <Text style={barangMasukStyles.heroLabel} numberOfLines={2}>
            Total Nominal
          </Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={barangMasukStyles.searchContainer}>
        <Ionicons
          name="search"
          size={20}
          color="#94A3B8"
          style={barangMasukStyles.searchIcon}
        />
        <TextInput
          style={barangMasukStyles.searchInput}
          placeholder="Cari no faktur, supplier..."
          placeholderTextColor="#94A3B8"
          onChangeText={handleSearch}
        />
      </View>

      {/* List */}
      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={barangMasukStyles.listContent}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#0D9488"]}
            tintColor="#0D9488"
          />
        }
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Action Button */}
      <AnimatedPressable
        style={barangMasukStyles.fab}
        onPress={() => router.push("/barang-masuk-form" as never)}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </AnimatedPressable>
    </SafeAreaView>
  );
}
