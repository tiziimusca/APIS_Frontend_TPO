import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { registerUser, clearRegisterState } from "../redux/authSlice";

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
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import { ThemeProvider } from "@mui/material/styles";
import theme from "../themes/theme";

export const Register = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { registerStatus, registerError } = useSelector((state) => state.auth);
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

  const [successOpen, setSuccessOpen] = useState(false);
  const [errorOpen, setErrorOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");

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

  //const handleSubmit = (e) => {
    //e.preventDefault();

    //const payload = {
    //  ...form,
    //  birthDate: new Date(form.birthDate), 
    //};

   // console.log("Registro con:", payload);
  //};

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (form.password !== form.confirmPassword) {
    setDialogMessage("Las contraseñas no coinciden");
    setErrorOpen(true);
    return;
  }

  // Validar edad mayor o igual a 18 años
  if (form.birthDate) {
    const birth = new Date(form.birthDate)
    const today = new Date()
    let age = today.getFullYear() - birth.getFullYear()
    const m = today.getMonth() - birth.getMonth()
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--
    }
    if (age < 18) {
      setDialogMessage("Debes ser mayor de 18 años para registrarte.")
      setErrorOpen(true)
      return
    }
  } else {
    setDialogMessage("La fecha de nacimiento es obligatoria.")
    setErrorOpen(true)
    return
  }

  const payload = {
    name: form.name,
    surname: form.surname,
    prophilePhoto: form.prophilePhoto,
    email: form.email,
    password: form.password,
    birthDate: form.birthDate,
    role: form.role,
    verification: form.verification,
  };

  console.log("Registrando usuario...", payload);
  const action = await dispatch(registerUser(payload));
  if (action.type.endsWith('/fulfilled')) {
    setDialogMessage("Registro exitoso. Ahora podés iniciar sesión.");
    setSuccessOpen(true);
  } else {
    const msg = action.payload || registerError || "Ocurrió un error al registrarte.";
    setDialogMessage(msg);
    setErrorOpen(true);
  }
};

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.palette.background.default,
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
                py: 1.3,
                borderRadius: 2,
                textTransform: "none",
                fontSize: "1rem",
                fontWeight: 600,
              }}
              disabled={registerStatus === 'pending'}
            >
              {registerStatus === 'pending' ? 'Registrando...' : 'Registrarse'}
            </Button>
          </Box>

          <Typography mt={4} color="text.secondary">
            Ya tienes una cuenta?{" "}
            <Link href="/login" color="primary" underline="hover" fontWeight="500">
              Iniciar sesión
            </Link>
          </Typography>
        </Paper>
      </Box>
        <Dialog open={successOpen} onClose={() => setSuccessOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle>Registro exitoso</DialogTitle>
          <DialogContent>
            <Typography>{dialogMessage}</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setSuccessOpen(false)}>Cancelar</Button>
            <Button
              variant="contained"
              onClick={() => {
                setSuccessOpen(false);
                dispatch(clearRegisterState());
                navigate("/login");
              }}
            >
              Ir a iniciar sesión
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog open={errorOpen} onClose={() => setErrorOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle>Error en el registro</DialogTitle>
          <DialogContent>
            <Typography color="error">{dialogMessage}</Typography>
          </DialogContent>
          <DialogActions>
            <Button variant="contained" onClick={() => { setErrorOpen(false); dispatch(clearRegisterState()); }}>Aceptar</Button>
          </DialogActions>
        </Dialog>
    </ThemeProvider>
  );
};
