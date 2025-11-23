import Cliente from "../models/Cliente.js"

export async function clienteNuevo({nombre, telefono, correo, domicilio}){
    try{
        const clienteObj = new Cliente({nombre, telefono, correo, domicilio})
        console.log("--------------")
        console.log(clienteObj)
        console.log("--------------")
        const respuestaMongo = await clienteObj.save()
        console.log("EL CLIENTE SE GUARDO EN MONGO")
        return respuestaMongo
    }
    catch(err){
        console.log("ERROR " + err)
        throw err
    }
}

export async function mostrarClientes(){
    try{
        const clientesMongo = await Cliente.find()
        return clientesMongo
    }
    catch(err){
        console.log("ERROR " + err)
        throw err
    }
}

export async function buscarClienteId(id){
    const clienteMongo = await Cliente.findById(id)
    return clienteMongo
}

export async function editarCliente({id, nombre, telefono, correo, domicilio}){
    const respuesta = await Cliente.findByIdAndUpdate(id, {nombre, telefono, correo, domicilio})
    return respuesta
}

export async function borrarCliente(id){
    const respuesta = await Cliente.findByIdAndDelete(id)
    return respuesta
}