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
import FastfoodIcon from "@mui/icons-material/Fastfood";
import LocalCafeIcon from "@mui/icons-material/LocalCafe";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import HomeIcon from "@mui/icons-material/Home";
import SportsSoccerIcon from "@mui/icons-material/SportsSoccer";
import MovieIcon from "@mui/icons-material/Movie";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import SchoolIcon from "@mui/icons-material/School";
import PetsIcon from "@mui/icons-material/Pets";
import FlightIcon from "@mui/icons-material/Flight";
import LocalGroceryStoreIcon from "@mui/icons-material/LocalGroceryStore";
import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";
import LocalPharmacyIcon from "@mui/icons-material/LocalPharmacy";
import CardGiftcardIcon from "@mui/icons-material/CardGiftcard";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import WifiIcon from "@mui/icons-material/Wifi";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
import CheckroomIcon from "@mui/icons-material/Checkroom";
import FaceIcon from "@mui/icons-material/Face";
import SubscriptionsIcon from "@mui/icons-material/Subscriptions";
import SavingsIcon from "@mui/icons-material/Savings";
import VolunteerActivismIcon from "@mui/icons-material/VolunteerActivism";
import ChildCareIcon from "@mui/icons-material/ChildCare";
import BuildIcon from "@mui/icons-material/Build";
import CloseIcon from "@mui/icons-material/Close";
import { useState } from "react";
import { Select, MenuItem, FormControl, InputLabel } from "@mui/material";
import { useTranslation } from "react-i18next";
import { addTransaction } from "../api";

const categories = [
  { name: "Food", icon: <FastfoodIcon />, color: "#f59e0b" },
  { name: "Coffee", icon: <LocalCafeIcon />, color: "#a16207" },
  { name: "Shopping", icon: <ShoppingBagIcon />, color: "#e11d48" },
  { name: "Transport", icon: <DirectionsCarIcon />, color: "#3b82f6" },
  { name: "Rent", icon: <HomeIcon />, color: "#ef4444" },
  { name: "Sports", icon: <SportsSoccerIcon />, color: "#10b981" },
  { name: "Entertainment", icon: <MovieIcon />, color: "#8b5cf6" },
  { name: "Health", icon: <LocalHospitalIcon />, color: "#14b8a6" },
  { name: "Education", icon: <SchoolIcon />, color: "#f97316" },
  { name: "Pets", icon: <PetsIcon />, color: "#f43f5e" },
  { name: "Travel", icon: <FlightIcon />, color: "#6366f1" },
  { name: "Groceries", icon: <LocalGroceryStoreIcon />, color: "#84cc16" },
  { name: "Gas", icon: <LocalGasStationIcon />, color: "#facc15" },
  { name: "Pharmacy", icon: <LocalPharmacyIcon />, color: "#22d3ee" },
  { name: "Gifts", icon: <CardGiftcardIcon />, color: "#f472b6" },
  { name: "Bills", icon: <ReceiptLongIcon />, color: "#0ea5e9" },
  { name: "Internet", icon: <WifiIcon />, color: "#38bdf8" },
  { name: "Phone", icon: <PhoneIphoneIcon />, color: "#9333ea" },
  { name: "Clothing", icon: <CheckroomIcon />, color: "#db2777" },
  { name: "Beauty", icon: <FaceIcon />, color: "#fb7185" },
  { name: "Subscriptions", icon: <SubscriptionsIcon />, color: "#7c3aed" },
  { name: "Savings", icon: <SavingsIcon />, color: "#22c55e" },
  { name: "Charity", icon: <VolunteerActivismIcon />, color: "#16a34a" },
  { name: "Kids", icon: <ChildCareIcon />, color: "#f59e0b" },
  { name: "Repair", icon: <BuildIcon />, color: "#64748b" },
];

export default function Expenses() {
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
            {t("addExpense ")}{" "}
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
                "& fieldset": { borderColor: "var(--muted)" },
                "&:hover fieldset": { borderColor: "var(--muted)" },
                "&.Mui-focused fieldset": { borderColor: "var(--muted)" },
                "&.Mui-focused .MuiInputAdornment-root": { color: "var(--muted-2)" },
                "&.Mui-focused label": { color: "var(--muted)" },
              },
            }}
          />

          <Typography variant="subtitle1" sx={{ mb: 1, color: "var(--muted)" }}>
            {t("selectCategory")}{" "}
          </Typography>
          <Grid container spacing={1} sx={{ mb: 3 }}>
            {categories.map((cat) => (
              <Grid item key={cat.name}>
                <IconButton
                  onClick={(eo) => {
                    setCategory(eo.target.value);
                    setCategory(cat.name);
                  }}
                  sx={{
                    borderRadius: 2,
                    input: {
                      color: "var(--text)",
                      backgroundColor:
                        type.toLowerCase() === "income"
                          ? "color-mix(in srgb, var(--income) 20%, transparent)"
                          : type.toLowerCase() === "expense"
                            ? "color-mix(in srgb, var(--expense) 20%, transparent)"
                            : "transparent",
                      borderRadius: 1,
                      px: 1,
                    },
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
            value={Price}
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
                "& fieldset": { borderColor: "var(--muted)" },
                "&:hover fieldset": { borderColor: "var(--muted)" },
                "&.Mui-focused fieldset": { borderColor: "var(--muted)" },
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
                height: 56, // نفس ارتفاع TextField العادي
                "& .MuiSelect-select": {
                  display: "flex",
                  alignItems: "center",
                  padding: "16.5px 14px", // نفس padding الـ TextField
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
              <MenuItem value="expense">{t("expenses")}</MenuItem>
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
            onClick={() => {
              addTransaction({
                date: new Date().toISOString().slice(0, 10),
                Nametranszction,
                Price,
                Category,
                Notes,
                type,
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
            variant="contained"
            fullWidth
            sx={{
              py: 1.5,
              backgroundColor: "var(--accent)",
              color: "var(--on-accent)",
              fontWeight: 700,
              "&:hover": { backgroundColor: "var(--accent-hover)" },
            }}
          >
            {t("addTransaction")}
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
