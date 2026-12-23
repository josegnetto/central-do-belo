import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Pop } from "@/components/ui/Reveal";
import { Big } from "@/components/ui/Text";

const SHAPE = "M54 3C57 24 74 36 83 52C93 70 90 92 78 105C70 113 60 117 50 117C39 117 29 113 21 105C8 92 6 70 17 52C20 47 24 43 28 38C31 46 34 50 40 53C37 36 41 17 54 3Z";

/** Chama da sequência, de uma cor só. O número fica no bojo, com folga em volta. */
export function Flame({ size, color, ink, children }: { size: number; color: string; ink: string; children?: string }) {
  return (
    <View style={{ width: size, height: size * 1.2 }}>
      <Svg width={size} height={size * 1.2} viewBox="0 0 100 120">
        <Path d={SHAPE} fill={color} />
      </Svg>
      {children && (
        <View style={[styles.belly, { top: size * 0.6 }]}>
          <Pop key={children} from={0.5}>
            <Big size={size * 0.52} color={ink} align="center">
              {children}
            </Big>
          </Pop>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ belly: { position: "absolute", left: 0, right: 0, alignItems: "center" } });
