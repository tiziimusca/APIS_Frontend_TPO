import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#461339ff',
      light: '#e3f2fd',
    },
    secondary: {
      main: '#0288d1',
    },
    error: {
      main: '#e53935',
    },
    success: {
      main: '#43a047',
      light: '#e8f5e9',
    },
    background: {
      default: '#f7f9fb',
      paper: '#fff',
    },
    text: {
      primary: '#222',
      secondary: '#888',
    },
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontWeightBold: 700,
    fontWeightMedium: 600,
  },
})

export default theme;