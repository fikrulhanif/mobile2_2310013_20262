import AnimatedPressable from "@/components/AnimatedPressable";
import { getAuthSession } from "@/services/authService";
import {
  createBarangMasukApi,
  fetchBarangMasukReferensiApi,
} from "@/services/barangMasukService";
import type {
  BarangMasukProdukRef,
  BarangMasukReferensiResponse,
  BarangMasukSupplierRef,
  BarangMasukStorePayload,
} from "@/services/barangMasukService";
import { barangMasukStyles } from "@/styles/barangMasukStyles";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface FormItem {
  produk_id: number;
  produk_nama: string;
  jumlah: number;
  harga_beli: number;
  harga_beli_original: number; // untuk deteksi perubahan harga
  subtotal: number;
}

export default function BarangMasukFormScreen() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Referensi data
  const [suppliers, setSuppliers] = useState<BarangMasukSupplierRef[]>([]);
  const [produks, setProduks] = useState<BarangMasukProdukRef[]>([]);

  // Form header
  const [noFaktur, setNoFaktur] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [supplierId, setSupplierId] = useState<number | null>(null);
  const [supplierNama, setSupplierNama] = useState("");

  // Form items
  const [items, setItems] = useState<FormItem[]>([]);

  // Modal states
  const [supplierModalVisible, setSupplierModalVisible] = useState(false);
  const [produkModalVisible, setProdukModalVisible] = useState(false);
  const [searchProduk, setSearchProduk] = useState("");

  const fetchReferensi = useCallback(async () => {
    try {
      setLoading(true);
      const session = await getAuthSession();
      if (!session?.token) {
        router.replace("/login");
        return;
      }

      const response: BarangMasukReferensiResponse =
        await fetchBarangMasukReferensiApi(session.token);
      setSuppliers(response.supplier);
      setProduks(response.produk);
      setNoFaktur(response.no_faktur_otomatis);

      // Set tanggal hari ini
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const dd = String(today.getDate()).padStart(2, "0");
      setTanggal(`${yyyy}-${mm}-${dd}`);
    } catch (error: unknown) {
      const errMsg =
        error instanceof Error ? error.message : "Gagal memuat referensi";
      Alert.alert("Error", errMsg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchReferensi();
  }, [fetchReferensi]);

  const calculateGrandTotal = () => {
    return items.reduce((sum, item) => sum + item.subtotal, 0);
  };

  const handleSelectSupplier = (supplier: BarangMasukSupplierRef) => {
    setSupplierId(supplier.id);
    setSupplierNama(supplier.nama_supplier);
    setSupplierModalVisible(false);
  };

  const handleSelectProduk = (produk: BarangMasukProdukRef) => {
    // Cek apakah produk sudah ada di items
    const exists = items.find((item) => item.produk_id === produk.id);
    if (exists) {
      Alert.alert("Perhatian", "Produk sudah ditambahkan ke daftar.");
      return;
    }

    const newItem: FormItem = {
      produk_id: produk.id,
      produk_nama: produk.nama_produk,
      jumlah: 1,
      harga_beli: produk.harga_beli,
      harga_beli_original: produk.harga_beli,
      subtotal: produk.harga_beli * 1,
    };

    setItems([...items, newItem]);
    setProdukModalVisible(false);
    setSearchProduk("");
  };

  const handleJumlahChange = (
    index: number,
    action: "increment" | "decrement",
  ) => {
    const newItems = [...items];
    if (action === "increment") {
      newItems[index].jumlah += 1;
    } else if (action === "decrement" && newItems[index].jumlah > 1) {
      newItems[index].jumlah -= 1;
    }
    newItems[index].subtotal =
      newItems[index].jumlah * newItems[index].harga_beli;
    setItems(newItems);
  };

  const handleHargaChange = (index: number, text: string) => {
    const newItems = [...items];
    const harga = parseInt(text.replace(/\D/g, "")) || 0;
    newItems[index].harga_beli = harga;
    newItems[index].subtotal = newItems[index].jumlah * harga;
    setItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
  };

  const handleSubmit = async () => {
    // Validasi
    if (!supplierId) {
      Alert.alert("Validasi", "Silakan pilih supplier terlebih dahulu.");
      return;
    }
    if (items.length === 0) {
      Alert.alert("Validasi", "Silakan tambahkan minimal 1 produk.");
      return;
    }

    const payload: BarangMasukStorePayload = {
      no_faktur: noFaktur,
      tanggal_masuk: tanggal,
      supplier_id: supplierId,
      items: items.map((item) => ({
        produk_id: item.produk_id,
        jumlah: item.jumlah,
        harga_beli: item.harga_beli,
      })),
    };

    try {
      setSubmitting(true);
      const session = await getAuthSession();
      if (!session?.token) {
        router.replace("/login");
        return;
      }
      await createBarangMasukApi(session.token, payload);
      Alert.alert("Berhasil", "Transaksi barang masuk berhasil disimpan", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error: unknown) {
      const errMsg =
        error instanceof Error ? error.message : "Gagal menyimpan transaksi";
      Alert.alert("Error", errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProduks = produks.filter((p) =>
    p.nama_produk.toLowerCase().includes(searchProduk.toLowerCase()),
  );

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
          <Text style={barangMasukStyles.headerTitle}>Form Barang Masuk</Text>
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
        <Text style={barangMasukStyles.headerTitle}>Form Barang Masuk</Text>
        <View style={barangMasukStyles.headerPlaceholder} />
      </View>

      <ScrollView
        style={barangMasukStyles.scrollContainer}
        contentContainerStyle={barangMasukStyles.formScrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Form Header Section */}
        <View style={barangMasukStyles.formSection}>
          <Text style={barangMasukStyles.formSectionTitle}>
            Informasi Transaksi
          </Text>

          {/* No Faktur (readonly) */}
          <View style={barangMasukStyles.formGroup}>
            <Text style={barangMasukStyles.formLabel}>No. Faktur</Text>
            <View style={barangMasukStyles.formInputDisabled}>
              <Text style={barangMasukStyles.formInputDisabledText}>
                {noFaktur}
              </Text>
            </View>
          </View>

          {/* Tanggal */}
          <View style={barangMasukStyles.formGroup}>
            <Text style={barangMasukStyles.formLabel}>Tanggal</Text>
            <View style={barangMasukStyles.formInputDisabled}>
              <Text style={barangMasukStyles.formInputDisabledText}>
                {tanggal}
              </Text>
            </View>
          </View>

          {/* Supplier Picker */}
          <View style={barangMasukStyles.formGroup}>
            <Text style={barangMasukStyles.formLabel}>Supplier *</Text>
            <AnimatedPressable
              style={barangMasukStyles.formInputPicker}
              onPress={() => setSupplierModalVisible(true)}
            >
              <Text
                style={
                  supplierNama
                    ? barangMasukStyles.formInputPickerText
                    : barangMasukStyles.formInputPickerPlaceholder
                }
              >
                {supplierNama || "Pilih Supplier"}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#64748B" />
            </AnimatedPressable>
          </View>
        </View>

        {/* Items Section */}
        <View style={barangMasukStyles.formSection}>
          <View style={barangMasukStyles.formSectionHeader}>
            <Text style={barangMasukStyles.formSectionTitle}>
              Daftar Produk
            </Text>
            <AnimatedPressable
              style={barangMasukStyles.formBtnAddProduk}
              onPress={() => setProdukModalVisible(true)}
            >
              <Ionicons name="add-circle" size={20} color="#0D9488" />
              <Text style={barangMasukStyles.formBtnAddProdukText}>
                Tambah Produk
              </Text>
            </AnimatedPressable>
          </View>

          {items.length === 0 ? (
            <View style={barangMasukStyles.formEmptyItems}>
              <Ionicons name="cube-outline" size={48} color="#CBD5E1" />
              <Text style={barangMasukStyles.formEmptyItemsText}>
                Belum ada produk ditambahkan
              </Text>
            </View>
          ) : (
            items.map((item, index) => {
              const hasChangedPrice =
                item.harga_beli !== item.harga_beli_original;
              return (
                <View key={index} style={barangMasukStyles.formItemCard}>
                  <View style={barangMasukStyles.formItemCardHeader}>
                    <View style={barangMasukStyles.formItemCardHeaderLeft}>
                      <Text style={barangMasukStyles.formItemNama}>
                        {item.produk_nama}
                      </Text>
                      {hasChangedPrice && (
                        <View style={barangMasukStyles.formItemBadgePrice}>
                          <Ionicons
                            name="alert-circle"
                            size={12}
                            color="#D97706"
                          />
                          <Text
                            style={barangMasukStyles.formItemBadgePriceText}
                          >
                            Harga Berubah
                          </Text>
                        </View>
                      )}
                    </View>
                    <AnimatedPressable
                      style={barangMasukStyles.formItemBtnRemove}
                      onPress={() => handleRemoveItem(index)}
                    >
                      <Ionicons name="close-circle" size={24} color="#DC2626" />
                    </AnimatedPressable>
                  </View>

                  {/* Jumlah Stepper */}
                  <View style={barangMasukStyles.formItemRow}>
                    <Text style={barangMasukStyles.formItemLabel}>Jumlah:</Text>
                    <View style={barangMasukStyles.formItemStepper}>
                      <AnimatedPressable
                        style={barangMasukStyles.formItemStepperBtn}
                        onPress={() => handleJumlahChange(index, "decrement")}
                      >
                        <Ionicons name="remove" size={18} color="#0D9488" />
                      </AnimatedPressable>
                      <Text style={barangMasukStyles.formItemStepperValue}>
                        {item.jumlah}
                      </Text>
                      <AnimatedPressable
                        style={barangMasukStyles.formItemStepperBtn}
                        onPress={() => handleJumlahChange(index, "increment")}
                      >
                        <Ionicons name="add" size={18} color="#0D9488" />
                      </AnimatedPressable>
                    </View>
                  </View>

                  {/* Harga Beli */}
                  <View style={barangMasukStyles.formItemRow}>
                    <Text style={barangMasukStyles.formItemLabel}>
                      Harga Beli:
                    </Text>
                    <TextInput
                      style={barangMasukStyles.formItemInput}
                      keyboardType="numeric"
                      value={item.harga_beli.toString()}
                      onChangeText={(text) => handleHargaChange(index, text)}
                    />
                  </View>

                  {/* Subtotal */}
                  <View style={barangMasukStyles.formItemRow}>
                    <Text style={barangMasukStyles.formItemLabel}>
                      Subtotal:
                    </Text>
                    <Text style={barangMasukStyles.formItemSubtotal}>
                      Rp {item.subtotal.toLocaleString("id-ID")}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Grand Total Section */}
        {items.length > 0 && (
          <View style={barangMasukStyles.formGrandTotalCard}>
            <Text style={barangMasukStyles.formGrandTotalLabel}>
              Grand Total
            </Text>
            <Text style={barangMasukStyles.formGrandTotalValue}>
              Rp {calculateGrandTotal().toLocaleString("id-ID")}
            </Text>
          </View>
        )}

        {/* Submit Button */}
        <AnimatedPressable
          style={[
            barangMasukStyles.formBtnSubmit,
            submitting && barangMasukStyles.formBtnSubmitDisabled,
          ]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
              <Text style={barangMasukStyles.formBtnSubmitText}>
                Simpan Transaksi
              </Text>
            </>
          )}
        </AnimatedPressable>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Modal Supplier */}
      <Modal
        visible={supplierModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setSupplierModalVisible(false)}
      >
        <View style={barangMasukStyles.modalOverlay}>
          <View style={barangMasukStyles.modalContent}>
            <View style={barangMasukStyles.modalHeader}>
              <Text style={barangMasukStyles.modalTitle}>Pilih Supplier</Text>
              <AnimatedPressable onPress={() => setSupplierModalVisible(false)}>
                <Ionicons name="close" size={28} color="#64748B" />
              </AnimatedPressable>
            </View>
            <ScrollView style={barangMasukStyles.modalList}>
              {suppliers.map((supplier) => (
                <AnimatedPressable
                  key={supplier.id}
                  style={barangMasukStyles.modalItem}
                  onPress={() => handleSelectSupplier(supplier)}
                >
                  <View style={barangMasukStyles.modalItemIconWrapper}>
                    <Ionicons name="business" size={20} color="#0D9488" />
                  </View>
                  <View style={barangMasukStyles.modalItemContent}>
                    <Text style={barangMasukStyles.modalItemTitle}>
                      {supplier.nama_supplier}
                    </Text>
                    <Text style={barangMasukStyles.modalItemSubtitle}>
                      {supplier.kode_supplier}
                      {supplier.no_hp && ` • ${supplier.no_hp}`}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
                </AnimatedPressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal Produk */}
      <Modal
        visible={produkModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setProdukModalVisible(false)}
      >
        <View style={barangMasukStyles.modalOverlay}>
          <View style={barangMasukStyles.modalContent}>
            <View style={barangMasukStyles.modalHeader}>
              <Text style={barangMasukStyles.modalTitle}>Pilih Produk</Text>
              <AnimatedPressable onPress={() => setProdukModalVisible(false)}>
                <Ionicons name="close" size={28} color="#64748B" />
              </AnimatedPressable>
            </View>

            {/* Search Produk */}
            <View style={barangMasukStyles.modalSearchContainer}>
              <Ionicons name="search" size={20} color="#94A3B8" />
              <TextInput
                style={barangMasukStyles.modalSearchInput}
                placeholder="Cari nama produk..."
                placeholderTextColor="#94A3B8"
                value={searchProduk}
                onChangeText={setSearchProduk}
              />
            </View>

            <ScrollView style={barangMasukStyles.modalList}>
              {filteredProduks.map((produk) => (
                <AnimatedPressable
                  key={produk.id}
                  style={barangMasukStyles.modalItem}
                  onPress={() => handleSelectProduk(produk)}
                >
                  <View style={barangMasukStyles.modalItemIconWrapper}>
                    <Ionicons name="cube" size={20} color="#0D9488" />
                  </View>
                  <View style={barangMasukStyles.modalItemContent}>
                    <Text style={barangMasukStyles.modalItemTitle}>
                      {produk.nama_produk}
                    </Text>
                    <Text style={barangMasukStyles.modalItemSubtitle}>
                      {produk.kode_produk} • Rp{" "}
                      {produk.harga_beli.toLocaleString("id-ID")}
                    </Text>
                  </View>
                  <Ionicons name="add-circle" size={24} color="#0D9488" />
                </AnimatedPressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
