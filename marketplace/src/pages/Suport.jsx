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

export default function Suport() {
	const [query, setQuery] = useState('');
	const [category, setCategory] = useState('');

	const supportEmail = 'soporte@artmarket.com';
	const whatsappNumber = '5491166262402';
	const whatsappMessage = 'Hola, necesito ayuda con ArtMarket';

	const mailtoHref = `mailto:${supportEmail}?subject=${encodeURIComponent('Consulta desde Centro de Ayuda')}`;
	const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

	const faqs = useMemo(() => ([
		// Cuenta y Registro
		{ id: 1, q: '¿Cómo creo una cuenta?', a: 'Hacé clic en "Registrarse" en la barra de navegación. Completá el formulario con tu nombre, email y contraseña. Luego recibirás un correo de verificación para activar tu cuenta.', cat: 'Cuenta' },
		{ id: 2, q: 'Olvidé mi contraseña, ¿qué hago?', a: 'En la pantalla de login, usá la opción "¿Olvidaste tu contraseña?" para recibir un enlace de restablecimiento en tu correo electrónico.', cat: 'Cuenta' },
		{ id: 3, q: '¿Cómo actualizo mi foto de perfil?', a: 'Ingresá a tu Perfil desde el menú de usuario, hacé clic en "Editar perfil" y podés subir una nueva foto. La imagen se optimiza automáticamente.', cat: 'Cuenta' },
		{ id: 4, q: '¿Puedo cambiar mi rol de usuario?', a: 'Los roles (Usuario, Artista, Admin) son asignados por el sistema. Si necesitás permisos de artista para publicar obras, contactá al soporte.', cat: 'Cuenta' },
		{ id: 5, q: '¿Cómo cierro sesión?', a: 'Hacé clic en tu avatar o nombre de usuario en la barra superior, y seleccioná "Cerrar sesión". Serás redirigido a la página principal.', cat: 'Cuenta' },
		
		// Inventario y Publicaciones
		{ id: 6, q: '¿Cómo agrego un producto a mi inventario?', a: 'Ve a "Inventario" en tu Dashboard, hacé clic en "Nuevo producto", seleccioná el producto de la lista y definí el stock disponible.', cat: 'Inventario' },
		{ id: 7, q: '¿Qué es la diferencia entre Inventario y Mis Publicaciones?', a: 'En Inventario gestionás el stock de productos. En Mis Publicaciones creás anuncios públicos con precio y detalles para que otros usuarios puedan comprar.', cat: 'Inventario' },
		{ id: 8, q: '¿Cómo publico una obra de arte?', a: 'Desde "Mis Publicaciones", hacé clic en "Nueva publicación". Completá título, descripción, precio, subí imágenes (hasta múltiples fotos) y seleccioná el producto de tu inventario.', cat: 'Publicaciones' },
		{ id: 9, q: '¿Puedo editar una publicación después de crearla?', a: 'Sí, en "Mis Publicaciones" hacé clic en el ícono de editar. Podés modificar precio, descripción, imágenes y stock disponible.', cat: 'Publicaciones' },
		{ id: 10, q: '¿Puedo subir varias imágenes de una obra?', a: 'Sí, cuando creás o editás una publicación podés subir múltiples imágenes. Los usuarios verán un carrusel con todas las fotos en la página de detalle.', cat: 'Publicaciones' },
		{ id: 11, q: '¿Cómo elimino una publicación?', a: 'En "Mis Publicaciones", hacé clic en el ícono de eliminar (basura). Se te pedirá confirmación antes de borrar definitivamente.', cat: 'Publicaciones' },
		
		// Compras y Carrito
		{ id: 12, q: '¿Cómo compro una obra?', a: 'Navegá por la Galería, seleccioná una obra y hacé clic en "Agregar al carrito". Luego ve al carrito, revisá tu compra y seguí los pasos de checkout.', cat: 'Compras' },
		{ id: 13, q: '¿Cómo funciona el proceso de compra?', a: 'El carrito tiene 4 pasos: 1) Revisión de productos, 2) Datos de envío, 3) Método de pago, 4) Confirmación. Podés ir y volver entre pasos antes de confirmar.', cat: 'Compras' },
		{ id: 14, q: '¿Puedo modificar la cantidad de una obra en el carrito?', a: 'Sí, en el carrito podés ajustar la cantidad con los botones + y -, o eliminar el producto completamente.', cat: 'Compras' },
		{ id: 15, q: '¿Qué pasa si no hay stock suficiente?', a: 'El sistema verifica el stock en tiempo real. Si una obra no tiene stock, verás un mensaje de "Sin stock" y no podrás agregarla al carrito.', cat: 'Compras' },
		{ id: 16, q: '¿Cómo veo mi historial de compras?', a: 'Ingresá a "Historial de Compras" desde tu Dashboard. Ahí verás todas tus transacciones con detalles, fechas y estados.', cat: 'Compras' },
		
		// Favoritos y Galería
		{ id: 17, q: '¿Cómo guardo obras favoritas?', a: 'En la Galería o en la página de detalle de una obra, hacé clic en el ícono de corazón. La obra se guardará en tu sección de Favoritos.', cat: 'Favoritos' },
		{ id: 18, q: '¿Dónde veo mis favoritos?', a: 'Accedé a "Favoritos" desde el menú de navegación. Ahí verás todas las obras que guardaste y podés eliminarlas o ir a su detalle.', cat: 'Favoritos' },
		{ id: 19, q: '¿Cómo filtro obras en la Galería?', a: 'Usá los filtros por autor, precio mínimo/máximo y ordenamiento (precio ascendente/descendente, más recientes) en el panel lateral de la Galería.', cat: 'Galería' },
		{ id: 20, q: '¿Puedo buscar por nombre de autor?', a: 'Sí, en la Galería hay un campo de búsqueda por autor. También podés filtrar por rango de precio simultáneamente.', cat: 'Galería' },
		
		// Autores y Perfiles
		{ id: 21, q: '¿Cómo veo el perfil de un artista?', a: 'Hacé clic en el nombre del autor en cualquier publicación o en la sección de Autores. Verás su biografía, foto y todas sus obras disponibles.', cat: 'Autores' },
		{ id: 22, q: '¿Cómo contacto a un artista?', a: 'En el perfil del artista encontrarás información de contacto si la compartió. También podés dejar comentarios en sus publicaciones.', cat: 'Autores' },
		
		// Comentarios y Moderación
		{ id: 23, q: '¿Puedo comentar en las publicaciones?', a: 'Sí, en la página de detalle de cada publicación hay una sección de comentarios donde podés dejar tu opinión o hacer preguntas.', cat: 'Comentarios' },
		{ id: 24, q: '¿Cómo elimino un comentario que hice?', a: 'Solo podés eliminar tus propios comentarios. Hacé clic en el ícono de eliminar junto a tu comentario para borrarlo.', cat: 'Comentarios' },
		{ id: 25, q: '¿Cómo reporto contenido inapropiado?', a: 'Si encontrás contenido ofensivo o inapropiado, contactanos por email o WhatsApp indicando el enlace de la publicación. Nuestro equipo lo revisará.', cat: 'Moderación' },
		
		// Pagos y Verificación
		{ id: 26, q: '¿Qué métodos de pago aceptan?', a: 'Actualmente aceptamos tarjetas de crédito y débito. Estamos trabajando en integrar procesadores como MercadoPago y PayPal próximamente.', cat: 'Pagos' },
		{ id: 27, q: '¿Las transacciones son seguras?', a: 'Sí, todas las transacciones están protegidas con encriptación. Tu información de pago nunca se almacena en nuestros servidores.', cat: 'Pagos' },
		{ id: 28, q: '¿Necesito verificar mi cuenta?', a: 'Para algunas funciones (como crear publicaciones), necesitás verificar tu email. Revisá tu correo después de registrarte y hacé clic en el enlace de verificación.', cat: 'Verificación' },
		
		// Soporte Técnico
		{ id: 29, q: 'Las imágenes no se cargan, ¿qué hago?', a: 'Verificá tu conexión a internet. Si el problema persiste, intentá limpiar el caché del navegador o probá con otro navegador.', cat: 'Soporte' },
		{ id: 30, q: '¿Qué hago si encuentro un error?', a: 'Tomá una captura de pantalla del error y contactanos por email o WhatsApp. Incluí detalles sobre qué estabas haciendo cuando ocurrió.', cat: 'Soporte' },
		{ id: 31, q: '¿Cómo contacto al soporte?', a: 'Podés usar los botones de "Enviar correo" o "Abrir WhatsApp" en esta página, o escribirnos directamente a soporte@artmarket.com.', cat: 'Soporte' },
	]), []);

	const categories = ['Cuenta', 'Inventario', 'Publicaciones', 'Compras', 'Favoritos', 'Galería', 'Autores', 'Comentarios', 'Moderación', 'Pagos', 'Verificación', 'Soporte'];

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

