 import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  IconButton,
  InputAdornment,
} from "@mui/material";
import { VisibilityOff } from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/config";
import ThemeToggle from "../Componenet/ThemeToggle";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [hasError, setHasError] = useState(false);
  const [firebaseError, setFirebaseError] = useState("");

  const navigate = useNavigate();

const handleLogin = () => {
  setHasError(false);

  signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      const user = userCredential.user;

      const userData = {
        uid: user.uid,
        email: user.email,
        name: user.displayName || "User",
        photo: user.photoURL || null,
      };

      localStorage.setItem("user", JSON.stringify(userData));

      navigate("/Overview");
    })
    .catch((error) => {
      const messages = {
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/user-disabled": "This user account has been disabled.",
        "auth/user-not-found": "No account found with this email.",
        "auth/wrong-password": "Incorrect password. Please try again.",
      };

      setFirebaseError(messages[error.code] || "Something went wrong.");
      setHasError(true);
    });
};
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--bg)",
        p: 2,
      }}
    >
      <Box sx={{ position: "fixed", top: 16, right: 16, zIndex: 10 }}>
        <ThemeToggle />
      </Box>
      <Card
        sx={{
          width: "100%",
          maxWidth: 450,
          backdropFilter: "blur(15px)",
          background: "var(--panel)",
          borderRadius: 6,
          border: "1px solid var(--accent)",
          boxShadow: "var(--shadow-auth)",
          color: "var(--text)",
        }}
      >
        <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
          {hasError && (
            <Typography
              color="error"
              textAlign="center"
              mb={2}
              variant="body2"
              sx={{ fontWeight: "bold" }}
            >
              {firebaseError}
            </Typography>
          )}

          <Typography variant="h4" fontWeight="bold" textAlign="center" mb={1} sx={{ fontSize: { xs: "1.7rem", sm: "2.125rem" } }}>
            Welcome Back
          </Typography>

          <Typography
            variant="body2"
            textAlign="center"
            sx={{ opacity: 0.7 }}
            mb={4}
          >
            Login to continue tracking
          </Typography>

          <TextField
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            label="Email"
            margin="normal"
            sx={inputStyle}
            InputLabelProps={{ style: { color: "var(--accent)" } }}
          />

          <TextField
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            fullWidth
            label="Password"
            type="password"
            margin="normal"
            sx={inputStyle}
            InputLabelProps={{ style: { color: "var(--accent)" } }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton sx={{ color: "var(--muted)" }}>
                    <VisibilityOff />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button
            fullWidth
            variant="contained"
            onClick={handleLogin}
            sx={{
              mt: 3,
              py: 1.5,
              borderRadius: 3,
              fontWeight: "bold",
              fontSize: "1rem",
              background: "var(--accent)",
              color: "var(--on-accent)",
              textTransform: "none", 
              "&:hover": {
                transform: "scale(1.03)",

              },
            }}
          >
            Login
          </Button>

          <Typography
            textAlign="center"
            mt={4}
            variant="body2"
            sx={{ opacity: 0.85 }}
          >
            Don’t have an account?{" "}
            <Link
              to="/"
              style={{
                color: "var(--accent)",
                fontWeight: "bold",
                textDecoration: "underline",
              }}
            >
              Sign up
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}

const inputStyle = {
  "& .MuiOutlinedInput-root": {
    color: "var(--text)",
    borderRadius: 3,
    "& fieldset": { borderColor: "var(--accent)" },
    "&:hover fieldset": { borderColor: "var(--accent)" },
    "&.Mui-focused fieldset": { borderColor: "var(--accent)" },
  },
};