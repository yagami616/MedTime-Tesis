import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { useNavigation } from "@react-navigation/native";

import { colors } from "../src/theme/colors";
import { saveMedicineLocally, MedDose, MedItem } from "../src/storage/localMedicines";
import { useAuth } from "../App";

/* ---------- Catálogo local (sencillo) ---------- */
/*  Puedes mover esto a un archivo propio cuando quieras */
const CATALOG: Record<
  string,
  { doses: MedDose[] }
> = {
  Paracetamol: { doses: ["1 g", "500 mg"] },
  Ibuprofeno: { doses: ["400 mg", "600 mg"] },
  Aspirina: { doses: ["100 mg", "500 mg"] },
  Omeprazol: { doses: ["20 mg"] },
  Amoxicilina: { doses: ["500 mg", "875 mg"] },
};
const CATALOG_NAMES = Object.keys(CATALOG);

export default function AddMedicineScreen() {
  const nav = useNavigation<any>();
  const { user } = useAuth();

  const [query, setQuery] = useState("");
  const [selectedMed, setSelectedMed] = useState<string | null>(null);
  const [selectedDose, setSelectedDose] = useState<MedDose | null>(null);

  const [times, setTimes] = useState<Date[]>([]);
  const [timePickerVisible, setTimePickerVisible] = useState(false);

  /* Sugerencias por coincidencia local */
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return CATALOG_NAMES.filter((n) => n.toLowerCase().includes(q));
  }, [query]);

  const doseOptions = selectedMed ? CATALOG[selectedMed]?.doses ?? [] : [];

  const onPickTime = (_: DateTimePickerEvent, d?: Date) => {
    setTimePickerVisible(false);
    if (d) {
      setTimes((prev) => [...prev, d]);
    }
  };

  const removeTime = (idx: number) => {
    setTimes((prev) => prev.filter((_, i) => i !== idx));
  };

  const onSelectSuggestion = (name: string) => {
    setSelectedMed(name);
    setQuery(name);
    setSelectedDose(null);
  };

  const onSave = async () => {
    try {
      if (!selectedMed) return Alert.alert("Falta el medicamento", "Selecciona un medicamento del listado.");
      if (!selectedDose) return Alert.alert("Falta la dosis", "Selecciona una dosis disponible.");
      if (times.length === 0) return Alert.alert("Horarios", "Agrega al menos un horario.");

      const item: MedItem = {
        id: `${Date.now()}`,
        name: selectedMed,
        dose: selectedDose,
        times: times.map((t) => t.toISOString()),
        owner: user?.mode === "guest" ? "guest" : "user",
        createdAt: new Date().toISOString(),
      };

      await saveMedicineLocally(item);
      Alert.alert("Éxito", "Medicamento agregado.", [
        { text: "OK", onPress: () => { /* permanecer */ } },
      ]);

      // reset mínimo
      // (si prefieres no limpiar, quita estas líneas)
      setTimes([]);
      setSelectedDose(null);
      // mantenemos selectedMed/query para agregar más horarios rápido
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "No se pudo guardar el medicamento.");
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={s.container}>

        <Text style={s.title}>Agregar medicamento</Text>

        {/* Buscador de medicamento (autocompletado local) */}
        <Text style={s.label}>Medicamento</Text>
        <TextInput
          value={query}
          onChangeText={(t) => {
            setQuery(t);
            setSelectedMed(null);
            setSelectedDose(null);
          }}
          placeholder="Escribe el nombre (ej: para… → Paracetamol)"
          style={s.input}
        />

        {/* Lista de sugerencias */}
        {selectedMed === null && suggestions.length > 0 && (
          <FlatList
            data={suggestions}
            keyboardShouldPersistTaps="handled"
            keyExtractor={(x) => x}
            style={s.suggestions}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => onSelectSuggestion(item)} style={s.suggestionItem}>
                <Text style={s.suggestionText}>{item}</Text>
              </TouchableOpacity>
            )}
          />
        )}

        {/* Selector de dosis (depende del medicamento) */}
        <Text style={[s.label, { marginTop: 16 }]}>Dosis</Text>
        <View style={s.pickerBox}>
          <Picker
              enabled={!!selectedMed}
              selectedValue={selectedDose ?? undefined}
              onValueChange={(v: MedDose | undefined) => setSelectedDose(v ?? null)}
              dropdownIconColor={colors.primaryDark}
            >

            <Picker.Item label={selectedMed ? "Selecciona una dosis…" : "Selecciona primero un medicamento"} value={undefined} />
            {doseOptions.map((d) => (
              <Picker.Item key={d} label={d} value={d} />
            ))}
          </Picker>
        </View>

        {/* Gestión de horarios */}
        <Text style={[s.label, { marginTop: 16 }]}>Horarios</Text>
        <View style={s.row}>
          <TouchableOpacity style={[s.chipBtn, { backgroundColor: colors.primary }]} onPress={() => setTimePickerVisible(true)}>
            <Text style={s.chipBtnText}>+ Agregar hora</Text>
          </TouchableOpacity>
        </View>

        {times.length > 0 && (
          <View style={s.chipsWrap}>
            {times.map((d, idx) => {
              const hh = d.getHours().toString().padStart(2, "0");
              const mm = d.getMinutes().toString().padStart(2, "0");
              return (
                <View key={`${d.toISOString()}-${idx}`} style={s.chip}>
                  <Text style={s.chipText}>{hh}:{mm}</Text>
                  <TouchableOpacity onPress={() => removeTime(idx)} style={s.chipDel}>
                    <Text style={s.chipDelText}>—</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        {timePickerVisible && (
          <DateTimePicker
            value={new Date()}
            mode="time"
            is24Hour
            onChange={onPickTime}
          />
        )}

        {/* Botones de acción */}
        <View style={{ height: 16 }} />
        <TouchableOpacity style={[s.btn, s.btnPrimary]} onPress={onSave}>
          <Text style={s.btnText}>Guardar medicamento</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[s.btn, s.btnSecondary]}
          onPress={() => nav.navigate("Lista")}
        >
          <Text style={s.btnText}>Ver mi lista</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "800", color: colors.primaryDark, marginBottom: 10 },
  label: { fontSize: 14, color: "#555", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#e4e6eb",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#fff",
  },
  suggestions: {
    maxHeight: 140,
    borderWidth: 1,
    borderColor: "#e4e6eb",
    borderRadius: 10,
    marginTop: 6,
  },
  suggestionItem: { paddingHorizontal: 12, paddingVertical: 10 },
  suggestionText: { color: "#333" },

  pickerBox: {
    borderWidth: 1,
    borderColor: "#e4e6eb",
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#fff",
  },

  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  chipBtn: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 999 },
  chipBtnText: { color: "#fff", fontWeight: "700" },

  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#f2f6ff",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#e4e6eb",
    gap: 6,
  },
  chipText: { color: colors.primaryDark, fontWeight: "700" },
  chipDel: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
  },
  chipDelText: { color: "#444", fontWeight: "900" },

  btn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  btnPrimary: { backgroundColor: colors.primary },
  btnSecondary: { backgroundColor: colors.secondary },
  btnText: { color: "#fff", fontWeight: "800" },
});
