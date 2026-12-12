module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  // React Navigation ships modern ES modules that Jest can't read directly,
  // so tell Babel to transform them as well as the react-native packages.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-redux|@reduxjs/toolkit|immer|@react-native-vector-icons)/)',
  ],
};
