import mongoose from "mongoose";

const llantaSchema = new mongoose.Schema({
    medida: {
        type: String,         
        required: true         
    },
    marca: {
        type: String,
        required: true
    },
    cantidad: {
        type: Number,           
        required: true,
        min: 0,                
        default: 0             
    },
    precioUnitario: {
        type: Number,
        required: true,
        min: 0                 
    },
    ubicacion: {
        type: String,
        required: false,       
        default: "Sin ubicación"
    }
}, {
    timestamps: true       
});


const Llanta = mongoose.model("Llanta", llantaSchema);

export default Llanta;