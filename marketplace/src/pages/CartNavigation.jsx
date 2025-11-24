import {
  Box, Stepper, Step, StepLabel, Typography, StepContent, Button,
  TextField, Paper, InputAdornment, IconButton, Snackbar, Alert
} from "@mui/material";
import React,{ useState, useEffect } from "react";
import { useSelector } from 'react-redux';
import { useNavigate } from "react-router-dom";
import Cart1 from "./Cart1";
import Cart2 from "./Cart2";
import Cart3 from "./Cart3";
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
import { selectCartItems } from "../redux/cartSlice";

const CartNavigation = () => {
    const [activeStep, setActiveStep] = useState(0);
    const navigate = useNavigate();
    const cartItems = useSelector(selectCartItems);
    const hasItems = Array.isArray(cartItems) && cartItems.length > 0;
 
    const [showError, setShowError] = useState(false);
 
    const [showErrorMessage] = useState({
        open: false,
        vertical: 'top',
        horizontal: 'center'
    });
 
    const handleNext = () => setActiveStep((prev) => prev + 1);
    const handleBack = () => setActiveStep((prev) => prev - 1);
   
    const handleBuy = async () => {
        navigate('/checkout'); // corregido: ruta existente definida en routes/index.jsx
    };
 
    const steps=[
        {
            label: "Paso 1",
            content: Cart1 ,
        },
        {
            label: "Paso 2",
            content: Cart2,
        },
        {
            label: "Paso 3",
            content: Cart3
        }
    ];
 
    const hasData = true;
 
    const hasStepData = (stepIndex) => {
        switch (stepIndex) {
            case 0:
                return true;
            case 1:
                return true;
            case 2:
                return true;
            default:
                return false;
        }
    };
 
    const isStepValid = (stepIndex) => {
        switch (stepIndex) {
            case 0: // resumen de cosas
                return true;
 
            case 1: // datos de envio
                return true;
 
            case 2: // datos de la tarjeta
                return true;
 
            default:
                return true;
        }
    };
 
    return (
        <ThemeProvider theme={theme}>
            <Paper elevation={3} sx={{ p: 4, mb: 4, minHeight: 600 }}>
                <Box sx={{ maxWidth: 1000 }}>
                    <Typography variant="h4" sx={{ mb: 3 }}>
                        Carrito de compras
                    </Typography>
                    <Stepper activeStep={activeStep} orientation="vertical">
                        {steps.map((step, index) => {
                            return (
                            <Step key={step.label} completed={hasStepData(index)}>
                                <StepLabel>
                                    {step.label}
                                </StepLabel>
                                <StepContent>
                                <Box sx={{ mt: 2 }}>
                                    <step.content />
                                    <div>
                                    <Button
                                        disabled={index === 0}
                                        onClick={handleBack}
                                        sx={{ mr: 1 }}
                                        >
                                        Atras
                                    </Button>
                                    {index !== steps.length - 1 && (
                                        <Button
                                            variant="contained"
                                            onClick={handleNext}
                                            sx={{ mr: 1 }}
                                            disabled={!isStepValid(index) || !hasItems}
                                        >
                                            {"Siguiente"}
                                        </Button>
                                    )}
                                    {index === steps.length - 1 && !isStepValid(index) && (
                                        <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                                        Por favor, completa todos los pasos.
                                        </Typography>
                                    )}
                                    {!hasItems && (
                                        <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                                            Agrega productos al carrito para continuar.
                                        </Typography>
                                    )}
                                    </div>
                                </Box>
                                </StepContent>
                            </Step>
                            )})}
                    </Stepper>
                    <Snackbar
                        open={showError}
                        autoHideDuration={4000}
                        onClose={() => setShowError(false)}
                        anchorOrigin={{ vertical: "top", horizontal: "center" }}
                    >
                        <Alert severity="error" onClose={() => setShowError(false)}>
                            Something went wrong. Please try again later.
                        </Alert>
                    </Snackbar>
                </Box>
            </Paper>
        </ThemeProvider>
    );
};
 
export default CartNavigation;