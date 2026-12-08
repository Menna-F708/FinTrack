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
import { auth} from "../firebase/config";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "../Componenet/ThemeToggle";

export default function SignupDesign() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [hasError, setHasError] = useState(false);
  const [firebaseError, setFirebaseError] = useState("");
  const [loading, setLoading] = useState(false);

 
  const navigate = useNavigate();
 

  const handleSignup = async () => {
    setHasError(false);
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: name });

      const userData = { uid: user.uid, email, name, photo: null };
      localStorage.setItem("user", JSON.stringify(userData));

      navigate("/Overview");

 

    } catch (error) {
      const messages = {
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/email-already-in-use": "This email is already in use.",
        "auth/weak-password": "Password is too weak. Minimum 6 characters.",
        "auth/operation-not-allowed": "Email/password accounts are not enabled.",
      };
      setFirebaseError(messages[error.code] || "Something went wrong. Please try again.");
      setHasError(true);
    } finally {
      setLoading(false);
    }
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
            Create Account
          </Typography>

          <Typography variant="body2" textAlign="center" sx={{ opacity: 0.7 }} mb={3}>
            Start tracking your budget smartly
          </Typography>



          <TextField
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth 
            label="Full Name"
            margin="normal"
            sx={inputStyle}
            InputLabelProps={{ style: { color: "var(--accent)" } }}
          />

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
            onClick={handleSignup}
            disabled={loading}
            sx={{
              mt: 3,
              py: 1.5,
              borderRadius: 3,
              fontSize: "1rem",
              background: "var(--accent)",
              color: "var(--on-accent)",
              textTransform: "none",
              "&:hover": { transform: "scale(1.03)" },
            }}
          >
            Sign Up
          </Button>

          <Typography textAlign="center" mt={4} variant="body2" sx={{ opacity: 0.8 }}>
            Already have an account?{" "}
            <Link
              to="/signin"
              style={{ color: "var(--accent)", textDecoration: "none", fontWeight: "bold" }}
            >
              Login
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