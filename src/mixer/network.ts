import * as Network from 'expo-network';
import { Platform } from 'react-native';
import WifiInterfaceModule from '../../modules/wifi-interface';
import { ipv4SubnetPrefix } from './discovery';

export const DEFAULT_XR18_LAN_PREFIX = '192.168.0.';

/** Returns the Wi-Fi LAN IPv4 address, never the USB link-local interface. */
export async function getLocalWifiIpAddress(): Promise<string | null> {
  if (Platform.OS === 'ios') {
    const wifiIpAddress = await WifiInterfaceModule?.getWifiIpAddressAsync() ?? null;
    return ipv4SubnetPrefix(wifiIpAddress) ? wifiIpAddress : null;
  }
  const ipAddress = await Network.getIpAddressAsync();
  return ipv4SubnetPrefix(ipAddress) ? ipAddress : null;
}
