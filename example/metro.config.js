// The example uses the components straight from ../src, and only this folder's copy of React.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('node:path');

const library = path.resolve(__dirname, '..');
const config = getDefaultConfig(__dirname);
const outside = path.join(library, 'node_modules').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

config.watchFolders = [path.join(library, 'src')];
config.resolver.nodeModulesPaths = [path.join(__dirname, 'node_modules')];
config.resolver.blockList = [config.resolver.blockList, new RegExp(`^${outside}/.*`)].flat().filter(Boolean);

module.exports = config;
