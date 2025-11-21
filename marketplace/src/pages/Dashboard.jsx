import * as React from 'react';
import { Box, AppBar, Toolbar, Typography, Button, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, CssBaseline, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, Stack, Pagination, CircularProgress, Alert, Snackbar } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import BrushIcon from '@mui/icons-material/Brush';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import CloseIcon from '@mui/icons-material/Close';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchAllUsers, deleteUserById, updateUserProfile, selectUserAreFresh } from '../redux/userDetailSlice';
import { fetchProducts, selectProductsAreFresh } from '../redux/productsSlice';
import { fetchPurchases, selectPurchasesAreFresh } from '../redux/purchaseSlice';
import {registerUser as register} from '../redux/authSlice';
import { useEffect } from 'react';

const drawerWidth = 220;

const navItems = [
  { text: 'Usuarios', icon: <PeopleIcon color="primary" /> },
  { text: 'Obras', icon: <BrushIcon /> },
  { text: 'Transacciones', icon: <ReceiptLongIcon /> },
];

export default function Dashboard() {
  const [selectedNav, setSelectedNav] = React.useState(0);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Users from Redux
  const {
    items: users = [],
    status: usersStatus = 'idle',
    totalPages: userTotalPages = 1,
    currentPage: userCurrentPage = 0,
  } = useSelector((state) => state.userDetail || {});

  const usersAreFresh = useSelector(selectUserAreFresh);

  console.log('Users in Dashboard:', users);

  // Products from Redux
  const {
    items: products = [],
    status: productsStatus = 'idle',
    totalPages: artTotalPages = 1,
    currentPage: artPage = 0,
  } = useSelector((state) => state.products || {});

  const productsAreFresh = useSelector(selectProductsAreFresh);

  // Purchases from Redux (store key is 'purchase')
  const {
    purchases = [],
    loading: purchasesLoading = 'idle',
    totalPages: txTotalPages = 1,
    currentPage: txCurrentPage = 0,
  } = useSelector((state) => state.purchase || {});

  const purchasesAreFresh = useSelector(selectPurchasesAreFresh);


  console.log('Purchases in Dashboard:', purchases);

  const [openAddUser, setOpenAddUser] = React.useState(false);
  const [newUser, setNewUser] = React.useState({ 
    name: '', 
    surname: '', 
    prophilePhoto: '', 
    email: '', 
    birthDate: '', 
    role: 'USER', 
    verification: false 
  });
  const [viewUser, setViewUser] = React.useState(null);
  const [editUser, setEditUser] = React.useState(null);
  const [deleteUserDialog, setDeleteUserDialog] = React.useState(null);
  const [editUserData, setEditUserData] = React.useState({ 
    name: '', 
    surname: '', 
    prophilePhoto: '', 
    email: '', 
    birthDate: '', 
    role: 'USER', 
    verification: false 
  });
  const [errorMessage, setErrorMessage] = React.useState('');
  const [editErrorMessage, setEditErrorMessage] = React.useState('');
  // Snackbar for toasts
  const [snackbarOpen, setSnackbarOpen] = React.useState(false);
  const [snackbarMsg, setSnackbarMsg] = React.useState('');
  const [snackbarSeverity, setSnackbarSeverity] = React.useState('success');
  const showSnackbar = (message, severity = 'success') => {
    setSnackbarMsg(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };
  const handleCloseSnackbar = (_, reason) => {
    if (reason === 'clickaway') return;
    setSnackbarOpen(false);
  };

  useEffect(() => {
    // Evitar dispatchs redundantes: solo solicitar si la caché expiró y no hay una carga en curso
    if (usersStatus !== 'pending' && !usersAreFresh) {
      dispatch(fetchAllUsers({ page: userCurrentPage || 0, size: 10 }));
    }

    if (productsStatus !== 'pending' && !productsAreFresh) {
      dispatch(fetchProducts({ page: artPage || 0, pageSize: 10 }));
    }

    if (purchasesLoading !== 'loading' && !purchasesAreFresh) {
      dispatch(fetchPurchases({ page: txCurrentPage || 0, pageSize: 10 }));
    }
  }, [dispatch, usersAreFresh, productsAreFresh, purchasesAreFresh, usersStatus, productsStatus, purchasesLoading]);

  const handleNavClick = (idx) => setSelectedNav(idx);
  const handleOpenAddUser = () => setOpenAddUser(true);
  const handleCloseAddUser = () => {
    setOpenAddUser(false);
    setErrorMessage('');
    setNewUser({ 
      name: '', 
      surname: '', 
      prophilePhoto: '', 
      email: '', 
      birthDate: '', 
      role: 'USER', 
      verification: false 
    });
  };
  const handleChangeNewUser = (e) => {
    const { name, value, type, checked } = e.target;
    setNewUser({ 
      ...newUser, 
      [name]: type === 'checkbox' ? checked : value 
    });
  };
  const handleAddUser = () => {
    setErrorMessage('');
    // Validar edad mayor a 18 años
    if (newUser.birthDate) {
      const birthDate = new Date(newUser.birthDate);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (age < 18 || (age === 18 && monthDiff < 0) || (age === 18 && monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        setErrorMessage('El usuario debe ser mayor de 18 años.');
        return;
      }
    }
    
    const defaultPassword = 'Cambiar1234';
    const userToRegister = { ...newUser, password: defaultPassword };
    // Llamada al endpoint de registro para crear el usuario (usando thunk)
    dispatch(register(userToRegister))
      .then((action) => {
        if (action.type && action.type.endsWith('/fulfilled')) {
          // Refrescar lista de usuarios
                dispatch(fetchAllUsers({ page: userCurrentPage || 0, size: 10 }));
                setOpenAddUser(false);
                setNewUser({ 
                  name: '', 
                  surname: '', 
                  prophilePhoto: '', 
                  email: '', 
                  birthDate: '', 
                  role: 'USER', 
                  verification: false 
                });
                showSnackbar('Usuario creado correctamente', 'success');
        } else {
          const errMsg = action.payload || 'Error al crear usuario. Por favor, intente de nuevo.';
          setErrorMessage(errMsg);
          showSnackbar(errMsg, 'error');
        }
      })
      .catch(err => {
        let msg = 'Error al crear usuario. Por favor, intente de nuevo.';
        if (err && err.response && err.response.data && err.response.data.message) {
          msg = err.response.data.message;
        }
        setErrorMessage(msg);
        showSnackbar(msg, 'error');
      });
  };
  const handleViewUser = (user) => setViewUser(user);
  const handleCloseViewUser = () => setViewUser(null);
  const handleEditUser = (user) => {
    setEditUser(user);
    setEditUserData(user);
    setEditErrorMessage('');
  };
  const handleChangeEditUser = (e) => {
    const { name, value, type, checked } = e.target;
    setEditUserData({ 
      ...editUserData, 
      [name]: type === 'checkbox' ? checked : value 
    });
  };
  const handleSaveEditUser = () => {
    setEditErrorMessage('');
    
    // Validar edad mayor a 18 años
    if (editUserData.birthDate) {
      const birthDate = new Date(editUserData.birthDate);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      if (age < 18 || (age === 18 && monthDiff < 0) || (age === 18 && monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        setEditErrorMessage('El usuario debe ser mayor de 18 años.');
        return;
      }
    }
    
    dispatch(updateUserProfile({ userId: editUser.userId, payload: editUserData }))
      .then((action) => {
        if (action.type && action.type.endsWith('/fulfilled')) {
          dispatch(fetchAllUsers({ page: userCurrentPage || 0, size: 10 }));
          setEditUser(null);
        } else {
              const errMsg = 'Error al actualizar usuario. Por favor, intente de nuevo.';
              setEditErrorMessage(errMsg);
              showSnackbar(errMsg, 'error');
        }
      })
      .catch(() => setEditErrorMessage('Error al actualizar usuario. Por favor, intente de nuevo.'));
  };
  const handleCloseEditUser = () => {
    setEditUser(null);
    setEditErrorMessage('');
  };

  const handleDeleteUser = (user) => setDeleteUserDialog(user);
  const handleConfirmDeleteUser = () => {
    dispatch(deleteUserById(deleteUserDialog.userId))
      .then((action) => {
        if (action.type && action.type.endsWith('/fulfilled')) {
          dispatch(fetchAllUsers({ page: userCurrentPage || 0, size: 10 }));
          setDeleteUserDialog(null);
          showSnackbar('Usuario eliminado correctamente', 'success');
        }
      })
      .catch(err => console.error('Error al eliminar usuario:', err));
  };
  const handleCloseDeleteUser = () => setDeleteUserDialog(null);

  let mainContent;
  if (selectedNav === 0) {
    mainContent = (
      <>
        <AppBar position="static" elevation={0} sx={{ bgcolor: 'transparent', boxShadow: 'none', mb: 2 }}>
          <Toolbar disableGutters>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'text.primary', flexGrow: 1 }}>
              Usuarios
            </Typography>
            <Button
              variant="contained"
              color="primary"
              sx={{ ml: 2, textTransform: 'none', fontWeight: 'medium' }}
              onClick={handleOpenAddUser}
            >
              Agregar Usuario
            </Button>
          </Toolbar>
        </AppBar>
        <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: 3 }}>
          {usersStatus === 'pending' ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 120 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold' }}>NOMBRE</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>EMAIL</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>ROL</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>VERIFICACIÓN</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>ACCIONES</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.email || user.userId} hover>
                        <TableCell sx={{ fontWeight: 'medium' }}>{user.name} {user.surname}</TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>{user.email}</TableCell>
                        <TableCell>
                          <Chip
                            label={user.role === 'ADMIN' ? 'Administrador' : user.role === 'CRITIC' ? 'Crítico' : 'Usuario'}
                            color={user.role === 'ADMIN' ? 'primary' : user.role === 'CRITIC' ? 'secondary' : 'default'}
                            size="small"
                            sx={{ fontWeight: 'medium' }}
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={user.verification ? 'Verificado' : 'No verificado'}
                            color={user.verification ? 'success' : 'default'}
                            size="small"
                            sx={{ fontWeight: 'medium' }}
                          />
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1}>
                            <Button size="small" sx={{ textTransform: 'none', color: 'primary.main', fontWeight: 'medium' }} onClick={() => handleViewUser(user)}>Ver</Button>
                            <Button size="small" sx={{ textTransform: 'none', color: 'secondary.main', fontWeight: 'medium' }} onClick={() => handleEditUser(user)}>Editar</Button>
                            <Button size="small" sx={{ textTransform: 'none', color: 'error.main', fontWeight: 'medium' }} onClick={() => handleDeleteUser(user)}>Eliminar</Button>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                <Pagination count={userTotalPages} page={userCurrentPage + 1} onChange={(_, val) => dispatch(fetchAllUsers({ page: val - 1, size: 10 }))} color="primary" />
              </Box>
            </>
          )}
        </Paper>
      </>
    );
  } else if (selectedNav === 1) {
    mainContent = (
      <>
        <AppBar position="static" elevation={0} sx={{ bgcolor: 'transparent', boxShadow: 'none', mb: 2 }}>
          <Toolbar disableGutters>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'text.primary', flexGrow: 1 }}>
              Obras
            </Typography>
          </Toolbar>
        </AppBar>
        <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: 3 }}>
          {productsStatus === 'pending' ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 120 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold' }}>TÍTULO</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>ARTISTA</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>FECHA CREACIÓN</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>CATEGORÍA</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {products.map((art, idx) => (
                      <TableRow key={art.productId || idx} hover>
                        <TableCell sx={{ fontWeight: 'medium' }}>{art.productName}</TableCell>
                        <TableCell>{art.authorName}</TableCell>
                        <TableCell>{art.creationDate}</TableCell>
                        <TableCell>{art.cathegory}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                <Pagination count={artTotalPages} page={artPage + 1} onChange={(_, val) => dispatch(fetchProducts({ page: val - 1, pageSize: 10 }))} color="primary" />
              </Box>
            </>
          )}
        </Paper>
      </>
    );
  } else if (selectedNav === 2) {
    mainContent = (
      <>
        <AppBar position="static" elevation={0} sx={{ bgcolor: 'transparent', boxShadow: 'none', mb: 2 }}>
          <Toolbar disableGutters>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'text.primary', flexGrow: 1 }}>
              Transacciones
            </Typography>
          </Toolbar>
        </AppBar>
        <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: 3 }}>
          {purchasesLoading === 'loading' ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 120 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold' }}>ID</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>COMPRADOR</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>DIRECCIÓN</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>MONTO</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>FECHA</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>MÉTODO DE PAGO</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {purchases.map((tx, idx) => (
                      <TableRow key={tx.purchaseId || idx} hover>
                        <TableCell sx={{ fontWeight: 'medium' }}>{tx.purchaseId}</TableCell>
                        <TableCell>{tx.buyerName}</TableCell>
                        <TableCell>{tx.mailingAddress}</TableCell>
                        <TableCell>${tx.totalAmount}</TableCell>
                        <TableCell>{tx.date}</TableCell>
                        <TableCell>{tx.paymentMethod}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                <Pagination count={txTotalPages} page={txCurrentPage + 1} onChange={(_, val) => dispatch(fetchPurchases(val - 1))} color="primary" />
              </Box>
            </>
          )}
        </Paper>
      </>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ display: 'flex', bgcolor: 'background.default', minHeight: '100vh' }}>
        <CssBaseline />
        <Paper 
          sx={{ 
            width: drawerWidth, 
            flexShrink: 0, 
            position: 'sticky',
            top: 0,
            height: '100vh',
            overflow: 'auto',
            borderRadius: 0,
            boxShadow: 2
          }}
        >
          <Box sx={{ p: 2, pt: 4 }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3, textAlign: 'center' }}>
              Admin Dashboard
            </Typography>
            <List>
              {navItems.map((item, idx) => (
                <ListItem key={item.text} sx={{ mb: 1, borderRadius: 2 }} disablePadding>
                  <ListItemButton
                    selected={selectedNav === idx}
                    onClick={() => handleNavClick(idx)}
                    sx={{
                      width: '100%',
                      borderRadius: 2,
                      '&.Mui-selected': {
                        bgcolor: 'primary.light',
                        '&:hover': { bgcolor: 'primary.light' },
                      },
                    }}
                  >
                    <ListItemIcon>{item.icon}</ListItemIcon>
                    <ListItemText primary={item.text} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Box>
        </Paper>
        <Box component="main" sx={{ flexGrow: 1, p: 4 }}>
          {mainContent}
        </Box>

        <Dialog open={openAddUser} onClose={handleCloseAddUser} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            Agregar Usuario
            <IconButton onClick={handleCloseAddUser}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            <Alert severity="info" sx={{ mb: 2 }}>
              La contraseña por defecto será: <b>Cambiar1234</b>. El usuario deberá cambiarla luego de ingresar.
            </Alert>
            {errorMessage && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {errorMessage}
              </Alert>
            )}
            <TextField 
              margin="dense" 
              label="Nombre" 
              name="name" 
              fullWidth 
              value={newUser.name} 
              onChange={handleChangeNewUser} 
            />
            <TextField 
              margin="dense" 
              label="Apellido" 
              name="surname" 
              fullWidth 
              value={newUser.surname} 
              onChange={handleChangeNewUser} 
            />
            <TextField 
              margin="dense" 
              label="Email" 
              name="email" 
              type="email"
              fullWidth 
              value={newUser.email} 
              onChange={handleChangeNewUser} 
            />
            <TextField 
              margin="dense" 
              label="Foto de Perfil (URL)" 
              name="prophilePhoto" 
              fullWidth 
              value={newUser.prophilePhoto} 
              onChange={handleChangeNewUser} 
            />
            <TextField 
              margin="dense" 
              label="Fecha de Nacimiento" 
              name="birthDate" 
              type="date"
              fullWidth 
              value={newUser.birthDate} 
              onChange={handleChangeNewUser}
              InputLabelProps={{ shrink: true }}
            />
            <TextField 
              margin="dense" 
              label="Rol" 
              name="role" 
              select
              fullWidth 
              value={newUser.role} 
              onChange={handleChangeNewUser}
              SelectProps={{ native: true }}
            >
              <option value="USER">Usuario</option>
              <option value="ADMIN">Administrador</option>
              <option value="CRITIC">Crítico</option>
            </TextField>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
              <Typography>Verificado:</Typography>
              <input 
                type="checkbox" 
                name="verification" 
                checked={newUser.verification} 
                onChange={handleChangeNewUser}
                style={{ marginLeft: 8 }}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseAddUser}>Cancelar</Button>
            <Button onClick={handleAddUser} variant="contained">Agregar</Button>
          </DialogActions>
        </Dialog>
        {/* View User Dialog */}
        <Dialog open={!!viewUser} onClose={handleCloseViewUser} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            Detalles del Usuario
            <IconButton onClick={handleCloseViewUser}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            {viewUser && (
              <Box>
                <Typography sx={{ mb: 1 }}><b>ID Usuario:</b> {viewUser.userId}</Typography>
                <Typography sx={{ mb: 1 }}><b>Nombre:</b> {viewUser.name}</Typography>
                <Typography sx={{ mb: 1 }}><b>Apellido:</b> {viewUser.surname}</Typography>
                <Typography sx={{ mb: 1 }}><b>Email:</b> {viewUser.email}</Typography>
                <Typography sx={{ mb: 1 }}><b>Fecha de Nacimiento:</b> {viewUser.birthDate}</Typography>
                <Typography sx={{ mb: 1 }}><b>Foto de Perfil:</b> {viewUser.prophilePhoto}</Typography>
                <Typography sx={{ mb: 1 }}><b>Rol:</b> {viewUser.role === 'ADMIN' ? 'Administrador' : viewUser.role === 'CRITIC' ? 'Crítico' : 'Usuario'}</Typography>
                <Typography sx={{ mb: 1 }}><b>Verificación:</b> {viewUser.verification ? 'Verificado' : 'No verificado'}</Typography>
                {viewUser.prophilePhoto && viewUser.prophilePhoto !== 'string' && (
                  <Box sx={{ mt: 2, textAlign: 'center' }}>
                    <img 
                      src={viewUser.prophilePhoto} 
                      alt="Foto de perfil" 
                      style={{ maxWidth: '200px', maxHeight: '200px', borderRadius: '8px' }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </Box>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseViewUser}>Cerrar</Button>
          </DialogActions>
        </Dialog>
        {/* Edit User Dialog */}
        <Dialog open={!!editUser} onClose={handleCloseEditUser} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            Editar Usuario
            <IconButton onClick={handleCloseEditUser}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            {editErrorMessage && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {editErrorMessage}
              </Alert>
            )}
            <TextField 
              margin="dense" 
              label="Nombre" 
              name="name" 
              fullWidth 
              value={editUserData.name} 
              onChange={handleChangeEditUser} 
            />
            <TextField 
              margin="dense" 
              label="Apellido" 
              name="surname" 
              fullWidth 
              value={editUserData.surname} 
              onChange={handleChangeEditUser} 
            />
            <TextField 
              margin="dense" 
              label="Email" 
              name="email" 
              type="email"
              fullWidth 
              value={editUserData.email} 
              onChange={handleChangeEditUser} 
            />
            <TextField 
              margin="dense" 
              label="Foto de Perfil (URL)" 
              name="prophilePhoto" 
              fullWidth 
              value={editUserData.prophilePhoto} 
              onChange={handleChangeEditUser} 
            />
            <TextField 
              margin="dense" 
              label="Fecha de Nacimiento" 
              name="birthDate" 
              type="date"
              fullWidth 
              value={editUserData.birthDate} 
              onChange={handleChangeEditUser}
              InputLabelProps={{ shrink: true }}
            />
            <TextField 
              margin="dense" 
              label="Rol" 
              name="role" 
              select
              fullWidth 
              value={editUserData.role} 
              onChange={handleChangeEditUser}
              SelectProps={{ native: true }}
            >
              <option value="USER">Usuario</option>
              <option value="ADMIN">Administrador</option>
              <option value="CRITIC">Crítico</option>
            </TextField>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
              <Typography>Verificado:</Typography>
              <input 
                type="checkbox" 
                name="verification" 
                checked={editUserData.verification} 
                onChange={handleChangeEditUser}
                style={{ marginLeft: 8 }}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseEditUser}>Cancelar</Button>
            <Button onClick={handleSaveEditUser} variant="contained">Guardar</Button>
          </DialogActions>
        </Dialog>
        <Dialog open={!!deleteUserDialog} onClose={handleCloseDeleteUser} maxWidth="xs" fullWidth>
          <DialogTitle>Eliminar Usuario</DialogTitle>
          <DialogContent dividers>
            <Typography>¿Estás seguro de que deseas eliminar a <b>{deleteUserDialog?.name}</b>?</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDeleteUser}>Cancelar</Button>
            <Button onClick={handleConfirmDeleteUser} variant="contained" color="error">Eliminar</Button>
          </DialogActions>
        </Dialog>
        {/* Snackbar toasts */}
        <Snackbar open={snackbarOpen} autoHideDuration={4000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
          <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity} sx={{ width: '100%' }}>
            {snackbarMsg}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}

