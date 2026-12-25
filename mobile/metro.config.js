const path = require('path')
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)

// The game itself lives one folder up and is shared with the website.
const gameFolder = path.resolve(__dirname, '../src')
config.watchFolders = [...(config.watchFolders ?? []), gameFolder]

// Its packages must come from this app's node_modules. Otherwise the app
// would load a second copy of React from the website's node_modules.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const isPackage = !moduleName.startsWith('.') && !path.isAbsolute(moduleName)
  if (isPackage && context.originModulePath.startsWith(gameFolder + path.sep)) {
    const fromApp = { ...context, originModulePath: path.join(__dirname, 'index.ts') }
    return context.resolveRequest(fromApp, moduleName, platform)
  }
  return context.resolveRequest(context, moduleName, platform)
}

module.exports = config
