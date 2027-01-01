// Memória do aparelho e animações não existem no teste: cada biblioteca traz o seu substituto.
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

// O substituto das animações esquece os valores a cada desenho da tela. Aqui eles ficam guardados,
// como no aparelho: as páginas que passam para o lado dependem disso.
jest.mock("react-native-reanimated/mock", () => {
  const { useState } = require("react");
  const library = jest.requireActual("react-native-reanimated/mock");
  const hold = (start) => {
    let now = start;
    return {
      get value() {
        return now;
      },
      set value(next) {
        now = next;
      },
      get: () => now,
      set: (next) => {
        now = typeof next === "function" ? next(now) : next;
      },
    };
  };
  const useHeld = (start) => useState(() => hold(start))[0];
  return { ...library, useSharedValue: useHeld, useScrollOffset: () => useHeld(0) };
});
