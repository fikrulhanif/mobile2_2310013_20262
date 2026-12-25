import AnimatedPressable from "@/components/AnimatedPressable";
import { getAuthSession } from "@/services/authService";
import {
  deleteBarangMasukApi,
  fetchBarangMasukByIdApi,
  formatTanggalIndo,
} from "@/services/barangMasukService";
import type { BarangMasukData } from "@/services/barangMasukService";
import { barangMasukStyles } from "@/styles/barangMasukStyles";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function BarangMasukDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [data, setData] = useState<BarangMasukData | null>(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  const fetchDetail = useCallback(async (id: number) => {
    try {
      setLoading(true);
      const session = await getAuthSession();
      if (!session?.token) {
        router.replace("/login");
        return;
      }
      const response = await fetchBarangMasukByIdApi(session.token, id);
      setData(response.data);
    } catch (error: unknown) {
      const errMsg =
        error instanceof Error ? error.message : "Gagal memuat detail";
      Alert.alert("Error", errMsg, [
        { text: "OK", onPress: () => router.back() },
      ]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDelete = async () => {
    if (!data) return;

    try {
      setDeleting(true);
      const session = await getAuthSession();
      if (!session?.token) return;
      await deleteBarangMasukApi(session.token, data.id);
      setDeleteModalVisible(false);
      Alert.alert("Berhasil", "Transaksi berhasil dihapus", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error: unknown) {
      const errMsg =
        error instanceof Error ? error.message : "Gagal menghapus transaksi";
      Alert.alert("Error", errMsg);
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    if (params.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchDetail(parseInt(params.id));
    }
  }, [params.id, fetchDetail]);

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
          <Text style={barangMasukStyles.headerTitle}>Detail Transaksi</Text>
          <View style={barangMasukStyles.headerPlaceholder} />
        </View>
        <View style={barangMasukStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#0D9488" />
          <Text style={barangMasukStyles.loadingText}>Memuat detail...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={barangMasukStyles.safeArea} edges={["top"]}>
        <View style={barangMasukStyles.header}>
          <AnimatedPressable
            style={barangMasukStyles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#1E293B" />
          </AnimatedPressable>
          <Text style={barangMasukStyles.headerTitle}>Detail Transaksi</Text>
          <View style={barangMasukStyles.headerPlaceholder} />
        </View>
        <View style={barangMasukStyles.emptyContainer}>
          <Ionicons name="alert-circle-outline" size={80} color="#CBD5E1" />
          <Text style={barangMasukStyles.emptyTitle}>Data Tidak Ditemukan</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Transform data for display
  const displayData = data
    ? {
        no_faktur: data.no_faktur,
        tanggal_formatted: formatTanggalIndo(data.tanggal_masuk),
        supplier_nama: data.supplier?.nama_supplier || "-",
        user_name: data.user?.name || "-",
        total_nominal: data.total_harga,
        created_at: data.created_at || "-",
        updated_at: data.created_at || "-", // Laravel usually returns same if not explicitly tracked
        details: data.details || [],
      }
    : null;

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
        <Text style={barangMasukStyles.headerTitle}>Detail Transaksi</Text>
        <AnimatedPressable
          style={barangMasukStyles.headerDeleteBtn}
          onPress={() => setDeleteModalVisible(true)}
        >
          <Ionicons name="trash" size={22} color="#DC2626" />
        </AnimatedPressable>
      </View>

      <ScrollView
        style={barangMasukStyles.scrollContainer}
        contentContainerStyle={barangMasukStyles.detailScrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Receipt Card */}
        {displayData && (
          <View style={barangMasukStyles.receiptCard}>
            {/* Header Nota */}
            <View style={barangMasukStyles.receiptHeader}>
              <View style={barangMasukStyles.receiptIconCircle}>
                <Ionicons name="receipt" size={32} color="#0D9488" />
              </View>
              <Text style={barangMasukStyles.receiptTitle}>
                Nota Barang Masuk
              </Text>
              <Text style={barangMasukStyles.receiptNoFaktur}>
                {displayData.no_faktur}
              </Text>
            </View>

            <View style={barangMasukStyles.receiptDivider} />

            {/* Info Transaksi */}
            <View style={barangMasukStyles.receiptSection}>
              <Text style={barangMasukStyles.receiptSectionTitle}>
                Informasi Transaksi
              </Text>
              <View style={barangMasukStyles.receiptInfoRow}>
                <Text style={barangMasukStyles.receiptInfoLabel}>Tanggal:</Text>
                <Text style={barangMasukStyles.receiptInfoValue}>
                  {displayData.tanggal_formatted}
                </Text>
              </View>
              <View style={barangMasukStyles.receiptInfoRow}>
                <Text style={barangMasukStyles.receiptInfoLabel}>
                  Supplier:
                </Text>
                <Text style={barangMasukStyles.receiptInfoValue}>
                  {displayData.supplier_nama}
                </Text>
              </View>
              <View style={barangMasukStyles.receiptInfoRow}>
                <Text style={barangMasukStyles.receiptInfoLabel}>
                  Dibuat Oleh:
                </Text>
                <Text style={barangMasukStyles.receiptInfoValue}>
                  {displayData.user_name}
                </Text>
              </View>
            </View>

            <View style={barangMasukStyles.receiptDivider} />

            {/* Daftar Item */}
            <View style={barangMasukStyles.receiptSection}>
              <Text style={barangMasukStyles.receiptSectionTitle}>
                Daftar Produk
              </Text>

              {/* Table Header */}
              <View style={barangMasukStyles.receiptTableHeader}>
                <Text
                  style={[
                    barangMasukStyles.receiptTableHeaderText,
                    { flex: 2 },
                  ]}
                >
                  Produk
                </Text>
                <Text
                  style={[
                    barangMasukStyles.receiptTableHeaderText,
                    { flex: 1, textAlign: "center" },
                  ]}
                >
                  Qty
                </Text>
                <Text
                  style={[
                    barangMasukStyles.receiptTableHeaderText,
                    { flex: 1.5, textAlign: "right" },
                  ]}
                >
                  Harga
                </Text>
                <Text
                  style={[
                    barangMasukStyles.receiptTableHeaderText,
                    { flex: 1.5, textAlign: "right" },
                  ]}
                >
                  Subtotal
                </Text>
              </View>

              {/* Table Body */}
              {displayData.details.map((item) => (
                <View key={item.id} style={barangMasukStyles.receiptTableRow}>
                  <View style={{ flex: 2 }}>
                    <Text style={barangMasukStyles.receiptTableCellTitle}>
                      {item.produk?.nama_produk || "-"}
                    </Text>
                    <Text style={barangMasukStyles.receiptTableCellSubtitle}>
                      {item.produk?.kode_produk || "-"}
                    </Text>
                  </View>
                  <Text
                    style={[
                      barangMasukStyles.receiptTableCell,
                      { flex: 1, textAlign: "center" },
                    ]}
                  >
                    {item.jumlah}
                  </Text>
                  <Text
                    style={[
                      barangMasukStyles.receiptTableCell,
                      { flex: 1.5, textAlign: "right" },
                    ]}
                  >
                    {item.harga_beli.toLocaleString("id-ID")}
                  </Text>
                  <Text
                    style={[
                      barangMasukStyles.receiptTableCell,
                      { flex: 1.5, textAlign: "right" },
                    ]}
                  >
                    {item.subtotal.toLocaleString("id-ID")}
                  </Text>
                </View>
              ))}
            </View>

            <View style={barangMasukStyles.receiptDivider} />

            {/* Grand Total */}
            <View style={barangMasukStyles.receiptGrandTotal}>
              <Text style={barangMasukStyles.receiptGrandTotalLabel}>
                Grand Total
              </Text>
              <Text style={barangMasukStyles.receiptGrandTotalValue}>
                Rp {displayData.total_nominal.toLocaleString("id-ID")}
              </Text>
            </View>

            {/* Footer Timestamp */}
            <View style={barangMasukStyles.receiptFooter}>
              <Ionicons name="time-outline" size={14} color="#94A3B8" />
              <Text style={barangMasukStyles.receiptFooterText}>
                Dibuat pada {displayData.created_at} • Terakhir diubah{" "}
                {displayData.updated_at}
              </Text>
            </View>
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Modal Konfirmasi Hapus */}
      <Modal
        visible={deleteModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={barangMasukStyles.modalOverlay}>
          <View style={barangMasukStyles.modalDeleteContent}>
            <View style={barangMasukStyles.modalDeleteIcon}>
              <Ionicons name="warning" size={48} color="#DC2626" />
            </View>
            <Text style={barangMasukStyles.modalDeleteTitle}>
              Hapus Transaksi?
            </Text>
            <Text style={barangMasukStyles.modalDeleteMessage}>
              Transaksi{" "}
              <Text style={{ fontWeight: "600" }}>{data?.no_faktur}</Text> akan
              dihapus dan stok produk akan dikurangi kembali. Tindakan ini tidak
              dapat dibatalkan.
            </Text>
            <View style={barangMasukStyles.modalDeleteActions}>
              <AnimatedPressable
                style={barangMasukStyles.modalDeleteBtnCancel}
                onPress={() => setDeleteModalVisible(false)}
                disabled={deleting}
              >
                <Text style={barangMasukStyles.modalDeleteBtnCancelText}>
                  Batal
                </Text>
              </AnimatedPressable>
              <AnimatedPressable
                style={[
                  barangMasukStyles.modalDeleteBtnConfirm,
                  deleting && barangMasukStyles.modalDeleteBtnConfirmDisabled,
                ]}
                onPress={handleDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={barangMasukStyles.modalDeleteBtnConfirmText}>
                    Hapus
                  </Text>
                )}
              </AnimatedPressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
