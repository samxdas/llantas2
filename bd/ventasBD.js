import Venta from "../models/Venta.js"
import Llanta from "../models/Llanta.js"

async function registrarVenta({cliente_id, nombreCliente, items, total}){
    try{
        // Crear la venta
        const ventaObj = new Venta({
            cliente_id,
            nombreCliente,
            items,
            total
        })
        
        for(let item of items){
            await Llanta.findByIdAndUpdate(
                item.llanta_id,
                { $inc: { cantidad: -item.cantidad } }  
            )
        }
        
        const respuestaMongo = await ventaObj.save()
        console.log("VENTA REGISTRADA Y INVENTARIO ACTUALIZADO")
        return respuestaMongo
    }
    catch(err){
        console.log("ERROR " + err)
        throw err
    }
}

async function mostrarVentas(){
    try{
        const ventasMongo = await Venta.find().sort({ fecha: -1 })
        return ventasMongo
    }
    catch(err){
        console.log("ERROR " + err)
        throw err
    }
}

async function calcularGananciaTotal(){
    try{
        const ventas = await Venta.find()
        let gananciaTotal = 0
        
        ventas.forEach(venta => {
            gananciaTotal += venta.total
        })
        
        return gananciaTotal
    }
    catch(err){
        console.log("ERROR " + err)
        throw err
    }
}

async function limpiarHistorial() {
    try {
        await Venta.deleteMany({});
        console.log("Historial limpiado exitosamente");
    } catch (error) {
        console.log("Error al limpiar historial:", error);
        throw error;
    }
}

export { registrarVenta, mostrarVentas, calcularGananciaTotal, limpiarHistorial };