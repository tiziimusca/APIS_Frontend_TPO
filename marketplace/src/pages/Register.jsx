import React, { useState } from "react";
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  Link,
} from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import theme from "../themes/theme";

export const Register = () => {
  const [form, setForm] = useState({
    name: "",
    surname: "",
    prophilePhoto: "",
    email: "",
    password: "",
    confirmPassword: "",
    birthDate: "",
    role: "USER",
    verification: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleRoleChange = (e, newRole) => {
    if (newRole) setForm({ ...form, role: newRole.toUpperCase() });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      birthDate: new Date(form.birthDate), // convertir string a Date si necesario
    };

    console.log("Registro con:", payload);
    // Aquí iría la llamada al backend con fetch o axios
  };

  return (
    <ThemeProvider theme={theme}>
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
            Crea tu cuenta
          </Typography>
          <Typography color="text.secondary" mt={1} mb={3}>
            Únete a nuestra comunidad de entusiastas del arte.
          </Typography>

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Nombre"
              name="name"
              variant="outlined"
              margin="normal"
              value={form.name}
              onChange={handleChange}
            />
            <TextField
              fullWidth
              label="Apellido"
              name="surname"
              variant="outlined"
              margin="normal"
              value={form.surname}
              onChange={handleChange}
            />
            <TextField
              fullWidth
              label="Foto de perfil (URL)"
              name="prophilePhoto"
              variant="outlined"
              margin="normal"
              value={form.prophilePhoto}
              onChange={handleChange}
            />
            <TextField
              fullWidth
              label="Fecha de nacimiento"
              name="birthDate"
              type="date"
              variant="outlined"
              margin="normal"
              InputLabelProps={{ shrink: true }}
              value={form.birthDate}
              onChange={handleChange}
            />
            <TextField
              fullWidth
              label="Email"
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
            <TextField
              fullWidth
              label="Confirmar contraseña"
              name="confirmPassword"
              type="password"
              variant="outlined"
              margin="normal"
              value={form.confirmPassword}
              onChange={handleChange}
            />

            <Typography align="left" mt={2} mb={1} fontWeight="500">
              Soy un...
            </Typography>
            <ToggleButtonGroup
              fullWidth
              color="primary"
              value={form.role}
              exclusive
              onChange={handleRoleChange}
              sx={{ mb: 3 }}
            >
              <ToggleButton value="USER" sx={{ flex: 1 }}>
                Usuario
              </ToggleButton>
              <ToggleButton value="ADMIN" sx={{ flex: 1 }}>
                Administrador
              </ToggleButton>
              <ToggleButton value="CRITIC" sx={{ flex: 1 }}>
                Crítico
              </ToggleButton>
            </ToggleButtonGroup>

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
                "&:hover": { backgroundColor: "#0083e1" },
              }}
            >
              Registrarse
            </Button>
          </Box>

          <Typography mt={4} color="text.secondary">
            Ya tienes una cuenta?{" "}
            <Link href="/login" color="#0099ff" underline="hover" fontWeight="500">
              Iniciar sesión
            </Link>
          </Typography>
        </Paper>
      </Box>
    </ThemeProvider>
  );
};