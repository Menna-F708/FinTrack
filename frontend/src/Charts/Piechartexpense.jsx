import React, { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useTranslation } from "react-i18next";
import { getTooltipStyle } from "../palette";
import { getTransactions } from "../api";
import { useThemeMode } from "../theme/ThemeContext";

export default function ExpensePieChart() {
  const { palette } = useThemeMode();
  const COLORS = palette.series;
  const [data, setData] = useState([]);
  const { t } = useTranslation();

  useEffect(() => {
    getTransactions().then((result) => {
        const expenses = result.filter((item) => item.type.toLowerCase() === "expense");
        const grouped = {};

        expenses.forEach((item) => {
          if (!grouped[item.Category]) grouped[item.Category] = 0;
          grouped[item.Category] += Number(item.Price);
        });

        const chartData = Object.keys(grouped)
          .map((key) => ({ name: key, value: grouped[key] }))
          .sort((a, b) => b.value - a.value);

        setData(chartData);
      });
  }, []);

  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div style={{ width: "100%" }}>
      <div style={{ position: "relative", width: "100%", height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={72}
              outerRadius={104}
              paddingAngle={data.length > 1 ? 3 : 0}
              cornerRadius={6}
              stroke="none"
              dataKey="value"
              nameKey="name"
              startAngle={90}
              endAngle={-270}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={getTooltipStyle(palette)}
              itemStyle={{ color: palette.text }}
              formatter={(v) => `${Number(v).toLocaleString()} EGP`}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* الإجمالي في منتصف الدونات */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <span style={{ fontSize: 12, color: palette.muted }}>{t("totalExpenses")}</span>
          <span style={{ fontSize: 22, fontWeight: 700, color: palette.text }}>
            {total.toLocaleString()}
          </span>
          <span style={{ fontSize: 12, color: palette.muted }}>EGP</span>
        </div>
      </div>

      {/* Legend */}
      <div
        style={{
          marginTop: 16,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          width: "100%",
          maxWidth: 320,
          marginInline: "auto",
        }}
      >
        {data.map((entry, index) => {
          const pct = total ? Math.round((entry.value / total) * 100) : 0;
          return (
            <div
              key={entry.name}
              style={{
                display: "grid",
                gridTemplateColumns: "auto 1fr auto auto",
                alignItems: "center",
                columnGap: 10,
                fontSize: 14,
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  backgroundColor: COLORS[index % COLORS.length],
                }}
              />
              <span
                style={{
                  color: palette.text,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {entry.name}
              </span>
              <span style={{ color: palette.muted }}>{entry.value.toLocaleString()}</span>
              <span
                style={{
                  color: palette.text,
                  fontWeight: 600,
                  minWidth: 38,
                  textAlign: "right",
                }}
              >
                {pct}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
