const path = require('path');

// Links the package in the folder above. An app that installed it from npm needs none of this.
module.exports = {
  dependencies: {
    '@mapngin/maphero-live-tracking': { root: path.join(__dirname, '..') },
  },
};
