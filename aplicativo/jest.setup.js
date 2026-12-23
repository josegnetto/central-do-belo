// Memória do aparelho e animações não existem no teste: cada biblioteca traz o seu substituto.
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
