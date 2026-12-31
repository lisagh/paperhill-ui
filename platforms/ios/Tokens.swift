// Generated from tokens/tokens.json. Do not edit; run: npm run tokens
import UIKit

public enum Tokens {
    public static let surface = dynamic(light: 0xFFFFFF, dark: 0x13171F)
    public static let surfaceSubtle = dynamic(light: 0xF6F7F9, dark: 0x1F242E)
    public static let text = dynamic(light: 0x13171F, dark: 0xF6F7F9)
    public static let textMuted = dynamic(light: 0x4A515E, dark: 0x949DAB)
    public static let borderField = dynamic(light: 0x6B7280, dark: 0x949DAB)
    public static let borderSubtle = dynamic(light: 0xD8DCE2, dark: 0x313743)
    public static let accent = dynamic(light: 0x1B5AD0, dark: 0x93B9FF)
    public static let accentPressed = dynamic(light: 0x1445A5, dark: 0xFFFFFF)
    public static let onAccent = dynamic(light: 0xFFFFFF, dark: 0x13171F)
    public static let focus = dynamic(light: 0x1445A5, dark: 0xFFFFFF)
    public static let danger = dynamic(light: 0xB3231E, dark: 0xFFA9A4)
    public static let onDanger = dynamic(light: 0xFFFFFF, dark: 0x13171F)

    public static let sizeSpaceXs: CGFloat = 4
    public static let sizeSpaceSm: CGFloat = 8
    public static let sizeSpaceMd: CGFloat = 16
    public static let sizeSpaceLg: CGFloat = 24
    public static let sizeRadius: CGFloat = 8
    public static let sizeControlHeight: CGFloat = 48
    public static let sizeBorder: CGFloat = 1
    public static let sizeFocusRing: CGFloat = 3
    public static let sizeFontBody: CGFloat = 16
    public static let sizeFontSmall: CGFloat = 14
    public static let sizeFontTitle: CGFloat = 24

    private static func dynamic(light: UInt32, dark: UInt32) -> UIColor {
        UIColor { $0.userInterfaceStyle == .dark ? color(dark) : color(light) }
    }

    private static func color(_ hex: UInt32) -> UIColor {
        UIColor(
            red: CGFloat((hex >> 16) & 0xFF) / 255,
            green: CGFloat((hex >> 8) & 0xFF) / 255,
            blue: CGFloat(hex & 0xFF) / 255,
            alpha: 1
        )
    }
}
