import React, { useMemo, useState } from 'react';
import {
	Box,
	Typography,
	TextField,
	InputAdornment,
	Accordion,
	AccordionSummary,
	AccordionDetails,
	Chip,
	Grid,
	Paper,
	Button,
	Stack,
	Divider,
	Link
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import EmailIcon from '@mui/icons-material/Email';
import ChatIcon from '@mui/icons-material/Chat';
import BugReportIcon from '@mui/icons-material/BugReport';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';

// Página de soporte / centro de ayuda
export default function Suport() {
	const [query, setQuery] = useState('');
	const [category, setCategory] = useState('');

	// Configuración de contacto
	const supportEmail = 'soporte@artmarket.com';
	const whatsappNumber = '5491166262402'; // Formato internacional sin + ni espacios
	const whatsappMessage = 'Hola, necesito ayuda con ArtMarket';

	// Enlaces (sin usar window.*)
	const mailtoHref = `mailto:${supportEmail}?subject=${encodeURIComponent('Consulta desde Centro de Ayuda')}`;
	const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

	const faqs = useMemo(() => ([
		{ id: 1, q: '¿Cómo creo una cuenta?', a: 'Dirígete a Registro y completa el formulario con tus datos. Recibirás un correo de verificación.', cat: 'Cuenta' },
		{ id: 2, q: 'Olvidé mi contraseña, ¿qué hago?', a: 'Usa la opción "Olvidé mi contraseña" en la pantalla de login para recibir un enlace de restablecimiento.', cat: 'Cuenta' },
		{ id: 3, q: '¿Cómo publico una obra?', a: 'Desde tu Dashboard ve a Inventario y selecciona "Nueva publicación". Completa título, precio e imágenes.', cat: 'Publicaciones' },
		{ id: 4, q: '¿Puedo editar una obra después de publicarla?', a: 'Sí, ve a Inventario, selecciona la obra y pulsa Editar. Los cambios se guardan al confirmar.', cat: 'Publicaciones' },
		{ id: 5, q: '¿Qué medios de pago aceptan?', a: 'Actualmente aceptamos tarjetas de crédito, débito y procesadores externos (MercadoPago / PayPal si está habilitado).', cat: 'Pagos' },
		{ id: 6, q: '¿Cómo contacto al soporte?', a: 'Puedes usar el formulario rápido de esta página o escribirnos a soporte@artmarket.test.', cat: 'Soporte' },
		{ id: 7, q: '¿Cómo reporto contenido inapropiado?', a: 'En la página de la publicación encontrarás un botón “Reportar”. Indica el motivo y nuestro equipo lo revisará.', cat: 'Moderación' },
	]), []);

	const categories = ['Cuenta', 'Publicaciones', 'Pagos', 'Soporte', 'Moderación'];

	const filteredFaqs = faqs.filter(f =>
		(!category || f.cat === category) &&
		(f.q.toLowerCase().includes(query.toLowerCase()) || f.a.toLowerCase().includes(query.toLowerCase()))
	);

	return (
		<ThemeProvider theme={theme}>
			<Box sx={{ px: { xs: 2, md: 6 }, py: 6, maxWidth: 1200, mx: 'auto' }}>
				<Box textAlign="center" mb={6}>
					<HelpOutlineIcon color="primary" sx={{ fontSize: 50, mb: 1 }} />
					<Typography variant="h4" fontWeight={700} gutterBottom>Centro de Ayuda</Typography>
					<Typography color="text.secondary" maxWidth={700} mx="auto">
						Encuentra respuestas rápidas, navega por categorías o contáctanos. Estamos para ayudarte a que tu experiencia sea excelente.
					</Typography>
				</Box>

				{/* Buscador */}
				<Box maxWidth={700} mx="auto" mb={4}>
					<TextField
						fullWidth
						placeholder="Buscar: publicar obra, cambiar contraseña, pagos…"
						value={query}
						onChange={e => setQuery(e.target.value)}
						InputProps={{
							startAdornment: (
								<InputAdornment position="start">
									<SearchIcon />
								</InputAdornment>
							)
						}}
					/>
				</Box>

				{/* Chips categorías */}
				<Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="center" mb={5}>
					<Chip
						label="Todas"
						color={!category ? 'primary' : 'default'}
						onClick={() => setCategory('')}
						variant={!category ? 'filled' : 'outlined'}
					/>
					{categories.map(c => (
						<Chip
							key={c}
							label={c}
							color={category === c ? 'primary' : 'default'}
							onClick={() => setCategory(c)}
							variant={category === c ? 'filled' : 'outlined'}
						/>
					))}
				</Stack>

				<Grid container spacing={4}>
					<Grid item xs={12} md={8}>
						<Typography variant="h6" fontWeight={600} mb={2}>
							{category ? `FAQs de ${category}` : 'Preguntas Frecuentes'} ({filteredFaqs.length})
						</Typography>
						{filteredFaqs.map(f => (
							<Accordion key={f.id} disableGutters>
								<AccordionSummary expandIcon={<ExpandMoreIcon />}> 
									<Typography fontWeight={600}>{f.q}</Typography>
								</AccordionSummary>
								<AccordionDetails>
									<Typography color="text.secondary">{f.a}</Typography>
									<Typography mt={1} variant="caption" color="text.disabled">Categoría: {f.cat}</Typography>
								</AccordionDetails>
							</Accordion>
						))}
						{filteredFaqs.length === 0 && (
							<Paper sx={{ p: 3, textAlign: 'center', mt: 2 }}>
								<Typography fontWeight={600}>Sin resultados</Typography>
								<Typography variant="body2" color="text.secondary">Prueba con otras palabras o categoría.</Typography>
							</Paper>
						)}
					</Grid>

				</Grid>
				<Paper sx={{ p: 3, mt: 6, maxWidth: 400, mx: 'auto', textAlign: 'center' }} elevation={3}>
					<Typography variant="h6" fontWeight={600} gutterBottom>Contacto rápido</Typography>
					<Stack spacing={2}>
						<Button 
							startIcon={<EmailIcon />} 
							variant="contained" 
							fullWidth
							component="a"
							href={mailtoHref}
						>
							Enviar correo
						</Button>
						<Button 
							startIcon={<ChatIcon />} 
							variant="outlined" 
							fullWidth
							component="a"
							href={whatsappHref}
							target="_blank"
							rel="noopener noreferrer"
							sx={{ 
								'&:hover': { 
									backgroundColor: '#25D366', 
									color: 'white',
									borderColor: '#25D366'
								} 
							}}
						>
							Abrir WhatsApp
						</Button>
					</Stack>
					<Divider sx={{ my: 2 }} />
					<Typography variant="body2" color="text.secondary">
						Tiempo de respuesta estimado: 24h hábiles.
					</Typography>
					<Typography variant="caption" color="text.disabled" display="block" mt={1}>
						Email: {supportEmail}
					</Typography>
				</Paper>
			</Box>
		</ThemeProvider>
	);
}

