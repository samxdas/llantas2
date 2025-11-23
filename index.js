import express from "express"
import session from "express-session"
import path from "path"
import "dotenv/config"
import rutas from "./rutas/rutas.js"
import {conectarBD} from "./bd/bd.js"

async function conecxionBD(){
	await conectarBD()
}

conecxionBD()

const app=express()

// Servir archivos estáticos
app.use("/uploads", express.static(path.join(path.resolve(), "uploads")))
app.use(express.static(path.join(path.resolve(), "public")))  // ← AGREGAR ESTA LÍNEA

app.use(express.urlencoded({extended:true}))
app.use(session({
    secret: process.env.SECRET_SESION,
    name: process.env.NOMBRE_COOKIE,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        path: "/",
        maxAge: 1000 * 60 * 60 * 24
    }
}))

app.use((req, res, next) => {
    res.locals.req = req;
    next();
})

app.set("view engine","ejs")
app.use("/",rutas)

app.use((req, res, next)=>{
	res.status(404).render("404")
})

const PORT=process.env.PORT || 3000
app.listen(3000, function(){
	console.log("SERVIDOR EN http://localhost:"+PORT)
});
