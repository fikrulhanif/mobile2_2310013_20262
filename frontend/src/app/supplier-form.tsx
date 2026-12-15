import { getAuthSession } from "@/services/authService";
import {
  createSupplierApi,
  fetchDetailSupplierApi,
  updateSupplierApi,
} from "@/services/supplierService";
import { supplierStyles } from "@/styles/supplierStyles";
import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function SupplierFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const supplierId = Number(id);
  const insets = useSafeAreaInsets();

  const [loadingInit, setLoadingInit] = useState(isEdit);
  const [kodeSupplier, setKodeSupplier] = useState("");
  const [namaSupplier, setNamaSupplier] = useState("");
  const [namaKontak, setNamaKontak] = useState("");
  const [noHp, setNoHp] = useState("");
  const [email, setEmail] = useState("");
  const [alamat, setAlamat] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadDetail = async () => {
      if (!isEdit || !supplierId) return;
      try {
        const session = await getAuthSession();
        if (!session?.token) {
          router.replace("/login");
          return;
        }

        const detail = await fetchDetailSupplierApi(session.token, supplierId);
        const s = detail.data;
        setKodeSupplier(s.kode_supplier);
        setNamaSupplier(s.nama_supplier);
        setNamaKontak(s.nama_kontak || "");
        setNoHp(s.no_hp);
        setEmail(s.email || "");
        setAlamat(s.alamat || "");
      } catch (error) {
        const msg =
          error instanceof Error
            ? error.message
            : "Gagal memuat data supplier.";
        Alert.alert("Error", msg);
      } finally {
        setLoadingInit(false);
      }
    };
    loadDetail();
  }, [isEdit, supplierId]);

  const handleSimpan = async () => {
    if (!kodeSupplier.trim() || !namaSupplier.trim() || !noHp.trim()) {
      Alert.alert(
        "Input Belum Lengkap",
        "Kode, Nama Supplier, dan Nomor HP wajib diisi.",
      );
      return;
    }

    setSaving(true);
    try {
      const session = await getAuthSession();
      if (!session?.token) {
        router.replace("/login");
        return;
      }

      const payload = {
        kode_supplier: kodeSupplier.trim(),
        nama_supplier: namaSupplier.trim(),
        nama_kontak: namaKontak.trim(),
        no_hp: noHp.trim(),
        email: email.trim(),
        alamat: alamat.trim(),
      };

      const res = isEdit
        ? await updateSupplierApi(session.token, supplierId, payload)
        : await createSupplierApi(session.token, payload);

      Alert.alert("Berhasil", res.message, [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Gagal menyimpan data supplier.";
      Alert.alert("Simpan Gagal", msg);
    } finally {
      setSaving(false);
    }
  };

  if (loadingInit) {
    return (
      <View
        style={[
          supplierStyles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={supplierStyles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Stack.Screen
        options={{
          title: isEdit ? "Edit Data Supplier" : "Tambah Supplier Baru",
          headerStyle: { backgroundColor: "#FFFFFF" },
          headerTintColor: "#0F172A",
          headerShadowVisible: false,
          headerBackTitle: "Kembali",
          presentation: "card",
        }}
      />

      <ScrollView
        contentContainerStyle={[
          supplierStyles.formScroll,
          { paddingBottom: Math.max(40, insets.bottom + 20) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={supplierStyles.formCard}>
          <Text style={supplierStyles.cardSectionTitle}>
            Informasi Supplier
          </Text>

          <View>
            <Text style={supplierStyles.label}>Kode Supplier *</Text>
            <TextInput
              style={supplierStyles.inputBox}
              placeholder="Contoh: SUP-001"
              placeholderTextColor="#94A3B8"
              autoCapitalize="characters"
              value={kodeSupplier}
              onChangeText={setKodeSupplier}
            />
          </View>

          <View>
            <Text style={supplierStyles.label}>Nama Supplier *</Text>
            <TextInput
              style={supplierStyles.inputBox}
              placeholder="Contoh: PT. ABC Distributor"
              placeholderTextColor="#94A3B8"
              value={namaSupplier}
              onChangeText={setNamaSupplier}
            />
          </View>

          <View>
            <Text style={supplierStyles.label}>Nama Kontak (PIC/Sales)</Text>
            <TextInput
              style={supplierStyles.inputBox}
              placeholder="Contoh: Budi Santoso"
              placeholderTextColor="#94A3B8"
              value={namaKontak}
              onChangeText={setNamaKontak}
            />
          </View>

          <View>
            <Text style={supplierStyles.label}>Nomor HP / WhatsApp *</Text>
            <TextInput
              style={supplierStyles.inputBox}
              placeholder="Contoh: 081234567890"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              value={noHp}
              onChangeText={setNoHp}
            />
          </View>

          <View>
            <Text style={supplierStyles.label}>Email (Opsional)</Text>
            <TextInput
              style={supplierStyles.inputBox}
              placeholder="Contoh: supplier@example.com"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View>
            <Text style={supplierStyles.label}>
              Alamat Kantor / Gudang (Opsional)
            </Text>
            <TextInput
              style={supplierStyles.textAreaBox}
              placeholder="Alamat lengkap supplier..."
              placeholderTextColor="#94A3B8"
              multiline
              value={alamat}
              onChangeText={setAlamat}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[
            supplierStyles.submitButton,
            saving && supplierStyles.submitButtonDisabled,
          ]}
          activeOpacity={0.85}
          disabled={saving}
          onPress={handleSimpan}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="save-outline" size={20} color="#FFFFFF" />
              <Text style={supplierStyles.submitButtonText}>
                {isEdit ? "Simpan Perubahan" : "Simpan Supplier Baru"}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
