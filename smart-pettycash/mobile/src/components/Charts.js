import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { COLORS, MONO_FONT } from '../theme/colors';
import { formatCompactRupiah } from '../data/demoStore';

export function SimpleBarChart({ data, height = 185, barColor = COLORS.blue600 }) {
  const [width, setWidth] = useState(300);
  const padTop = 18;
  const padBottom = 26;
  const padLeft = 36;
  const padRight = 10;

  const maxVal = Math.max(1000, ...data.map((d) => d.value));
  const chartH = height - padTop - padBottom;
  const chartW = Math.max(120, width - padLeft - padRight);
  const step = data.length ? chartW / data.length : chartW;
  const barW = Math.min(26, Math.max(10, step * 0.56));

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Svg width={width} height={height}>
        {[0, 0.5, 1].map((ratio, idx) => {
          const y = padTop + chartH * (1 - ratio);
          const tickVal = Math.round(maxVal * ratio);
          return (
            <G key={idx}>
              <Line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray="3,3"
                strokeWidth={1}
              />
              <SvgText
                x={padLeft - 6}
                y={y + 4}
                fontSize={9}
                fill={COLORS.textMuted}
                textAnchor="end"
              >
                {formatCompactRupiah(tickVal)}
              </SvgText>
            </G>
          );
        })}

        {data.map((item, idx) => {
          const barH = Math.max(2, (item.value / maxVal) * chartH);
          const x = padLeft + idx * step + (step - barW) / 2;
          const y = padTop + chartH - barH;
          return (
            <G key={idx}>
              <Rect
                x={x}
                y={item.value > 0 ? y : padTop + chartH - 2}
                width={barW}
                height={item.value > 0 ? barH : 2}
                rx={5}
                fill={item.value > 0 ? barColor : '#CBD5E1'}
              />
              <SvgText
                x={x + barW / 2}
                y={height - 8}
                fontSize={9}
                fill={COLORS.textMuted}
                textAnchor="middle"
              >
                {item.label}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

export function SimpleLineChart({ data, height = 185, lineColor = COLORS.sky500 }) {
  const [width, setWidth] = useState(300);
  const padTop = 18;
  const padBottom = 26;
  const padLeft = 36;
  const padRight = 14;

  const maxVal = Math.max(1000, ...data.map((d) => d.value));
  const chartH = height - padTop - padBottom;
  const chartW = Math.max(120, width - padLeft - padRight);
  const count = Math.max(1, data.length - 1);

  const points = data.map((item, idx) => {
    const x = padLeft + (idx / count) * chartW;
    const y = padTop + chartH - (item.value / maxVal) * chartH;
    return { x, y, label: item.label };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Svg width={width} height={height}>
        {[0, 0.5, 1].map((ratio, idx) => {
          const y = padTop + chartH * (1 - ratio);
          const tickVal = Math.round(maxVal * ratio);
          return (
            <G key={idx}>
              <Line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray="3,3"
                strokeWidth={1}
              />
              <SvgText
                x={padLeft - 6}
                y={y + 4}
                fontSize={9}
                fill={COLORS.textMuted}
                textAnchor="end"
              >
                {formatCompactRupiah(tickVal)}
              </SvgText>
            </G>
          );
        })}

        {points.length > 1 ? (
          <Path d={linePath} fill="none" stroke={lineColor} strokeWidth={2.8} strokeLinejoin="round" />
        ) : null}

        {points.map((p, idx) => (
          <G key={idx}>
            <Circle cx={p.x} cy={p.y} r={4} fill={COLORS.navy900} stroke={COLORS.white} strokeWidth={1.5} />
            <SvgText
              x={p.x}
              y={height - 8}
              fontSize={9}
              fill={COLORS.textMuted}
              textAnchor="middle"
            >
              {p.label}
            </SvgText>
          </G>
        ))}
      </Svg>
    </View>
  );
}

export function DenominationDonut({ items }) {
  const size = 156;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = items.reduce((sum, i) => sum + i.count, 0);

  let cumulative = 0;

  return (
    <View style={styles.donutWrap}>
      <View style={styles.donutSvgBox}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
            fill="none"
          />
          {total > 0
            ? items.map((item, idx) => {
                if (item.count === 0) return null;
                const frac = item.count / total;
                const dashLen = frac * circumference;
                const dashOffset = circumference * (1 - cumulative);
                cumulative += frac;
                return (
                  <Circle
                    key={idx}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={item.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${dashLen} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    rotation={-90}
                    origin={`${size / 2}, ${size / 2}`}
                    fill="none"
                  />
                );
              })
            : null}
        </Svg>
        <View style={styles.donutCenter}>
          <Text style={styles.donutTotal}>{total}</Text>
          <Text style={styles.donutSub}>Lembar</Text>
        </View>
      </View>

      <View style={styles.legendList}>
        {items.map((item, idx) => (
          <View key={idx} style={styles.legendRow}>
            <View style={styles.legendLeft}>
              <View style={[styles.legendDot, { backgroundColor: item.color }]} />
              <Text style={styles.legendLabel}>{item.label}</Text>
            </View>
            <Text style={styles.legendCount}>{item.count} lbr</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  donutWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    flexWrap: 'wrap',
  },
  donutSvgBox: {
    width: 156,
    height: 156,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  donutTotal: {
    fontFamily: MONO_FONT,
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.navy900,
  },
  donutSub: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  legendList: {
    flex: 1,
    minWidth: 145,
    gap: 8,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  legendLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  legendCount: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
});
