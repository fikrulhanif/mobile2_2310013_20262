import { getAuthSession } from "@/services/authService";
import {
  createPelangganApi,
  fetchDetailPelangganApi,
  updatePelangganApi,
} from "@/services/pelangganService";
import { pelangganStyles } from "@/styles/pelangganStyles";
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

export default function PelangganFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const pelangganId = Number(id);
  const insets = useSafeAreaInsets();

  const [loadingInit, setLoadingInit] = useState(isEdit);
  const [kodePelanggan, setKodePelanggan] = useState("");
  const [namaPelanggan, setNamaPelanggan] = useState("");
  const [noHp, setNoHp] = useState("");
  const [email, setEmail] = useState("");
  const [alamat, setAlamat] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadDetail = async () => {
      if (!isEdit || !pelangganId) return;
      try {
        const session = await getAuthSession();
        if (!session?.token) {
          router.replace("/login");
          return;
        }

        const detail = await fetchDetailPelangganApi(
          session.token,
          pelangganId,
        );
        const p = detail.data;
        setKodePelanggan(p.kode_pelanggan);
        setNamaPelanggan(p.nama_pelanggan);
        setNoHp(p.no_hp || "");
        setEmail(p.email || "");
        setAlamat(p.alamat || "");
      } catch (error) {
        const msg =
          error instanceof Error
            ? error.message
            : "Gagal memuat data pelanggan.";
        Alert.alert("Error", msg);
      } finally {
        setLoadingInit(false);
      }
    };
    loadDetail();
  }, [isEdit, pelangganId]);

  const handleSimpan = async () => {
    if (!kodePelanggan.trim() || !namaPelanggan.trim()) {
      Alert.alert(
        "Input Belum Lengkap",
        "Kode dan Nama Pelanggan wajib diisi.",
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
        kode_pelanggan: kodePelanggan.trim(),
        nama_pelanggan: namaPelanggan.trim(),
        no_hp: noHp.trim(),
        email: email.trim(),
        alamat: alamat.trim(),
      };

      const res = isEdit
        ? await updatePelangganApi(session.token, pelangganId, payload)
        : await createPelangganApi(session.token, payload);

      Alert.alert("Berhasil", res.message, [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Gagal menyimpan data pelanggan.";
      Alert.alert("Simpan Gagal", msg);
    } finally {
      setSaving(false);
    }
  };

  if (loadingInit) {
    return (
      <View
        style={[
          pelangganStyles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={pelangganStyles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Stack.Screen
        options={{
          title: isEdit ? "Edit Data Pelanggan" : "Tambah Pelanggan Baru",
          headerStyle: { backgroundColor: "#FFFFFF" },
          headerTintColor: "#0F172A",
          headerShadowVisible: false,
          headerBackTitle: "Kembali",
          presentation: "card",
        }}
      />

      <ScrollView
        contentContainerStyle={[
          pelangganStyles.formScroll,
          { paddingBottom: Math.max(40, insets.bottom + 20) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={pelangganStyles.formCard}>
          <Text style={pelangganStyles.cardSectionTitle}>
            Informasi Pelanggan
          </Text>

          <View>
            <Text style={pelangganStyles.label}>Kode Pelanggan *</Text>
            <TextInput
              style={pelangganStyles.inputBox}
              placeholder="Contoh: PLG-001"
              placeholderTextColor="#94A3B8"
              autoCapitalize="characters"
              value={kodePelanggan}
              onChangeText={setKodePelanggan}
            />
          </View>

          <View>
            <Text style={pelangganStyles.label}>Nama Pelanggan *</Text>
            <TextInput
              style={pelangganStyles.inputBox}
              placeholder="Contoh: John Doe"
              placeholderTextColor="#94A3B8"
              value={namaPelanggan}
              onChangeText={setNamaPelanggan}
            />
          </View>

          <View>
            <Text style={pelangganStyles.label}>Nomor HP / WhatsApp</Text>
            <TextInput
              style={pelangganStyles.inputBox}
              placeholder="Contoh: 081234567890"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              value={noHp}
              onChangeText={setNoHp}
            />
          </View>

          <View>
            <Text style={pelangganStyles.label}>Email (Opsional)</Text>
            <TextInput
              style={pelangganStyles.inputBox}
              placeholder="Contoh: john@example.com"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View>
            <Text style={pelangganStyles.label}>Alamat (Opsional)</Text>
            <TextInput
              style={pelangganStyles.textAreaBox}
              placeholder="Alamat lengkap pelanggan..."
              placeholderTextColor="#94A3B8"
              multiline
              value={alamat}
              onChangeText={setAlamat}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[
            pelangganStyles.submitButton,
            saving && pelangganStyles.submitButtonDisabled,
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
              <Text style={pelangganStyles.submitButtonText}>
                {isEdit ? "Simpan Perubahan" : "Simpan Pelanggan Baru"}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
