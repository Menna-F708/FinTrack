import { useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  MenuItem,
  Select,
} from "@mui/material";
import { useTranslation } from "react-i18next";

export default function SettingsPage() {
  const [language, setLanguage] = useState("English");
  const { i18n } = useTranslation();

  return (
    <Box
      sx={{
        minHeight: "60vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        p: 2,
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 500 }}>
        {/* Language Card */}
        <Card sx={{ mb: 3, borderRadius: 0, boxShadow: 3 }}>
          <CardContent sx={{ bgcolor: "var(--surface)" }}>
            <Typography
              variant="h6"
              sx={{ mb: 2, color: "var(--text)", fontWeight: "bold" }}
            >
              Language
            </Typography>
            <Select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              fullWidth
              sx={{
                color: "var(--text)",
                bgcolor: "var(--surface)",
                borderRadius: 0,
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "var(--muted)",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "var(--muted)",
                },
                "& .MuiSvgIcon-root": {
                  color: "var(--text)",
                },
              }}
            >
              <MenuItem
                value="English"
                onClick={() => {
                  i18n.changeLanguage("en");
                }}
              >
                English
              </MenuItem>
              <MenuItem
                value="Arabic"
                onClick={() => {
                  i18n.changeLanguage("ar");
                }}
              >
                Arabic
              </MenuItem>
            </Select>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
