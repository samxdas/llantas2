import { Router } from "express";
import Llanta from "../models/Llanta.js";
import { llantaNueva, mostrarLlantas, buscarPorMarca,
     buscarId, editarLlanta, borrarLlanta, buscarLlantas }
      from "../bd/llantasBD.js";
import { clienteNuevo, mostrarClientes, 
    buscarClienteId, editarCliente, 
    borrarCliente } from "../bd/clientesBD.js";
import { registrarVenta, mostrarVentas, calcularGananciaTotal, limpiarHistorial } from "../bd/ventasBD.js";
import { crearUsuario, buscarPorUsuario, verificarPassword, buscarUsuarioPorId, editarPerfil, borrarUsuario, borrarFotoAnterior } from "../bd/usuariosBD.js";
import subirFoto from "../middlewares/subirFoto.js";

const router = Router();

// ============= MIDDLEWARES DE AUTENTICACIÓN =============

// Verificar si hay sesión activa
function verificarSesion(req, res, next) {
    if (req.session.usuario) {
        next();
    } else {
        res.redirect("/login");
    }
}

// Verificar si es administrador
function verificarAdmin(req, res, next) {
    if (req.session.usuario && req.session.usuario.rol === "admin") {
        next();
    } else {
        res.send(" Acceso denegado. Solo administradores.");
    }
}

// ============= RUTAS DE AUTENTICACIÓN =============

// Mostrar formulario de login
router.get("/login", (req, res) => {
    res.render("login", { error: null });
});

// Procesar login
router.post("/login", async (req, res) => {
    const { usuario, password } = req.body;
    
    const usuarioEncontrado = await buscarPorUsuario(usuario);
    
    if (!usuarioEncontrado) {
        return res.render("login", { error: "Usuario no encontrado" });
    }
    
    const passwordCorrecta = await verificarPassword(password, usuarioEncontrado.password);
    
    if (!passwordCorrecta) {
        return res.render("login", { error: "Contraseña incorrecta" });
    }
    
    // Guardar datos en sesión
    req.session.usuario = {
        id: usuarioEncontrado._id,
        nombre: usuarioEncontrado.nombre,
        usuario: usuarioEncontrado.usuario,
        rol: usuarioEncontrado.rol
    };
    
    res.redirect("/");
});

// Mostrar formulario de registro
router.get("/registro", (req, res) => {
    res.render("registro");
});

// Procesar registro
router.post("/registro", async (req, res) => {
    await crearUsuario(req.body);
    res.redirect("/login");
});

// Cerrar sesión
router.get("/cerrarSesion", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.send("Error al cerrar sesión");
        }
        res.clearCookie(process.env.NOMBRE_COOKIE, { path: "/" });
        res.redirect("/login");
    });
});

// ============= RUTAS DE LLANTAS (REQUIEREN SESIÓN) =============

router.get("/", verificarSesion, async (req, res) => {
    const llantasMongo = await mostrarLlantas();
    res.render("index", { 
        llantasMongo, 
        todasLasLlantas: llantasMongo,
        termino: "", 
        filtros: null 
    });
});

router.post("/buscar", verificarSesion, async (req, res) => {
    const termino = req.body.buscar || "";
    
    if (termino.trim() === "") {
        return res.redirect("/");
    }
    
    const llantasMongo = await buscarLlantas(termino);
    const todasLasLlantas = await mostrarLlantas();
    
    res.render("index", { 
        llantasMongo, 
        todasLasLlantas,
        termino, 
        filtros: null 
    });
});

// RUTA DE FILTROS
router.post("/filtrar", verificarSesion, async (req, res) => {
    const { marca, medida } = req.body;
    
    // Construir filtro dinámico
    let filtro = {};
    if (marca) filtro.marca = marca;
    if (medida) filtro.medida = medida;
    
    // Buscar con filtros
    const llantasMongo = await Llanta.find(filtro);
    
    // Obtener TODAS las llantas para llenar los selects
    const todasLasLlantas = await mostrarLlantas();
    
    res.render("index", { 
        llantasMongo, 
        todasLasLlantas,
        termino: "", 
        filtros: { marca, medida }
    });
});

// Solo administradores pueden agregar llantas
router.get("/nuevaLlanta", verificarAdmin, (req, res) => {
    res.render("nuevaLlanta");
});

router.post("/nuevaLlanta", verificarAdmin, async (req, res) => {
    await llantaNueva(req.body);
    res.redirect("/");
});

// Solo administradores pueden editar llantas
router.get("/editarLlanta/:id", verificarAdmin, async (req, res) => {
    const id = req.params.id;
    const llantaMongo = await buscarId(id);
    res.render("editarLlanta", { llantaMongo });
});

router.post("/editarLlanta", verificarAdmin, async (req, res) => {
    await editarLlanta(req.body);
    res.redirect("/");
});

// Solo administradores pueden borrar llantas
router.get("/borrarLlanta/:id", verificarAdmin, async (req, res) => {
    const id = req.params.id;
    await borrarLlanta(id);
    res.redirect("/");
});

// ============= RUTAS DE CLIENTES (SOLO ADMIN) =============

router.get("/clientes", verificarAdmin, async (req, res) => {
    const clientesMongo = await mostrarClientes();
    res.render("mostrarClientes", { clientesMongo });
});

router.get("/nuevoCliente", verificarAdmin, (req, res) => {
    res.render("nuevoCliente");
});

router.post("/nuevoCliente", verificarAdmin, async (req, res) => {
    await clienteNuevo(req.body);
    res.redirect("/clientes");
});

router.get("/editarCliente/:id", verificarAdmin, async (req, res) => {
    const id = req.params.id;
    const clienteMongo = await buscarClienteId(id);
    res.render("editarCliente", { clienteMongo });
});

router.post("/editarCliente", verificarAdmin, async (req, res) => {
    await editarCliente(req.body);
    res.redirect("/clientes");
});

router.get("/borrarCliente/:id", verificarAdmin, async (req, res) => {
    const id = req.params.id;
    await borrarCliente(id);
    res.redirect("/clientes");
});

// ============= RUTAS DE VENTAS (SOLO ADMIN) =============

router.get("/hacerVenta", verificarAdmin, async (req, res) => {
    const clientesMongo = await mostrarClientes();
    const llantasMongo = await mostrarLlantas();
    res.render("hacerVenta", { clientesMongo, llantasMongo });
});

router.post("/registrarVenta", verificarAdmin, async (req, res) => {
    const { cliente_id, llanta_id, cantidad, total } = req.body;
    
    const cliente = await buscarClienteId(cliente_id);
    
    const items = [];
    for(let i = 0; i < llanta_id.length; i++) {
        const llanta = await buscarId(llanta_id[i]);
        items.push({
            llanta_id: llanta_id[i],
            medida: llanta.medida,
            marca: llanta.marca,
            cantidad: parseInt(cantidad[i]),
            precioUnitario: llanta.precioUnitario,
            subtotal: llanta.precioUnitario * parseInt(cantidad[i])
        });
    }
    
    await registrarVenta({
        cliente_id,
        nombreCliente: cliente.nombre,
        items,
        total: parseFloat(total)
    });
    
    res.redirect("/historial");
});

router.get("/historial", verificarAdmin, async (req, res) => {
    const ventasMongo = await mostrarVentas();
    
    let gananciaTotal = 0;
    ventasMongo.forEach(venta => {
        gananciaTotal += venta.total;
    });
    
    res.render("historial", { ventasMongo, gananciaTotal });
});

router.get("/limpiarHistorial", verificarAdmin, async (req, res) => {
    await limpiarHistorial();
    res.redirect("/historial");
});

// ============= RUTAS DE PERFIL (REQUIEREN SESIÓN) =============

// Ver mi perfil
router.get("/miPerfil", verificarSesion, async (req, res) => {
    const usuario = await buscarUsuarioPorId(req.session.usuario.id);
    res.render("miPerfil", { usuario });
});

// Mostrar formulario de editar perfil
router.get("/editarPerfil", verificarSesion, async (req, res) => {
    const usuario = await buscarUsuarioPorId(req.session.usuario.id);
    res.render("editarPerfil", { usuario });
});

// Procesar edición de perfil
router.post("/editarPerfil", verificarSesion, subirFoto(), async (req, res) => {
    console.log(" Archivo recibido:", req.file);
    console.log(" Body recibido:", req.body);
    
    const datosActualizar = {
        id: req.body.id,
        nombre: req.body.nombre,
        usuario: req.body.usuario,
        password: req.body.password
    };
    
    // Si subió nueva foto
    if (req.file) {
        console.log(" Foto detectada:", req.file.filename);
        datosActualizar.foto = req.file.filename;
        
        // Borrar foto anterior si existe
        if (req.body.fotoAnterior) {
            console.log(" Borrando foto anterior:", req.body.fotoAnterior);
            borrarFotoAnterior(req.body.fotoAnterior);
        }
    } else {
        console.log(" No se detectó foto");
    }
    
    console.log(" Datos a guardar:", datosActualizar);
    
    await editarPerfil(datosActualizar);
    
    console.log(" Perfil actualizado en BD");
    
    req.session.usuario.nombre = datosActualizar.nombre;
    req.session.usuario.usuario = datosActualizar.usuario;
    await new Promise(resolve => setTimeout(resolve, 100));
    
    res.redirect("/miPerfil");
});

// Eliminar cuenta
router.get("/eliminarCuenta", verificarSesion, async (req, res) => {
    const usuarioId = req.session.usuario.id;
    
    // Si es admin, no permitir eliminación
    if (req.session.usuario.rol === "admin") {
        return res.send(" No puedes eliminar la cuenta de administrador. Es la única cuenta admin del sistema.");
    }
    
    // Borrar usuario (incluye foto)
    await borrarUsuario(usuarioId);
    
    // Destruir sesión
    req.session.destroy((err) => {
        if (err) {
            return res.send("Error al cerrar sesión");
        }
        res.clearCookie(process.env.NOMBRE_COOKIE, { path: "/" });
        res.redirect("/login");
    });
});

export default router;