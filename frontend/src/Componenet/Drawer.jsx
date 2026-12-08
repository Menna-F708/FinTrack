import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import MuiDrawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import LogoutIcon from "@mui/icons-material/Logout";
import Typography from "@mui/material/Typography";
import {
  ChartNoAxesGantt,
  ChartSpline,
  ArrowLeftRight,
  Cog,
  BanknoteArrowUp,
  HandCoins,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/config";
import { useNavigate } from "react-router";
import { useState } from "react";
import LogoImg from "../images/fintrack-logo.svg";
import { useTranslation } from "react-i18next";

const drawerWidth = 220;

const Drawer = styled(MuiDrawer)(({ theme }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  "& .MuiDrawer-paper": {
    width: drawerWidth,
    height: "100vh",
    border: "none",
    backgroundColor: "var(--bg)",
  },
}));

export default function ResponsiveDrawer() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { pathname } = useLocation();

  const sections = [
    {
      items: [
        { text: t("overview"), icon: <ChartNoAxesGantt />, path: "/Overview" },
        { text: t("transactions"), icon: <ArrowLeftRight />, path: "/add" },
        { text: t("income"), icon: <BanknoteArrowUp />, path: "/income" },
        { text: t("expenses"), icon: <HandCoins />, path: "/expense" },
        { text: t("analytics"), icon: <ChartSpline />, path: "/reports" },
        { text: t("settings"), icon: <Cog />, path: "/settings" },
      ],
    }, 
  ];

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const drawerContent = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        paddingTop: { xs: 3, md: "calc(38px + clamp(12px, 2.5vw, 28px))" }, // على الديسكتوب: لوجو FinTrack يتحاذى مع Welcome
        px: 2,
      }}
    >
      {/* Logo + Project Name */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 1.1,
          mb: { xs: 3, md: "34px" }, // أول عنصر في القايمة على نفس مستوى الكروت
          ml: 1,
        }}
      >
        <Box
          component="img"
          src={LogoImg}
          alt="Logo"
          sx={{
            width: 34,
            height: 34,
            borderRadius: "10px",
          }}
        />
        <Typography
          variant="h6"
          sx={{
            color: "var(--text)",
            fontWeight: "bold",
            fontSize: 18,
            letterSpacing: "0.01em",
            whiteSpace: "nowrap",
          }}
        >
          FinTrack
        </Typography>
      </Box>
      {/* Navigation List */}
      {sections.map((section, idx) => (
        <List key={idx} sx={{ p: 0 }}>
          {section.items.map((item) => {
            const active = pathname.toLowerCase() === item.path.toLowerCase();
            return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={Link}
                to={item.path}
                sx={{
                  minHeight: 46,
                  justifyContent: "initial",
                  px: 2,
                  borderRadius: "12px",
                  color: active ? "var(--text)" : "var(--muted)",
                  backgroundColor: active ? "color-mix(in srgb, var(--accent) 12%, transparent)" : "transparent",
                  boxShadow: active ? "inset 3px 0 0 var(--accent)" : "none",
                  "&:hover": {
                    backgroundColor: active
                      ? "color-mix(in srgb, var(--accent) 16%, transparent)"
                      : "var(--hover)",
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: 2,
                    justifyContent: "center",
                    color: active ? "var(--accent)" : "var(--muted)",
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  sx={{
                    "& .MuiTypography-root": { color: "inherit", fontSize: 14 },
                  }}
                />
              </ListItemButton>
            </ListItem>
            );
          })}
        </List>
      ))}

      {/* Logout */}
      <Box sx={{ mt: "auto", px: 2, py: 2 }}>
        <ListItemButton
          onClick={() =>
            signOut(auth)
              .then(() => navigate("/"))
              .catch((err) => console.log(err))
          }
          sx={{
            justifyContent: "initial",
            "&:hover": { backgroundColor: "var(--hover)" },
            color: "var(--muted)",
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 0,
              mr: 2,
              justifyContent: "center",
              color: "var(--muted)",
            }}
          >
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText
            primary={t("logout")} 
            sx={{ "& .MuiTypography-root": { color: "var(--muted)", fontSize: 14 } }}
          />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex" }}>
      {/* Hamburger button for mobile */}
      <IconButton
        color="inherit"
        onClick={handleDrawerToggle}
        sx={{
          display: { xs: "block", md: "none" },
          position: "fixed",
          top: 10,
          left: 10,
          zIndex: 1300,
          color: "var(--text)",
          bgcolor: "var(--scrim)",
          "&:hover": { bgcolor: "var(--scrim-hover)" },
        }}
      >
        <MenuIcon />
      </IconButton>

      {/* Desktop Drawer */}
      <Drawer variant="permanent" sx={{ display: { xs: "none", md: "block" } }}>
        {drawerContent}
      </Drawer>

      {/* Mobile Drawer */}
      <MuiDrawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            backgroundColor: "var(--bg)",
            color: "var(--muted)",
          },
        }}
      >
        {drawerContent}
      </MuiDrawer>
    </Box>
  );
}
