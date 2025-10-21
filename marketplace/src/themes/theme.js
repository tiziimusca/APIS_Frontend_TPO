import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#7c444f', // Asegurate que este sea el color que querés
    },
    secondary: {
      main: '#9f5255',
    },
    error: {
      main: '#e16a54',
    },
    warning: {
      main: '#f39e60',
    },
    background: {
      default: '#f0d4c0ff',
      paper: '#ffffff',
    },
    text: {
      primary: '#222222',
      secondary: '#888888',
    },
  },
  typography: {
    fontFamily: '"Lora", "Roboto", "Helvetica", "Arial", sans-serif',
    fontWeightBold: 700,
    fontWeightMedium: 600,
  
  },
})

export default theme;