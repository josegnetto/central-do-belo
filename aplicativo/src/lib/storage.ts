import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Memória do aparelho. Se ela não estiver disponível (navegador que bloqueia,
 * espaço cheio), o app segue funcionando e só esquece ao fechar.
 */
const memory = new Map<string, string>();

export const storage = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = (await AsyncStorage.getItem(key)) ?? memory.get(key) ?? null;
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      const raw = memory.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    }
  },
  async set(key: string, value: unknown): Promise<void> {
    const raw = JSON.stringify(value);
    memory.set(key, raw);
    try {
      await AsyncStorage.setItem(key, raw);
    } catch {
      // fica só na memória
    }
  },
};
