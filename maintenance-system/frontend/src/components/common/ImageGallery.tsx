import { useState } from 'react';
import { 
    Box, 
    ImageList, 
    ImageListItem, 
    Dialog, 
    IconButton,
    Typography,
} from '@mui/material';
import { Close, ChevronLeft, ChevronRight, ZoomIn } from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

interface ImageGalleryProps {
    images: string[];
    title?: string;
}

const ImageGallery = ({ images, title }: ImageGalleryProps) => {
    const [open, setOpen] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);

    if (!images || images.length === 0) {
        return (
            <Box 
                sx={{ 
                    textAlign: 'center', 
                    py: 4, 
                    color: 'text.secondary',
                    bgcolor: '#F3F4F6',
                    borderRadius: '12px',
                }}
            >
                <Typography variant="body2">لا توجد صور</Typography>
            </Box>
        );
    }

    const handleOpen = (index: number) => {
        setCurrentIndex(index);
        setOpen(true);
    };

    const handleNext = () => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
    };

    const handlePrev = () => {
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    return (
        <>
            {title && (
                <Typography variant="subtitle2" fontWeight={600} mb={1.5}>
                    {title}
                </Typography>
            )}
            
            <ImageList cols={images.length >= 3 ? 3 : images.length} gap={12}>
                {images.map((image, index) => (
                    <ImageListItem 
                        key={index}
                        sx={{
                            cursor: 'pointer',
                            borderRadius: '12px',
                            overflow: 'hidden',
                            position: 'relative',
                            '&:hover .overlay': {
                                opacity: 1,
                            },
                        }}
                        onClick={() => handleOpen(index)}
                    >
                        <img
                            src={image}
                            alt={`صورة ${index + 1}`}
                            loading="lazy"
                            style={{
                                borderRadius: '12px',
                                objectFit: 'cover',
                                height: '150px',
                            }}
                        />
                        <Box
                            className="overlay"
                            sx={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                bgcolor: 'rgba(0,0,0,0.5)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                opacity: 0,
                                transition: 'opacity 0.3s',
                                borderRadius: '12px',
                            }}
                        >
                            <ZoomIn sx={{ color: 'white', fontSize: 40 }} />
                        </Box>
                    </ImageListItem>
                ))}
            </ImageList>

            <Dialog
                open={open}
                onClose={() => setOpen(false)}
                maxWidth="lg"
                fullWidth
                PaperProps={{
                    sx: {
                        bgcolor: 'transparent',
                        boxShadow: 'none',
                        overflow: 'hidden',
                    },
                }}
            >
                <Box sx={{ position: 'relative' }}>
                    <IconButton
                        onClick={() => setOpen(false)}
                        sx={{
                            position: 'absolute',
                            top: 16,
                            right: 16,
                            bgcolor: 'rgba(0,0,0,0.7)',
                            color: 'white',
                            zIndex: 1,
                            '&:hover': {
                                bgcolor: 'rgba(0,0,0,0.9)',
                            },
                        }}
                    >
                        <Close />
                    </IconButton>

                    {images.length > 1 && (
                        <>
                            <IconButton
                                onClick={handlePrev}
                                sx={{
                                    position: 'absolute',
                                    left: 16,
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    bgcolor: 'rgba(0,0,0,0.7)',
                                    color: 'white',
                                    zIndex: 1,
                                    '&:hover': {
                                        bgcolor: 'rgba(0,0,0,0.9)',
                                    },
                                }}
                            >
                                <ChevronRight />
                            </IconButton>

                            <IconButton
                                onClick={handleNext}
                                sx={{
                                    position: 'absolute',
                                    right: 16,
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    bgcolor: 'rgba(0,0,0,0.7)',
                                    color: 'white',
                                    zIndex: 1,
                                    '&:hover': {
                                        bgcolor: 'rgba(0,0,0,0.9)',
                                    },
                                }}
                            >
                                <ChevronLeft />
                            </IconButton>
                        </>
                    )}

                    <AnimatePresence mode="wait">
                        <motion.img
                            key={currentIndex}
                            src={images[currentIndex]}
                            alt={`صورة ${currentIndex + 1}`}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.3 }}
                            style={{
                                width: '100%',
                                maxHeight: '80vh',
                                objectFit: 'contain',
                                borderRadius: '16px',
                            }}
                        />
                    </AnimatePresence>

                    {images.length > 1 && (
                        <Box
                            sx={{
                                position: 'absolute',
                                bottom: 16,
                                left: '50%',
                                transform: 'translateX(-50%)',
                                bgcolor: 'rgba(0,0,0,0.7)',
                                color: 'white',
                                px: 2,
                                py: 1,
                                borderRadius: '20px',
                                zIndex: 1,
                            }}
                        >
                            <Typography variant="body2">
                                {currentIndex + 1} / {images.length}
                            </Typography>
                        </Box>
                    )}
                </Box>
            </Dialog>
        </>
    );
};

export default ImageGallery;
