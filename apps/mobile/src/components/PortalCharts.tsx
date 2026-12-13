import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Line, Rect, Text as SvgText } from "react-native-svg";
import { Theme } from "../constants/theme";

export interface ChartBucket {
  label: string;
  revenue: number;
  count: number;
}

export function RevenueTrendChart({
  title,
  subtitle,
  data,
  formatPrice,
}: {
  title: string;
  subtitle?: string;
  data: ChartBucket[];
  formatPrice: (amount: number) => string;
}) {
  const safeData = data.length > 0 ? data : [{ label: "Current", revenue: 0, count: 0 }];
  const maxRevenue = Math.max(1, ...safeData.map((d) => d.revenue));
  const totalRev = safeData.reduce((s, d) => s + d.revenue, 0);
  const totalCount = safeData.reduce((s, d) => s + d.count, 0);

  const svgWidth = 520;
  const svgHeight = 190;
  const padLeft = 14;
  const padRight = 14;
  const padTop = 26;
  const padBottom = 34;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;
  const slotW = plotW / safeData.length;
  const barW = Math.min(44, Math.max(18, slotW * 0.52));

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
        </View>
        <View style={styles.pill}>
          <Text style={styles.pillText}>
            {formatPrice(totalRev)} · {totalCount} stays
          </Text>
        </View>
      </View>

      <View style={styles.svgWrap}>
        <Svg width="100%" height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
          {[0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padTop + plotH * (1 - ratio);
            return (
              <Line
                key={ratio}
                x1={padLeft}
                y1={y}
                x2={svgWidth - padRight}
                y2={y}
                stroke="#E6ECE8"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            );
          })}

          {safeData.map((item, idx) => {
            const barH = item.revenue > 0 ? Math.max(8, (item.revenue / maxRevenue) * plotH) : 4;
            const x = padLeft + idx * slotW + (slotW - barW) / 2;
            const y = padTop + plotH - barH;
            const fill = item.revenue > 0 ? "#173D32" : "#D8DFD9";

            return (
              <React.Fragment key={`${item.label}-${idx}`}>
                <Rect x={x} y={y} width={barW} height={barH} rx={6} fill={fill} />
                {item.revenue > 0 && (
                  <Rect x={x} y={y} width={barW} height={Math.min(5, barH)} rx={3} fill="#65E6B5" />
                )}
                <SvgText
                  x={x + barW / 2}
                  y={Math.max(12, y - 6)}
                  fontSize="10"
                  fontWeight="700"
                  fill="#173D32"
                  textAnchor="middle"
                >
                  {item.revenue >= 1000
                    ? `₹${Math.round(item.revenue / 1000)}k`
                    : item.revenue > 0
                    ? `₹${Math.round(item.revenue)}`
                    : "₹0"}
                </SvgText>
                <SvgText
                  x={x + barW / 2}
                  y={svgHeight - 12}
                  fontSize="10.5"
                  fontWeight="700"
                  fill="#596A61"
                  textAnchor="middle"
                >
                  {item.label}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>
      </View>
    </View>
  );
}

export function BreakdownBarList({
  title,
  items,
  valueFormatter,
}: {
  title: string;
  items: { label: string; value: number; subtitle?: string; color?: string }[];
  valueFormatter?: (val: number) => string;
}) {
  const maxVal = Math.max(1, ...items.map((i) => i.value));

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {items.length === 0 ? (
        <Text style={styles.sub}>No activity recorded yet.</Text>
      ) : (
        <View style={{ gap: 10, marginTop: 6 }}>
          {items.map((item, idx) => {
            const pct = Math.max(4, Math.round((item.value / maxVal) * 100));
            return (
              <View key={`${item.label}-${idx}`} style={{ gap: 4 }}>
                <View style={styles.barLabelRow}>
                  <Text style={styles.barName} numberOfLines={1}>
                    {item.label}
                  </Text>
                  <Text style={styles.barValue}>
                    {valueFormatter ? valueFormatter(item.value) : item.value}
                    {item.subtitle ? ` · ${item.subtitle}` : ""}
                  </Text>
                </View>
                <View style={styles.track}>
                  <View
                    style={[
                      styles.fill,
                      {
                        width: `${pct}%`,
                        backgroundColor: item.color || Theme.colors.forestDeep,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 16,
    gap: 10,
  },
  headerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  sub: {
    fontSize: 12,
    color: Theme.colors.slateMuted,
    marginTop: 2,
  },
  pill: {
    backgroundColor: "#E5F4EC",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Theme.radius.full,
  },
  pillText: {
    fontSize: 11.5,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  svgWrap: {
    width: "100%",
    minHeight: 190,
  },
  barLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  barName: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    flex: 1,
  },
  barValue: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  track: {
    height: 8,
    borderRadius: 999,
    backgroundColor: "#EBF1ED",
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 999,
  },
});
