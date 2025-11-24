import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  CircularProgress,
} from "@mui/material";
import { useAuth } from "../contexts/AuthContext";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, clearLoginState } from "../redux/authSlice";
import theme from "../themes/theme";
import { ThemeProvider } from "@mui/material/styles";

export const Login = () => {
  const navigate = useNavigate();
  const { updateUser } = useAuth();
  const dispatch = useDispatch();
  const { loginStatus, loginError, user } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError(""); // Limpiar error al escribir
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const result = await dispatch(loginUser({ email: form.email, password: form.password })).unwrap();
      // Sincronizar AuthContext inmediatamente
      updateUser(result);
      // Redirección según rol
      if (result.role === 'ADMIN') {
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/marketplace', { replace: true });
      }
    } catch (err) {
      setError(err || 'Error en inicio de sesión');
    }
  };

    // Ya no necesitamos el efecto para sincronizar tras éxito; se hace en handleSubmit.

  useEffect(() => {
    // Limpiar estado de login al desmontar
    return () => {
      dispatch(clearLoginState());
    };
  }, [dispatch]);

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={(t) => ({
          minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: t.palette.background.default,
            p: 2,
        })}
      >
        <Paper
          elevation={3}
          sx={{
            p: 5,
            borderRadius: 3,
            width: "100%",
            maxWidth: 420,
            textAlign: "center",
          }}
        >
          <Typography variant="h4" fontWeight="bold" color="text.primary">
            Bienvenido de nuevo
          </Typography>
          <Typography color="text.secondary" mt={1} mb={3}>
            Ingresa con tu cuenta en Artic.
          </Typography>

          {(error || loginError) && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error || loginError}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Correo electrónico"
              name="email"
              type="email"
              variant="outlined"
              margin="normal"
              value={form.email}
              onChange={handleChange}
            />
            <TextField
              fullWidth
              label="Contraseña"
              name="password"
              type="password"
              variant="outlined"
              margin="normal"
              value={form.password}
              onChange={handleChange}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              disabled={loginStatus === "pending" || !form.email || !form.password}
              sx={{
                py: 1.3,
                borderRadius: 2,
                textTransform: "none",
                fontSize: "1rem",
                fontWeight: 600,
                mt: 2,
              }}
            >
              {loginStatus === "pending" ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                "Ingresar"
              )}
            </Button>
          </Box>

          <Typography mt={4} color="text.secondary">
            ¿Aún no tienes una cuenta?{" "}
            <Link
              href="/register"
              color="primary"
              underline="hover"
              sx={{ fontWeight: 500 }}
            >
              Registrarse
            </Link>
          </Typography>
        </Paper>
      </Box>
    </ThemeProvider>
  );
};
