import * as React from "react";
import {
  TextField,
  Grid,
  Typography,
  IconButton,
  InputAdornment,
  Button,
  Paper,
} from "@mui/material";

import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import StorefrontIcon from "@mui/icons-material/Storefront";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import SavingsIcon from "@mui/icons-material/Savings";
import ReplayIcon from "@mui/icons-material/Replay";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import BuildCircleIcon from "@mui/icons-material/BuildCircle";
import PercentIcon from "@mui/icons-material/Percent";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import CreditScoreIcon from "@mui/icons-material/CreditScore";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import LinkIcon from "@mui/icons-material/Link";
import VolunteerActivismIcon from "@mui/icons-material/VolunteerActivism";
import SchoolIcon from "@mui/icons-material/School";
import CloseIcon from "@mui/icons-material/Close";
import { useState } from "react";
import { Select, MenuItem, FormControl, InputLabel } from "@mui/material";
import { useTranslation } from "react-i18next";
import { addTransaction } from "../api";

const incomeCategories = [
  { name: "Salary", icon: <AttachMoneyIcon />, color: "#22c55e" },
  { name: "Freelance", icon: <WorkOutlineIcon />, color: "#0ea5e9" },
  { name: "Business", icon: <StorefrontIcon />, color: "#6366f1" },
  { name: "Commission", icon: <PercentIcon />, color: "#14b8a6" },
  { name: "Bonus", icon: <EmojiEventsIcon />, color: "#facc15" },
  { name: "Overtime", icon: <AccessTimeIcon />, color: "#a855f7" },
  { name: "Tips", icon: <VolunteerActivismIcon />, color: "#f59e0b" },
  { name: "Investments", icon: <TrendingUpIcon />, color: "#10b981" },
  { name: "Dividends", icon: <AccountBalanceIcon />, color: "#16a34a" },
  { name: "Interest", icon: <SavingsIcon />, color: "#22c55e" },
  { name: "Rental Income", icon: <HomeWorkIcon />, color: "#9333ea" },
  { name: "Royalties", icon: <LibraryBooksIcon />, color: "#0f766e" },
  { name: "Grants", icon: <SchoolIcon />, color: "#f97316" },
  { name: "Scholarship", icon: <SchoolOutlinedIcon />, color: "#fb7185" },
  { name: "Refunds", icon: <ReplayIcon />, color: "#38bdf8" },
  { name: "Cashback", icon: <CreditScoreIcon />, color: "#0ea5e9" },
  { name: "Side Hustle", icon: <BuildCircleIcon />, color: "#f97316" },
  { name: "Online Sales", icon: <ShoppingCartIcon />, color: "#6366f1" },
  { name: "Affiliate", icon: <LinkIcon />, color: "#8b5cf6" },
];

export default function TransactionForm() {
  const [open, setOpen] = React.useState(true);
  const [Nametranszction, setNametranszction] = useState("");
  const [Price, setPrice] = useState();
  const [Category, setCategory] = useState("");
  const [Notes, setNotes] = useState("");
  const [type, setType] = useState("");
  const { t } = useTranslation();

  return (
    <>
      {open && (
        <Paper
          sx={{
            p: { xs: 2, sm: 4 },
            maxWidth: 700,
            mx: "auto",
            mt: 1,
            borderRadius: 3,
            background: "var(--panel)",
            border: "1px solid var(--border)",
            color: "var(--text)",
            position: "relative",
          }}
          elevation={6}
        >
          <IconButton
            sx={{
              position: "absolute",
              top: 16,
              right: 16,
              color: "var(--text)",
            }}
            onClick={() => setOpen(false)}
          >
            <CloseIcon />
          </IconButton>

          <Typography
            variant="h5"
            sx={{ mb: 3, px: 4, textAlign: "center", color: "var(--text)" }}
          >
            {t("addIncome")}
          </Typography>

          <TextField
            value={Nametranszction}
            onChange={(eo) => {
              setNametranszction(eo.target.value);
            }}
            fullWidth
            label={t("transactionName")}
            variant="outlined"
            sx={{
              mb: 3,
              input: { color: "var(--text)" },
              label: { color: "var(--muted)" },
              "& .MuiOutlinedInput-root": {
                "& fieldset": { borderColor: "var(--accent)" },
                "&:hover fieldset": { borderColor: "var(--muted)" },
                "&.Mui-focused fieldset": { borderColor: "var(--accent)" },
                "&.Mui-focused .MuiInputAdornment-root": { color: "var(--muted-2)" },
                "&.Mui-focused label": { color: "var(--accent)" },
              },
            }}
          />

          <Typography variant="subtitle1" sx={{ mb: 1, color: "var(--muted)" }}>
            {t("selectCategory")}{" "}
          </Typography>
          <Grid container spacing={1} sx={{ mb: 3 }}>
            {incomeCategories.map((cat) => (
              <Grid item key={cat.name}>
                <IconButton
                  onClick={(eo) => {
                    setCategory(eo.target.value);
                    setCategory(cat.name);
                  }}
                  sx={{
                    borderRadius: 2,
                    backgroundColor:
                      Category === cat.name ? `${cat.color}33` : "var(--surface-2)",
                    border:
                      Category === cat.name
                        ? `2px solid ${cat.color}`
                        : "1px solid var(--line-soft)",
                    "&:hover": {
                      backgroundColor:
                        Category === cat.name
                          ? `${cat.color}55`
                          : "var(--line-strong)",
                    },

                    width: 56,
                    height: 56,
                    color: cat.color,
                  }}
                >
                  {cat.icon}
                </IconButton>
                <Typography
                  variant="caption"
                  sx={{
                    display: "block",
                    mt: 0.5,
                    textAlign: "center",
                    color: cat.color,
                  }}
                >
                  {cat.name}
                </Typography>
              </Grid>
            ))}
          </Grid>

          <TextField
            value={Price || ""}
            onChange={(eo) => {
              setPrice(Number(eo.target.value));
            }}
            fullWidth
            label={t("amount")}
            variant="outlined"
            type="number"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start" sx={{ color: "var(--muted-2)" }}>
                  <Typography sx={{ color: "var(--muted)" }}>EGP</Typography>
                </InputAdornment>
              ),
            }}
            sx={{
              mb: 3,
              input: { color: "var(--text)" },
              label: { color: "var(--muted)" },
              "& .MuiOutlinedInput-root": {
                "& fieldset": { borderColor: "var(--accent)" },
                "&:hover fieldset": { borderColor: "var(--muted)" },
                "&.Mui-focused fieldset": { borderColor: "var(--accent)" },
              },
            }}
          />

          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel sx={{ color: "var(--muted)" }} id="type-label">
              {t("type")}{" "}
            </InputLabel>
            <Select
              labelId="type-label"
              value={type}
              onChange={(eo) => setType(eo.target.value)}
              label="Type"
              sx={{
                height: 56,
                "& .MuiSelect-select": {
                  display: "flex",
                  alignItems: "center",
                  padding: "16.5px 14px",
                  color: "var(--text)",
                  backgroundColor:
                    type.toLowerCase() === "income"
                      ? "color-mix(in srgb, var(--income) 20%, transparent)"
                      : type.toLowerCase() === "expense"
                        ? "color-mix(in srgb, var(--expense) 20%, transparent)"
                        : "transparent",
                  borderRadius: 1,
                },
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "var(--accent)",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "var(--muted)",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "var(--accent)",
                },
              }}
              MenuProps={{
                PaperProps: {
                  sx: {
                    backgroundColor: "var(--surface)",
                    color: "var(--text)",
                    "& .MuiMenuItem-root": {
                      "&:hover": { backgroundColor: "var(--border)" },
                      "&.Mui-selected": { backgroundColor: "var(--accent-deep)" },
                    },
                    "& .MuiMenu-list": { maxHeight: 200 },
                  },
                },
              }}
            >
              <MenuItem value="income">{t("income")}</MenuItem>
              <MenuItem value="expense">{t("expense")}</MenuItem>
            </Select>
          </FormControl>

          <TextField
            value={Notes}
            onChange={(eo) => {
              setNotes(eo.target.value);
            }}
            fullWidth
            label={t("notes")}
            variant="outlined"
            type="text"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start" sx={{ color: "var(--muted-2)" }}>
                  <Typography sx={{ color: "var(--muted)" }}>Notes</Typography>
                </InputAdornment>
              ),
            }}
            sx={{
              mb: 3,
              input: { color: "var(--text)" },
              label: { color: "var(--muted)" },
              "& .MuiOutlinedInput-root": {
                "& fieldset": { borderColor: "var(--accent)" },
                "&:hover fieldset": { borderColor: "var(--muted)" },
                "&.Mui-focused fieldset": { borderColor: "var(--accent)" },
              },
            }}
          />

          <Button
            variant="contained"
            fullWidth
            sx={{
              py: 1.5,
              backgroundColor: "var(--accent)",
              color: "var(--on-accent)",
              fontWeight: 700,
              "&:hover": { backgroundColor: "var(--accent-hover)" },
            }}
            onClick={() => {
              addTransaction({
                date: new Date().toISOString().slice(0, 10),
                Nametranszction,
                Price,
                Category,
                Notes,
                type: type.toLowerCase() === "income" ? "income" : "expense",
              })
                .then(() => {
                  setNametranszction("");
                  setPrice("");
                  setCategory("");
                  setNotes("");
                  setType("");
                })
                .catch((error) => {
                  console.error("Could not save transaction:", error);
                  window.alert(
                    t("saveFailed", "Could not save the transaction. Please try again."),
                  );
                });
            }}
          >
            {t("addTransaction")}{" "}
          </Button>
        </Paper>
      )}

      {!open && (
        <IconButton
          sx={{
            position: "fixed",
            bottom: 16,
            right: 16,
            backgroundColor: "var(--surface)",
            "&:hover": { backgroundColor: "var(--surface-2)" },
            color: "var(--text)",
          }}
          onClick={() => setOpen(true)}
        ></IconButton>
      )}
    </>
  );
}
