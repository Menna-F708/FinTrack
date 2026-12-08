import * as React from "react";
import { createPortal } from "react-dom";
import Backdrop from "@mui/material/Backdrop";
import SpeedDial from "@mui/material/SpeedDial";
import SpeedDialIcon from "@mui/material/SpeedDialIcon";
import SpeedDialAction from "@mui/material/SpeedDialAction";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import { useNavigate } from "react-router-dom";

const actions = [
  { icon: <AttachMoneyIcon />, name: "Income", path: "/income" },
  { icon: <AccountBalanceWalletIcon />, name: "Expenses", path: "/expense" },
];

export default function SpeedDialFinancial() {
  const [open, setOpen] = React.useState(false);
  const navigate = useNavigate();

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const dial = (
    <>
      <Backdrop open={open} />
      <SpeedDial
        ariaLabel="Financial actions"
        sx={{
          position: "fixed", 
          bottom: { xs: 16, sm: 40 },
          right: { xs: 16, sm: 40 },
          zIndex: 1500,      
        }}
        FabProps={{
          sx: {
            bgcolor: "var(--accent)",
            color: "var(--on-accent)",
            "&:hover": { bgcolor: "var(--accent-hover)" },
          },
        }}
        icon={<SpeedDialIcon />}
        onOpen={handleOpen}
        onClose={handleClose}
        open={open}
      >
        {actions.map((action) => (
          <SpeedDialAction
            key={action.name}
            icon={action.icon}
            tooltipTitle={action.name}
            tooltipOpen
            onClick={() => {
              handleClose();
              navigate(action.path);
            }}
          />
        ))}
      </SpeedDial>
    </>
  );

  return createPortal(dial, document.body);
}