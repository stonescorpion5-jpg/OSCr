import ExpoModulesCore
import Darwin

public class WifiInterfaceModule: Module {
  public func definition() -> ModuleDefinition {
    Name("WifiInterface")

    AsyncFunction("getWifiIpAddressAsync") { () -> String? in
      var interfaces: UnsafeMutablePointer<ifaddrs>?
      guard getifaddrs(&interfaces) == 0, let firstInterface = interfaces else {
        return nil
      }
      defer { freeifaddrs(interfaces) }

      for interface in sequence(first: firstInterface, next: { $0.pointee.ifa_next }) {
        let address = interface.pointee.ifa_addr
        guard
          interface.pointee.ifa_name != nil,
          String(cString: interface.pointee.ifa_name) == "en0",
          address?.pointee.sa_family == UInt8(AF_INET)
        else {
          continue
        }

        var host = [CChar](repeating: 0, count: Int(NI_MAXHOST))
        let result = getnameinfo(
          address,
          socklen_t(address!.pointee.sa_len),
          &host,
          socklen_t(host.count),
          nil,
          0,
          NI_NUMERICHOST
        )

        if result == 0 {
          let ipAddress = String(cString: host)
          if !ipAddress.hasPrefix("169.254.") && ipAddress != "0.0.0.0" {
            return ipAddress
          }
        }
      }

      return nil
    }
  }
}
