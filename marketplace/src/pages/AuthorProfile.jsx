import React from 'react';
import {
  Container,
  Avatar,
  Typography,
  Chip,
  Paper,
  Box,
  List,
  ListItem,
  ListItemText,
  Divider,
  ThemeProvider
} from '@mui/material';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Pagination } from '@mui/material';
import theme from '../themes/theme';


// 📦 AuthorResponseDTO simulados
const mockAuthors = [
  {
    id: 1,
    name: 'Clara',
    surname: 'Bennett',
    nationality: 'Canadiense',
    birthPlace: 'Toronto',
    productNames: ['Whispers of Color', 'Echoes of Silence', 'Dreamscape']
  },
  {
    id: 2,
    name: 'Javier',
    surname: 'Morales',
    nationality: 'Argentino',
    birthPlace: 'Córdoba',
    productNames: ['Luz Interior', 'Paisaje Fragmentado']
  },
  {
    id: 3,
    name: 'Aiko',
    surname: 'Tanaka',
    nationality: 'Japonesa',
    birthPlace: 'Kyoto',
    productNames: ['Sakura Storm', 'Ink Reverie', 'Zen Pulse']
  },
  {
    id: 4,
    name: 'Liam',
    surname: 'O\'Connor',
    nationality: 'Irlandés',
    birthPlace: 'Dublín',
    productNames: ['Celtic Dreams', 'Emerald Waves']
  },
  {
    id: 5,
    name: 'Sofia',
    surname: 'Rossi',
    nationality: 'Italiana',
    birthPlace: 'Roma',
    productNames: ['La Bellezza', 'Ombre Romane']
  },
  {
    id: 6,
    name: 'Ethan',
    surname: 'Smith',
    nationality: 'Estadounidense',
    birthPlace: 'Nueva York',
    productNames: ['Urban Jungle', 'Techno Dreams']
  }
];

// 🧩 Componente para mostrar cada autor
const AuthorCard = ({ author }) => (
  <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
    <Box display="flex" alignItems="center" mb={2}>
      <Avatar sx={{ width: 64, height: 64, mr: 2 }}>
        {author.name.charAt(0)}
      </Avatar>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
          {author.name} {author.surname}
        </Typography>
        <Typography variant="body2">
          Nacionalidad: {author.nationality}
        </Typography>
        <Typography variant="body2">
          Lugar de nacimiento: {author.birthPlace}
        </Typography>
        <Chip
          label={`Obras publicadas: ${author.productNames.length}`}
          color="primary"
          size="small"
          sx={{ mt: 1 }}
        />
      </Box>
    </Box>
    <Divider sx={{ mb: 2 }} />
    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
      Obras destacadas
    </Typography>
    <List dense>
      {author.productNames.map((title, index) => (
        <ListItem key={index} disablePadding>
          <ListItemText
            primary={`${index + 1}. ${title}`}
            secondary={
              <Link to={`/search?query=${encodeURIComponent(title)}`}>
                Ver publicación
              </Link>
            }
          />
        </ListItem>
      ))}
    </List>
  </Paper>
);

// Hook para paginación
const usePagination = (items, itemsPerPage = 5) => {
  const [currentPage, setCurrentPage] = useState(1);
  
  const totalPages = Math.ceil(items.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedItems = items.slice(startIndex, startIndex + itemsPerPage);
  
  const handlePageChange = (event, value) => {
    setCurrentPage(value);
  };
  
  return {
    currentPage,
    totalPages,
    paginatedItems,
    handlePageChange
  };
};



const AuthorProfile = () => {
  const {
    currentPage,
    totalPages,
    paginatedItems,
    handlePageChange
  } = usePagination(mockAuthors, 5);

  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
          Autores Reconocidos
        </Typography>
        {paginatedItems.map((author) => (
          <AuthorCard key={author.id} author={author} />
        ))}
        <Box display="flex" justifyContent="center" mt={4}>
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={handlePageChange}
            variant='outlined'
            color="primary"
          />
        </Box>
      </Container>
    </ThemeProvider>
  );
};

export default AuthorProfile;
