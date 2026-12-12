module.exports = {
  presets: ['module:@react-native/babel-preset'],
  // Zod 4 uses `export * as ns from '...'`, which Metro's default Babel
  // preset does not transform. Without this plugin the app shows a blank screen.
  plugins: ['@babel/plugin-transform-export-namespace-from'],
};
