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
  Divider
} from '@mui/material';
import { Link } from 'react-router-dom';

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



const AuthorProfile = () => {
  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
        Autores Reconocidos
      </Typography>
      {mockAuthors.map((author) => (
        <AuthorCard key={author.id} author={author} />
      ))}
    </Container>
  );
};

export default AuthorProfile;
