import Llanta from "../models/Llanta.js"

// CREAR NUEVA LLANTA
export async function llantaNueva({medida, marca, cantidad, precioUnitario, ubicacion}){
    try{
        // Creamos un objeto con los datos de la llanta
        const llantaObj = new Llanta({
            medida, 
            marca, 
            cantidad, 
            precioUnitario, 
            ubicacion
        })
        
        console.log("--------------")
        console.log("Nueva llanta a guardar:")
        console.log(llantaObj)
        console.log("--------------")
        
        // Guardamos en MongoDB
        const respuestaMongo = await llantaObj.save()
        console.log(" LA LLANTA SE GUARDÓ EN MONGO")
        return respuestaMongo
    }
    catch(err){
        console.log(" ERROR al guardar llanta: " + err)
        throw err
    }
}

// MOSTRAR TODAS LAS LLANTAS
export async function mostrarLlantas(){
    try{
        // find() sin parámetros trae TODOS los documentos
        const llantasMongo = await Llanta.find()
        console.log(` Se encontraron ${llantasMongo.length} llantas`)
        return llantasMongo
    }
    catch(err){
        console.log("ERROR al mostrar llantas: " + err)
        throw err
    }
}

// BUSCAR LLANTAS POR MARCA
export async function buscarPorMarca(marca){
    try{
        // Busca todas las llantas que coincidan con la marca
        const llantasMongo = await Llanta.find({marca})
        console.log(` Se encontraron ${llantasMongo.length} llantas de marca: ${marca}`)
        return llantasMongo
    }
    catch(err){
        console.log(" ERROR al buscar por marca: " + err)
        throw err
    }
}

// BUSCAR UNA LLANTA POR ID
export async function buscarId(id){
    try{
        // Busca UNA llanta por su _id único
        const llantaMongo = await Llanta.findById(id)
        if(llantaMongo){
            console.log(` Llanta encontrada: ${llantaMongo.marca} ${llantaMongo.medida}`)
        } else {
            console.log(` No se encontró llanta con ID: ${id}`)
        }
        return llantaMongo
    }
    catch(err){
        console.log(" ERROR al buscar por ID: " + err)
        throw err
    }
}

// EDITAR LLANTA
export async function editarLlanta({id, medida, marca, cantidad, precioUnitario, ubicacion}){
    try{
        // Actualiza la llanta con el id especificado
        const respuesta = await Llanta.findByIdAndUpdate(
            id, 
            {medida, marca, cantidad, precioUnitario, ubicacion}
        )
        console.log(`Llanta actualizada: ${marca} ${medida}`)
        return respuesta
    }
    catch(err){
        console.log("ERROR al editar llanta: " + err)
        throw err
    }
}

// BORRAR LLANTA
export async function borrarLlanta(id){
    try{
        // Elimina la llanta con el id especificado
        const respuesta = await Llanta.findByIdAndDelete(id)
        if(respuesta){
            console.log(` Llanta eliminada: ${respuesta.marca} ${respuesta.medida}`)
        }
        return respuesta
    }
    catch(err){
        console.log(" ERROR al borrar llanta: " + err)
        throw err
    }
}

//BUSCAR LLANTAS
export async function buscarLlantas(termino){
    try{
        // Busca en marca, medida y ubicación (sin importar mayúsculas/minúsculas)
        const llantasMongo = await Llanta.find({
            $or: [
                { marca: { $regex: termino, $options: 'i' } },
                { medida: { $regex: termino, $options: 'i' } },
                { ubicacion: { $regex: termino, $options: 'i' } }
            ]
        })
        console.log(` Se encontraron ${llantasMongo.length} resultados para: "${termino}"`)
        return llantasMongo
    }
    catch(err){
        console.log(" ERROR al buscar llantas: " + err)
        throw err
    }
}