/* eslint-env jest */
// Native modules do not exist in Jest, so replace them with simple fakes.

jest.mock('react-native-keychain', () => {
  let stored = null;
  return {
    setGenericPassword: jest.fn(async (_u, password) => {
      stored = { password };
      return true;
    }),
    getGenericPassword: jest.fn(async () => stored || false),
    resetGenericPassword: jest.fn(async () => {
      stored = null;
      return true;
    }),
  };
});

jest.mock('@react-native-async-storage/async-storage', () => {
  const store = {};
  return {
    __esModule: true,
    default: {
      setItem: jest.fn(async (k, v) => {
        store[k] = v;
      }),
      getItem: jest.fn(async k => (k in store ? store[k] : null)),
      removeItem: jest.fn(async k => {
        delete store[k];
      }),
    },
  };
});

// Icons are drawn from a native font; render nothing in tests.
jest.mock('@react-native-vector-icons/feather', () => ({
  __esModule: true,
  default: () => null,
}));
