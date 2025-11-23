import multer from "multer";

export default function subirFoto() {
    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, "./uploads")  // Guarda en la carpeta uploads
        },
        filename: function (req, file, cb) {
            // Nombre: timestamp + extension original
            const extension = file.originalname.split('.').pop();
            cb(null, Date.now() + '.' + extension);
        }
    });
    
    // Solo acepta imágenes
    const fileFilter = (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Solo se permiten imágenes'), false);
        }
    };
    
    const upload = multer({ 
        storage,
        fileFilter,
        limits: { fileSize: 5 * 1024 * 1024 } 
    }).single('foto'); 
    
    return upload;
}