// Re-export the native module. On web, it will be resolved to WifiInterfaceModule.web.ts
// and on native platforms to WifiInterfaceModule.ts
export { default } from './src/WifiInterfaceModule';
export * from './src/WifiInterface.types';
