const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

// The package itself is the folder above, which Metro does not watch by default.
const root = path.resolve(__dirname, '..');

module.exports = mergeConfig(getDefaultConfig(__dirname), {
  watchFolders: [root],
  resolver: {
    extraNodeModules: { '@mapngin/maphero-live-tracking': root },
    nodeModulesPaths: [path.join(__dirname, 'node_modules')],
    // The package's own copies are for its tests. An app must contain only one of each.
    blockList: ['react', 'react-native'].map(
      name => new RegExp(`^${root}/node_modules/${name}/.*$`),
    ),
  },
});
