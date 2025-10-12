import React, { useState } from "react";
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Link,
} from "@mui/material";

export const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Login con:", form);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#F7F9FC",
        p: 2,
      }}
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
            size="large"
            sx={{
              backgroundColor: "#0099ff",
              py: 1.3,
              borderRadius: 2,
              textTransform: "none",
              fontSize: "1rem",
              fontWeight: 600,
              mt: 2,
              "&:hover": { backgroundColor: "#0083e1" },
            }}
          >
            Ingresar
          </Button>
        </Box>

        <Typography mt={4} color="text.secondary">
          ¿Aún no tienes una cuenta?{" "}
          <Link href="/registro" color="#0099ff" underline="hover" fontWeight="500">
            Registrarse
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
};
