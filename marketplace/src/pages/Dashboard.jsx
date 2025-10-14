import * as React from 'react';
import { Box, AppBar, Toolbar, Typography, Button, Drawer, List, ListItem, ListItemIcon, ListItemText, CssBaseline, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, Stack } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import BrushIcon from '@mui/icons-material/Brush';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import ArtTrackIcon from '@mui/icons-material/ArtTrack';
import CloseIcon from '@mui/icons-material/Close';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
import {ThemeProvider } from '@mui/material/styles';

const drawerWidth = 220;

const users = [
  { name: 'Ethan Harper', email: 'ethan.harper@example.com', role: 'Artist', status: 'Active' },
  { name: 'Olivia Bennett', email: 'olivia.bennett@example.com', role: 'Collector', status: 'Active' },
  { name: 'Liam Carter', email: 'liam.carter@example.com', role: 'Artist', status: 'Inactive' },
  { name: 'Sophia Davis', email: 'sophia.davis@example.com', role: 'Collector', status: 'Active' },
  { name: 'Noah Evans', email: 'noah.evans@example.com', role: 'Artist', status: 'Active' },
];

const artworks = [
  { title: 'Sunset', artist: 'Ethan Harper', year: 2022, price: '$500' },
  { title: 'Blue Dream', artist: 'Olivia Bennett', year: 2023, price: '$1200' },
  { title: 'Abstract Lines', artist: 'Liam Carter', year: 2021, price: '$800' },
];

const transactions = [
  { id: 'TX001', user: 'Sophia Davis', artwork: 'Sunset', amount: '$500', date: '2024-01-10' },
  { id: 'TX002', user: 'Noah Evans', artwork: 'Blue Dream', amount: '$1200', date: '2024-02-15' },
];

const navItems = [
  { text: 'Users', icon: <PeopleIcon color="primary" /> },
  { text: 'Artworks', icon: <BrushIcon /> },
  { text: 'Transactions', icon: <ReceiptLongIcon /> },
];

export default function Dashboard() {
  const [selectedNav, setSelectedNav] = React.useState(0);
  const [openAddUser, setOpenAddUser] = React.useState(false);
  const [newUser, setNewUser] = React.useState({ name: '', email: '', role: '', status: '' });
  const [userList, setUserList] = React.useState(users);
  const [viewUser, setViewUser] = React.useState(null);
  const [editUser, setEditUser] = React.useState(null);
  const [deleteUser, setDeleteUser] = React.useState(null);
  const [editUserData, setEditUserData] = React.useState({ name: '', email: '', role: '', status: '' });

  const handleNavClick = (idx) => setSelectedNav(idx);
  const handleOpenAddUser = () => setOpenAddUser(true);
  const handleCloseAddUser = () => setOpenAddUser(false);
  const handleChangeNewUser = (e) => setNewUser({ ...newUser, [e.target.name]: e.target.value });
  const handleAddUser = () => {
    setUserList([...userList, newUser]);
    setOpenAddUser(false);
    setNewUser({ name: '', email: '', role: '', status: '' });
  };

  // View
  const handleViewUser = (user) => setViewUser(user);
  const handleCloseViewUser = () => setViewUser(null);

  // Edit
  const handleEditUser = (user) => {
    setEditUser(user);
    setEditUserData(user);
  };
  const handleChangeEditUser = (e) => setEditUserData({ ...editUserData, [e.target.name]: e.target.value });
  const handleSaveEditUser = () => {
    setUserList(userList.map(u => u.email === editUser.email ? editUserData : u));
    setEditUser(null);
  };
  const handleCloseEditUser = () => setEditUser(null);

  // Delete
  const handleDeleteUser = (user) => setDeleteUser(user);
  const handleConfirmDeleteUser = () => {
    setUserList(userList.filter(u => u.email !== deleteUser.email));
    setDeleteUser(null);
  };
  const handleCloseDeleteUser = () => setDeleteUser(null);

  let mainContent;
  if (selectedNav === 0) {
    mainContent = (
      <>
        <AppBar position="static" elevation={0} sx={{ bgcolor: 'transparent', boxShadow: 'none', mb: 2 }}>
          <Toolbar disableGutters>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'text.primary', flexGrow: 1 }}>
              Users
            </Typography>
            <Button variant="contained" sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 'medium' }} onClick={handleOpenAddUser}>
              Add User
            </Button>
          </Toolbar>
        </AppBar>
        <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: 3 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>NAME</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>EMAIL</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>ROLE</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>STATUS</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>ACTIONS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {userList.map((user) => (
                  <TableRow key={user.email} hover>
                    <TableCell sx={{ fontWeight: 'medium' }}>{user.name}</TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{user.email}</TableCell>
                    <TableCell>
                      <Chip
                        label={user.role}
                        color={user.role === 'Artist' ? 'primary' : 'default'}
                        size="small"
                        sx={{ fontWeight: 'medium', bgcolor: user.role === 'Collector' ? 'primary.light' : undefined, color: user.role === 'Collector' ? 'primary.main' : undefined }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.status}
                        color={user.status === 'Active' ? 'success' : 'default'}
                        size="small"
                        sx={{ fontWeight: 'medium', bgcolor: user.status === 'Inactive' ? 'background.paper' : undefined, color: user.status === 'Inactive' ? 'text.secondary' : undefined }}
                      />
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        <Button size="small" sx={{ textTransform: 'none', color: 'primary.main', fontWeight: 'medium' }} onClick={() => handleViewUser(user)}>View</Button>
                        <Button size="small" sx={{ textTransform: 'none', color: 'secondary.main', fontWeight: 'medium' }} onClick={() => handleEditUser(user)}>Edit</Button>
                        <Button size="small" sx={{ textTransform: 'none', color: 'error.main', fontWeight: 'medium' }} onClick={() => handleDeleteUser(user)}>Delete</Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </>
    );
  } else if (selectedNav === 1) {
    mainContent = (
      <>
        <AppBar position="static" elevation={0} sx={{ bgcolor: 'transparent', boxShadow: 'none', mb: 2 }}>
          <Toolbar disableGutters>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'text.primary', flexGrow: 1 }}>
              Artworks
            </Typography>
          </Toolbar>
        </AppBar>
        <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: 3 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>TITLE</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>ARTIST</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>YEAR</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>PRICE</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {artworks.map((art, idx) => (
                  <TableRow key={idx} hover>
                    <TableCell sx={{ fontWeight: 'medium' }}>{art.title}</TableCell>
                    <TableCell>{art.artist}</TableCell>
                    <TableCell>{art.year}</TableCell>
                    <TableCell>{art.price}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </>
    );
  } else if (selectedNav === 2) {
    mainContent = (
      <>
        <AppBar position="static" elevation={0} sx={{ bgcolor: 'transparent', boxShadow: 'none', mb: 2 }}>
          <Toolbar disableGutters>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'text.primary', flexGrow: 1 }}>
              Transactions
            </Typography>
          </Toolbar>
        </AppBar>
        <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: 3 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>ID</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>USER</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>ARTWORK</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>AMOUNT</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>DATE</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.map((tx, idx) => (
                  <TableRow key={tx.id} hover>
                    <TableCell sx={{ fontWeight: 'medium' }}>{tx.id}</TableCell>
                    <TableCell>{tx.user}</TableCell>
                    <TableCell>{tx.artwork}</TableCell>
                    <TableCell>{tx.amount}</TableCell>
                    <TableCell>{tx.date}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ display: 'flex', bgcolor: 'background.default', minHeight: '100vh' }}>
        <CssBaseline />
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box', bgcolor: 'background.paper', borderRight: 'none' },
          }}
        >
          <Toolbar sx={{ minHeight: 64 }} />
          <Box sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
              Admin
            </Typography>
            <List>
              {navItems.map((item, idx) => (
                <ListItem button key={item.text} selected={selectedNav === idx} sx={{ borderRadius: 2, mb: 1 }} onClick={() => handleNavClick(idx)}>
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItem>
              ))}
            </List>
          </Box>
        </Drawer>
        <Box component="main" sx={{ flexGrow: 1, p: 4, ml: `${drawerWidth}px` }}>
          {mainContent}
        </Box>
        {/* Add User Dialog */}
        <Dialog open={openAddUser} onClose={handleCloseAddUser} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            Add User
            <IconButton onClick={handleCloseAddUser}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            <TextField margin="dense" label="Name" name="name" fullWidth value={newUser.name} onChange={handleChangeNewUser} />
            <TextField margin="dense" label="Email" name="email" fullWidth value={newUser.email} onChange={handleChangeNewUser} />
            <TextField margin="dense" label="Role" name="role" fullWidth value={newUser.role} onChange={handleChangeNewUser} />
            <TextField margin="dense" label="Status" name="status" fullWidth value={newUser.status} onChange={handleChangeNewUser} />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseAddUser}>Cancel</Button>
            <Button onClick={handleAddUser} variant="contained">Add</Button>
          </DialogActions>
        </Dialog>
        {/* View User Dialog */}
        <Dialog open={!!viewUser} onClose={handleCloseViewUser} maxWidth="xs" fullWidth>
          <DialogTitle>User Details</DialogTitle>
          <DialogContent dividers>
            {viewUser && (
              <Box>
                <Typography><b>Name:</b> {viewUser.name}</Typography>
                <Typography><b>Email:</b> {viewUser.email}</Typography>
                <Typography><b>Role:</b> {viewUser.role}</Typography>
                <Typography><b>Status:</b> {viewUser.status}</Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseViewUser}>Close</Button>
          </DialogActions>
        </Dialog>
        {/* Edit User Dialog */}
        <Dialog open={!!editUser} onClose={handleCloseEditUser} maxWidth="xs" fullWidth>
          <DialogTitle>Edit User</DialogTitle>
          <DialogContent dividers>
            <TextField margin="dense" label="Name" name="name" fullWidth value={editUserData.name} onChange={handleChangeEditUser} />
            <TextField margin="dense" label="Email" name="email" fullWidth value={editUserData.email} onChange={handleChangeEditUser} />
            <TextField margin="dense" label="Role" name="role" fullWidth value={editUserData.role} onChange={handleChangeEditUser} />
            <TextField margin="dense" label="Status" name="status" fullWidth value={editUserData.status} onChange={handleChangeEditUser} />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseEditUser}>Cancel</Button>
            <Button onClick={handleSaveEditUser} variant="contained">Save</Button>
          </DialogActions>
        </Dialog>
        {/* Delete User Dialog */}
        <Dialog open={!!deleteUser} onClose={handleCloseDeleteUser} maxWidth="xs" fullWidth>
          <DialogTitle>Delete User</DialogTitle>
          <DialogContent dividers>
            <Typography>Are you sure you want to delete <b>{deleteUser?.name}</b>?</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDeleteUser}>Cancel</Button>
            <Button onClick={handleConfirmDeleteUser} variant="contained" color="error">Delete</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </ThemeProvider>
  );
}
