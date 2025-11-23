import mongoose from "mongoose";

const ventaSchema = new mongoose.Schema({
    fecha: {
        type: Date,
        default: Date.now
    },
    cliente_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Cliente',
        required: true
    },
    nombreCliente: {
        type: String,
        required: true
    },
    items: [{
        llanta_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Llanta'
        },
        medida: String,
        marca: String,
        cantidad: Number,
        precioUnitario: Number,
        subtotal: Number
    }],
    total: {
        type: Number,
        required: true
    }
});

export default mongoose.model("Venta", ventaSchema);