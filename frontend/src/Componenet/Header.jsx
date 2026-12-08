import React, { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Avatar from "@mui/material/Avatar";
import InputBase from "@mui/material/InputBase";
import { styled } from "@mui/material/styles";
import SearchIcon from "@mui/icons-material/Search";
import { useTranslation } from "react-i18next";
import ThemeToggle from "./ThemeToggle";

const Search = styled("div")(({ theme }) => ({
  position: "relative",
  borderRadius: 12,
  backgroundColor: "var(--field)",
  "&:hover": { backgroundColor: "var(--field-hover)" },
  flex: 1,
  width: "100%",
  maxWidth: 280,
  minWidth: 0,
  height: 36,
})); 

const SearchIconWrapper = styled("div")(({ theme }) => ({
  padding: "0 16px",
  height: "100%",
  position: "absolute",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: "var(--text)",
  width: "100%",
  fontSize: 14,
  padding: "6px 19px 19px 44px",
}));

export default function HeaderClean({ searchTerm, setSearchTerm }) {
  const { t } = useTranslation();
  const [user, setUser] = useState({ name: "Guest", photo: null });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

     const handleStorageChange = () => {
      const updatedUser = localStorage.getItem("user");
      if (updatedUser) setUser(JSON.parse(updatedUser));
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);
 
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 2,
        mb: 2,
        borderRadius: "16px",
        color: "var(--text)",
        minHeight: 70,
      }}
    >
      {/* Left: Welcome */}
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="subtitle1" fontWeight="bold">
          {t("welcome")} {user?.name || "Guest"}
        </Typography>
        <Typography variant="caption" sx={{ color: "var(--muted)", fontSize: 12 }}>
          {t("dashboardOverview")}
        </Typography>
      </Box>

      {/* Right: Search + Theme toggle + Avatar */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          flex: { xs: "1 1 100%", sm: "0 1 auto" },
          minWidth: 0,
        }}
      >
        <Search>
          <SearchIconWrapper>
            <SearchIcon sx={{ color: "var(--text)", fontSize: 18 }} />
          </SearchIconWrapper>
          <StyledInputBase
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t("search")}
            inputProps={{ "aria-label": "search" }}
          />
        </Search>

        <ThemeToggle />

        <Avatar
          src={user?.photo || undefined} // لو الصورة موجودة من localStorage هيعرضها
          sx={{ width: 42, height: 42, bgcolor: "var(--accent)", color: "var(--on-accent)", fontWeight: 700, fontSize: 16 }}
        >
          {!user?.photo && user?.name?.charAt(0).toUpperCase()}
        </Avatar>
      </Box>
    </Box>
  );
}