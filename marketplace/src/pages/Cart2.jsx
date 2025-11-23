import React, { useState, useEffect } from 'react';
import {
    Container,
    TextField,
    Typography,
    Grid,
    Box,
    MenuItem,
    RadioGroup,
    FormControlLabel,
    Radio,
    Paper
} from '@mui/material';
import {ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
import { useDispatch, useSelector } from 'react-redux';
import { setShippingField, selectShipping, SHIPPING_RATES } from '../redux/checkoutSlice.js';

const Cart2 = () => {
    const dispatch = useDispatch();
    const shipping = useSelector(selectShipping);
    const [formData, setFormData] = useState({
        fullName: shipping.fullName,
        address: shipping.address,
        city: shipping.city,
        state: shipping.state,
        zip: shipping.zip,
        country: shipping.country,
        shippingType: shipping.shippingType
    });
    const [shippingCost, setShippingCost] = useState(shipping.shippingCost);

    useEffect(() => {
        const countryRates = SHIPPING_RATES[formData.country];
        if (countryRates) {
          const cost = countryRates[formData.shippingType];
          setShippingCost(cost);
          dispatch(setShippingField({ field: 'country', value: formData.country }));
          dispatch(setShippingField({ field: 'shippingType', value: formData.shippingType }));
        } else {
          setShippingCost(0);
        }
    }, [formData.country, formData.shippingType, dispatch]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        dispatch(setShippingField({ field: name, value }));
    };

    return (
        <ThemeProvider theme={theme}>
            <Paper elevation={3} sx={{ m:1, padding: 3 }}>
            <Container maxWidth="sm">
                <Box sx={{ mb: 2 }}>
                    <Typography variant="h5" gutterBottom>
                        Dirección de envío
                    </Typography>
                    <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <TextField
                        label="Nombre completo"
                        name="fullName"
                        fullWidth
                        value={formData.fullName}
                        onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                        label="Dirección"
                        name="address"
                        fullWidth
                        value={formData.address}
                        onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                        label="Ciudad"
                        name="city"
                        fullWidth
                        value={formData.city}
                        onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                        label="Estado / Provincia"
                        name="state"
                        fullWidth
                        value={formData.state}
                        onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                        label="Zip / Codigo postal"
                        name="zip"
                        fullWidth
                        value={formData.zip}
                        onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                        select
                        label="Pais"
                        name="country"
                        fullWidth
                        value={formData.country}
                        onChange={handleChange}
                        >
                        {Object.keys(SHIPPING_RATES).map((country) => (
                            <MenuItem key={country} value={country}>
                            {country}
                            </MenuItem>
                        ))}
                        </TextField>
                    </Grid>
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" sx={{ mt: 2 }}>
                            Tipo de envío
                        </Typography>
                        <RadioGroup
                        row
                        name="shippingType"
                        value={formData.shippingType}
                        onChange={handleChange}
                        >
                        <FormControlLabel value="standard" control={<Radio />} label="Standard (2-3 semanas)" />
                        <FormControlLabel value="express" control={<Radio />} label="Express (~1 semana)" />
                        </RadioGroup>
                    </Grid>
                    <Grid item xs={12}>
                        <Typography variant="body1" sx={{ mt: 2 }}>
                            Costo de envío: <strong>${shippingCost.toFixed(2)}</strong>
                        </Typography>
                    </Grid>
                    </Grid>
                </Box>
            </Container>
            </Paper>
        </ThemeProvider>
    );
};

export default Cart2;