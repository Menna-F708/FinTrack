import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import CardActionArea from "@mui/material/CardActionArea";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import { HandCoins } from "lucide-react";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getTransactions } from "../api";

function SelectActionCard() {
  const [income, setIncome] = useState(0);
  const [expense, setExpense] = useState(0);
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    let active = true;

    getTransactions().then((result) => {
      if (!active) return;
      let totalIncome = 0;
      let totalExpense = 0;

      result.forEach((item) => {
        if (item.type?.toLowerCase() === "income") {
          totalIncome += Number(item.Price);
        } else if (item.type?.toLowerCase() === "expense") {
          totalExpense += Number(item.Price);
        }
      });
      setIncome(totalIncome);
      setExpense(totalExpense);
      setBalance(totalIncome - totalExpense);
    });

    return () => {
      active = false;
    };
  }, []);
  const { t } = useTranslation();

  // cards dynamic data
  const cards = [
    {
      id: 1,
      title: t("totalIncome"),
      value: income,
      color: "var(--income)",
      icon: <AttachMoneyIcon />,
    },
    {
      id: 2,
      title: t("totalExpenses"),
      value: expense,
      color: "var(--expense)",
      icon: <HandCoins />,
    },
    {
      id: 3,
      title: t("currentBalance"),
      value: balance,
      color: "var(--balance)",
      icon: <AccountBalanceWalletIcon />,
    },
  ];

  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        justifyContent: "center",
        gap: { xs: 2, md: 3 },
        flexWrap: "wrap",
      }}
    >
      {cards.map((card) => (
        <Card
          className="card"
          key={card.id}
          sx={{
            flex: "1 1 240px",
            minWidth: 0,
            background: "var(--surface)",
            borderRadius: "18px",
            border: "1px solid var(--border)",
            boxShadow: "var(--shadow)",
            minHeight: "140px",
            transition: "0.3s",
            "&:hover": {
              transform: "translateY(-6px)",
              boxShadow: "var(--shadow-hover)",
            },
          }}
        >
          <CardActionArea sx={{ height: "100%" }}>
            <CardContent
              sx={{
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
                px: { xs: 2, sm: 3 },
              }}
            >
              {/* Text */}
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{ color: "var(--muted)", letterSpacing: "0.04em" }}
                >
                  {card.title}
                </Typography>

                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: "bold",
                    color: "var(--text)",
                    mt: 0.5,
                    fontSize: { xs: "1.25rem", sm: "1.5rem" },
                    wordBreak: "break-word",
                  }}
                >
                  {card.value.toLocaleString()} EGP
                </Typography>
              </Box>

              {/* Icon */}
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: "12px",
                  backgroundColor: `color-mix(in srgb, ${card.color} 14%, transparent)`,
                  color: card.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 28,
                }}
              >
                {card.icon}
              </Box>
            </CardContent>
          </CardActionArea>
        </Card>
      ))}
    </Box>
  );
}

export default SelectActionCard;
