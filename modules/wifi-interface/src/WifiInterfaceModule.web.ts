import { registerWebModule, NativeModule } from 'expo';

// WifiInterfaceModule is not available on the web platform.
class WifiInterfaceModule extends NativeModule<{}> {}

export default registerWebModule(WifiInterfaceModule, 'WifiInterfaceModule');
