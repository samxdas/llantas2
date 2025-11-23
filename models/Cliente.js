import mongoose from "mongoose";

const clienteSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    telefono: {
        type: String,
        required: true
    },
    correo: {
        type: String,
        required: false
    },
    domicilio: {
        type: String,
        required: false
    }
});

export default mongoose.model("Cliente", clienteSchema);