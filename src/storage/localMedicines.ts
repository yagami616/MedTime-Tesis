import AsyncStorage from "@react-native-async-storage/async-storage";

export type MedDose = string;

export type MedItem = {
  id: string;
  name: string;
  dose: MedDose;
  times: string[];       // ISO strings
  owner: "guest" | "user";
  createdAt: string;     // ISO
};

const KEY = "medtime:meds";

export async function readAllMedicines(): Promise<MedItem[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as MedItem[];
  } catch {
    return [];
  }
}

export async function saveMedicineLocally(item: MedItem): Promise<void> {
  const all = await readAllMedicines();
  const next = [item, ...all];
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
}
