import { NativeModule, requireOptionalNativeModule } from 'expo';

declare class WifiInterfaceModule extends NativeModule<{}> {
  getWifiIpAddressAsync(): Promise<string | null>;
}

export default requireOptionalNativeModule<WifiInterfaceModule>('WifiInterface');
