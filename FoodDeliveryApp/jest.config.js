module.exports = {
  preset: '@react-native/jest-preset',
  // React Navigation ships ES modules that Jest needs to transform.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native|@react-navigation|react-native-safe-area-context|react-native-screens)/)',
  ],
};
