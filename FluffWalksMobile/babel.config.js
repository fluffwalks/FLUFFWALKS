module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Removed react-native-dotenv plugin to fix React hooks error
    ]
  };
};
