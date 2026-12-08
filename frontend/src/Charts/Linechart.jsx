import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useEffect, useState } from "react";
import "../App.css";
import { compact, getTooltipStyle } from "../palette";
import { getTransactions } from "../api";
import { useThemeMode } from "../theme/ThemeContext";

export default function IndexLineChart() {
  const { palette } = useThemeMode();
  const [data, setData] = useState([]);

  useEffect(() => {
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

    const defaultData = months.map((month) => ({
      name: month,
      income: 0,
      expense: 0,
    }));

    getTransactions()
      .then((result) => {
        const monthlyData = defaultData.map((monthItem) => {
          let income = 0;
          let expense = 0;

          result.forEach((item) => {
            const itemMonth = new Date(item.date).toLocaleString("default", {
              month: "short",
            });
            if (itemMonth === monthItem.name) {
              if (item.type.toLowerCase() === "income")
                income += Number(item.Price);
              else if (item.type.toLowerCase() === "expense")
                expense += Number(item.Price);
            }
          });

          return { ...monthItem, income, expense };
        });

        setData(monthlyData);
      })
      .catch(() => {
        setData(defaultData);
      });
  }, []);

  const tick = { fill: palette.muted, fontSize: 12 };

  return (
    <div style={{ width: "100%", margin: "auto", height: "clamp(260px, 45vw, 400px)" }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
          <defs>
            <linearGradient id="fillIncome" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.income} stopOpacity={0.35} />
              <stop offset="100%" stopColor={palette.income} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="fillExpense" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.expense} stopOpacity={0.3} />
              <stop offset="100%" stopColor={palette.expense} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={palette.grid} />
          <XAxis dataKey="name" tickLine={false} axisLine={false} tick={tick} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={tick}
            width={48}
            tickFormatter={compact}
          />
          <Tooltip
            cursor={{ stroke: palette.border, strokeWidth: 1 }}
            contentStyle={getTooltipStyle(palette)}
            labelStyle={{ color: palette.muted }}
            itemStyle={{ color: palette.text }}
            formatter={(v) => `${Number(v).toLocaleString()} EGP`}
          />
          <Legend
            verticalAlign="top"
            align="right"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ paddingBottom: 12 }}
            formatter={(value) => <span style={{ color: palette.muted }}>{value}</span>}
          />
          <Area
            type="monotone"
            dataKey="income"
            name="Income"
            stroke={palette.income}
            strokeWidth={2.5}
            fill="url(#fillIncome)"
            dot={false}
            activeDot={{ r: 5, strokeWidth: 0 }}
          />
          <Area
            type="monotone"
            dataKey="expense"
            name="Expense"
            stroke={palette.expense}
            strokeWidth={2.5}
            fill="url(#fillExpense)"
            dot={false}
            activeDot={{ r: 5, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
