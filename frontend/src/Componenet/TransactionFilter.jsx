import React from "react";
import { Box, Button, Menu, MenuItem } from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import { useTranslation } from "react-i18next";

export default function TransactionFilter({ filter, setFilter }) {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  const { t } = useTranslation();       

  return (
    <Box>
      <Button
        onClick={handleClick}                              
        variant="contained"
        startIcon={<FilterListIcon />}
        sx={{
          bgcolor: "var(--surface)",
          color: "var(--text)",
          textTransform: "none",
          fontWeight: 500,
          "&:hover": { bgcolor: "var(--surface-2)", color: "var(--text)" },
        }}
      >
        {t("filter")}
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: {
            bgcolor: "var(--surface)",
            color: "var(--text)",
            "& .MuiMenuItem-root:hover": {
              bgcolor: "var(--surface-2)",
              color: "var(--text)",
            },
          },
        }}
      >
        <MenuItem
          onClick={() => {
            setFilter("all");
            handleClose();
          }}
        >
          {t("all")}{" "}
        </MenuItem>
        <MenuItem
          onClick={() => {
            setFilter("income");
            handleClose();
          }}
        >
          {t("income")}
        </MenuItem>
        <MenuItem
          onClick={() => {
            setFilter("expense");
            handleClose();
          }}
        >
          {t("expense")}{" "}
        </MenuItem>
      </Menu>
    </Box>
  );
}
