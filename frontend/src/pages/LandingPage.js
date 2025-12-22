import React from 'react';
import { Box, Container, Typography, Button, Grid, Stack } from '@mui/material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { CalendarMonth, Security, Analytics, Group } from '@mui/icons-material';

const LandingPage = () => {
    const navigate = useNavigate();

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.3
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                duration: 0.5,
                ease: "easeOut"
            }
        }
    };

    const features = [
        {
            icon: <CalendarMonth sx={{ fontSize: 40, color: 'primary.main' }} />,
            title: 'Smart Scheduling',
            description: 'Effortlessly manage timelines and schedules with our intuitive drag-and-drop interface.'
        },
        {
            icon: <Group sx={{ fontSize: 40, color: 'secondary.main' }} />,
            title: 'Guest Management',
            description: 'Track RSVPs, dietary restrictions, and seating arrangements in real-time.'
        },
        {
            icon: <Security sx={{ fontSize: 40, color: 'primary.main' }} />,
            title: 'Secure Planning',
            description: 'Your data is encrypted and secure. Control who sees what with granular permissions.'
        },
        {
            icon: <Analytics sx={{ fontSize: 40, color: 'secondary.main' }} />,
            title: 'Budget Tracking',
            description: 'Keep your expenses in check with visual budget tracking and automated reports.'
        }
    ];

    return (
        <Box sx={{ overflowX: 'hidden' }}>
            {/* Animated Background Blob */}
            <div className="animated-bg" />

            {/* Hero Section */}
            <Container maxWidth="lg" sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', pt: 8, pb: 8 }}>
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <Grid container spacing={6} alignItems="center">
                        <Grid item xs={12} md={6}>
                            <motion.div variants={itemVariants}>
                                <Typography
                                    variant="h1"
                                    sx={{
                                        mb: 2,
                                        background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
                                        WebkitBackgroundClip: 'text',
                                        WebkitTextFillColor: 'transparent',
                                        filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.1))'
                                    }}
                                >
                                    Plan Events <br />
                                    <span style={{ color: '#4f46e5', WebkitTextFillColor: '#4f46e5' }}>Limitlessly.</span>
                                </Typography>
                            </motion.div>

                            <motion.div variants={itemVariants}>
                                <Typography variant="h5" color="text.secondary" sx={{ mb: 4, maxWidth: '600px', lineHeight: 1.6 }}>
                                    The all-in-one platform to orchestrate unforgetable experiences.
                                    Streamline venues, vendors, and guests in one beautiful workspace.
                                </Typography>
                            </motion.div>

                            <motion.div variants={itemVariants}>
                                <Stack direction="row" spacing={2}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size="large"
                                        onClick={() => navigate('/register')}
                                        sx={{ px: 4, py: 1.5, fontSize: '1.1rem' }}
                                    >
                                        Get Started Free
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        color="primary"
                                        size="large"
                                        onClick={() => navigate('/login')}
                                        sx={{ px: 4, py: 1.5, fontSize: '1.1rem' }}
                                    >
                                        Sign In
                                    </Button>
                                </Stack>
                            </motion.div>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <motion.div
                                variants={itemVariants}
                                style={{ position: 'relative' }}
                            >
                                {/* Abstract Visual Representation */}
                                <Box
                                    sx={{
                                        position: 'relative',
                                        height: '500px',
                                        width: '100%',
                                        background: 'linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.1) 100%)',
                                        backdropFilter: 'blur(20px)',
                                        borderRadius: '30px',
                                        border: '1px solid rgba(255,255,255,0.5)',
                                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            top: '20%',
                                            right: '-20px',
                                            width: '120px',
                                            height: '120px',
                                            borderRadius: '24px',
                                            background: 'linear-gradient(135deg, #4f46e5 0%, #818cf8 100%)',
                                            boxShadow: '0 20px 25px -5px rgba(79, 70, 229, 0.4)',
                                        }}
                                        component={motion.div}
                                        animate={{ y: [0, -20, 0] }}
                                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                    />
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            bottom: '15%',
                                            left: '-20px',
                                            width: '100px',
                                            height: '100px',
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #d946ef 0%, #f472b6 100%)',
                                            boxShadow: '0 20px 25px -5px rgba(217, 70, 239, 0.4)',
                                        }}
                                        component={motion.div}
                                        animate={{ y: [0, 20, 0] }}
                                        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                                    />
                                    <Typography variant="h3" sx={{ color: 'rgba(30, 41, 59, 0.8)', fontWeight: 800, textAlign: 'center' }}>
                                        Dashboard <br /> Preview
                                    </Typography>
                                </Box>
                            </motion.div>
                        </Grid>
                    </Grid>
                </motion.div>
            </Container>

            {/* Features Section */}
            <Box sx={{ py: 10, background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(10px)' }}>
                <Container maxWidth="lg">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        <Typography variant="h2" align="center" sx={{ mb: 2 }}>
                            Everything you need
                        </Typography>
                        <Typography variant="h5" align="center" color="text.secondary" sx={{ mb: 8, maxWidth: '700px', mx: 'auto' }}>
                            Powerful features packed into a simple, elegant interface designed for modern planners.
                        </Typography>

                        <Grid container spacing={4}>
                            {features.map((feature, index) => (
                                <Grid item xs={12} sm={6} md={3} key={index}>
                                    <motion.div
                                        whileHover={{ scale: 1.05 }}
                                        transition={{ type: "spring", stiffness: 300 }}
                                    >
                                        <Box
                                            className="glass-card"
                                            sx={{
                                                p: 4,
                                                height: '100%',
                                                borderRadius: '24px',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                textAlign: 'center'
                                            }}
                                        >
                                            <Box sx={{ mb: 2, p: 2, borderRadius: '50%', background: 'rgba(255,255,255,0.9)' }}>
                                                {feature.icon}
                                            </Box>
                                            <Typography variant="h5" sx={{ mb: 2, fontWeight: 700 }}>
                                                {feature.title}
                                            </Typography>
                                            <Typography variant="body1" color="text.secondary">
                                                {feature.description}
                                            </Typography>
                                        </Box>
                                    </motion.div>
                                </Grid>
                            ))}
                        </Grid>
                    </motion.div>
                </Container>
            </Box>

            {/* CTA Section */}
            <Container maxWidth="md" sx={{ py: 15, textAlign: 'center' }}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                >
                    <Box
                        sx={{
                            background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                            borderRadius: '40px',
                            p: 8,
                            boxShadow: '0 25px 50px -12px rgba(79, 70, 229, 0.5)',
                            color: 'white'
                        }}
                    >
                        <Typography variant="h2" sx={{ mb: 3, color: 'white' }}>
                            Ready to start planning?
                        </Typography>
                        <Typography variant="h5" sx={{ mb: 5, opacity: 0.9 }}>
                            Join thousands of event planners creating magic every day.
                        </Typography>
                        <Button
                            variant="contained"
                            size="large"
                            sx={{
                                background: 'white',
                                color: '#4f46e5',
                                px: 6,
                                py: 2,
                                fontSize: '1.2rem',
                                '&:hover': {
                                    background: '#f8fafc',
                                }
                            }}
                            onClick={() => navigate('/register')}
                        >
                            Get Started for Free
                        </Button>
                    </Box>
                </motion.div>
            </Container>
        </Box>
    );
};

export default LandingPage;
