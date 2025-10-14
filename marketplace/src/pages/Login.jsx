import React, { useState } from "react";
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
import theme from "../themes/theme";
import { ThemeProvider } from "@mui/material/styles";

export const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError(""); // Limpiar error al escribir
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await login(form.email, form.password);
      
      // Si llegamos aquí, el login fue exitoso
      console.log("Login exitoso");
      
      // Redirigir al usuario
      navigate("/");
      
    } catch (err) {
      console.error("Error en login:", err);
      setError(
        "Error al iniciar sesión. Verifica tus credenciales."
      );
    } finally {
      setLoading(false);
    }
  };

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
            Ingresa con tu cuenta en Art Market.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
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
              disabled={loading || !form.email || !form.password}
              sx={{
                py: 1.3,
                borderRadius: 2,
                textTransform: "none",
                fontSize: "1rem",
                fontWeight: 600,
                mt: 2,
              }}
            >
              {loading ? (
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
