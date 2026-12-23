// ======================================
// GALLETAS DOÑA MARY
// SISTEMA DE ADMINISTRACIÓN
// ======================================


// BASE DE DATOS LOCAL

function cargarDatos(clave) {
    try {
        return JSON.parse(localStorage.getItem(clave) || "[]");
    } catch (error) {
        console.error("Error al cargar:", clave, error);
        return [];
    }
}

let ingredientes = cargarDatos("ingredientes");
let pedidos = cargarDatos("pedidos");
let produccion = cargarDatos("produccion");


// FORMATO DE DINERO COLOMBIANO

function dinero(valor) {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    }).format(valor || 0);
}


// CONVERTIR PESOS A NÚMEROS

function convertirPesos(valor) {
    const texto = String(valor).trim();

    if (!texto) return NaN;

    return Number(texto.replace(/\D/g, ""));
}


// FECHA ACTUAL

function fechaActual() {
    return new Date().toLocaleDateString("es-CO");
}


// GUARDAR INFORMACIÓN

function guardarDatos() {
    localStorage.setItem("ingredientes", JSON.stringify(ingredientes));
    localStorage.setItem("pedidos", JSON.stringify(pedidos));
    localStorage.setItem("produccion", JSON.stringify(produccion));
}


// CAMBIAR ENTRE SECCIONES

document.querySelectorAll("[data-seccion]").forEach(boton => {

    boton.addEventListener("click", () => {

        const destino = boton.dataset.seccion;

        document.querySelectorAll(".seccion").forEach(seccion => {
            seccion.classList.remove("activa");
        });

        const seccionDestino = document.getElementById(destino);

        if (seccionDestino) {
            seccionDestino.classList.add("activa");
        }

        actualizarTodo();
    });

});


// REGISTRAR INGREDIENTES

document.getElementById("formIngrediente")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const nombre = document.getElementById("nombreIngrediente").value.trim();

    const cantidad = Number(
        document.getElementById("cantidadIngrediente").value
    );

    const unidad = document.getElementById("unidadIngrediente").value.trim();

    const precio = convertirPesos(
        document.getElementById("precioIngrediente").value
    );

    if (
        !nombre ||
        !unidad ||
        !Number.isFinite(cantidad) ||
        cantidad <= 0 ||
        !Number.isFinite(precio) ||
        precio < 0
    ) {
        alert("Verifica los datos del ingrediente.");
        return;
    }

    ingredientes.push({
        id: Date.now(),
        nombre,
        cantidad,
        unidad,
        precio
    });

    guardarDatos();

    this.reset();

    actualizarTodo();

    alert("Ingrediente registrado correctamente.");
});


// REGISTRAR PEDIDOS

document.getElementById("formPedido")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const cliente = document.getElementById("nombreCliente").value.trim();

    const cantidad = Number(
        document.getElementById("cantidadGalletas").value
    );

    const precio = convertirPesos(
        document.getElementById("precioUnidad").value
    );

    if (
        !cliente ||
        !Number.isInteger(cantidad) ||
        cantidad <= 0 ||
        !Number.isFinite(precio) ||
        precio < 0
    ) {
        alert("Verifica los datos del pedido.");
        return;
    }

    pedidos.push({
        id: Date.now(),
        fecha: fechaActual(),
        cliente,
        cantidad,
        precio,
        total: cantidad * precio,
        vendido: false
    });

    guardarDatos();

    this.reset();

    actualizarTodo();

    alert("Pedido registrado correctamente.");
});


// REGISTRAR PRODUCCIÓN

document.getElementById("formProduccion")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const cantidad = Number(
        document.getElementById("cantidadProduccion").value
    );

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
        alert("Ingresa una cantidad válida.");
        return;
    }

    produccion.push({
        id: Date.now(),
        fecha: fechaActual(),
        cantidad
    });

    guardarDatos();

    this.reset();

    actualizarTodo();

    alert("Producción registrada correctamente.");
});


// ACCIONES DE LAS TABLAS

document.addEventListener("click", function(event) {

    const boton = event.target.closest("[data-accion]");

    if (!boton) return;

    const accion = boton.dataset.accion;
    const id = Number(boton.dataset.id);


    // ELIMINAR INGREDIENTE

    if (accion === "eliminar-ingrediente") {

        if (confirm("¿Deseas eliminar este ingrediente?")) {

            ingredientes = ingredientes.filter(
                item => Number(item.id) !== id
            );

        } else {
            return;
        }
    }


    // ELIMINAR PEDIDO

    if (accion === "eliminar-pedido") {

        if (confirm("¿Deseas eliminar este pedido?")) {

            pedidos = pedidos.filter(
                item => Number(item.id) !== id
            );

        } else {
            return;
        }
    }


    // MARCAR PEDIDO COMO VENDIDO

    if (accion === "vender-pedido") {

        const pedido = pedidos.find(
            item => Number(item.id) === id
        );

        const disponibles = totalProducido() - totalVendido();

        if (!pedido || pedido.vendido) return;

        if (pedido.cantidad > disponibles) {

            alert(
                "No hay suficientes galletas disponibles. " +
                "Registra más producción."
            );

            return;
        }

        pedido.vendido = true;

        alert("Pedido marcado como vendido.");
    }


    // ELIMINAR REGISTRO DE PRODUCCIÓN

    if (accion === "eliminar-produccion") {

        const produccionEliminar = produccion.find(
            item => Number(item.id) === id
        );

        if (!produccionEliminar) return;

        if (
            produccionEliminar.cantidad <
            galletasComprometidas()
        ) {
            alert(
                "No puedes eliminar esta producción porque " +
                "hay pedidos vendidos que dependen de ella."
            );

            return;
        }

        if (confirm("¿Deseas eliminar este registro de producción?")) {

            produccion = produccion.filter(
                item => Number(item.id) !== id
            );

        } else {
            return;
        }
    }


    guardarDatos();

    actualizarTodo();

});


// CÁLCULOS GENERALES


// TOTAL DE INGREDIENTES

function totalIngredientes() {

    return ingredientes.reduce(
        (suma, item) => suma + Number(item.precio || 0),
        0
    );
}


// TOTAL PRODUCIDO

function totalProducido() {

    return produccion.reduce(
        (suma, item) => suma + Number(item.cantidad || 0),
        0
    );
}


// TOTAL VENDIDO

function totalVendido() {

    return pedidos
        .filter(pedido => pedido.vendido)
        .reduce(
            (suma, pedido) => suma + Number(pedido.cantidad || 0),
            0
        );
}


// GALLETAS COMPROMETIDAS EN PEDIDOS VENDIDOS

function galletasComprometidas() {
    return totalVendido();
}


// TOTAL DE VENTAS

function totalVentas() {

    return pedidos
        .filter(pedido => pedido.vendido)
        .reduce(
            (suma, pedido) => suma + Number(pedido.total || 0),
            0
        );
}


// GANANCIA

function ganancia() {

    return totalVentas() - totalIngredientes();
}


// MOSTRAR INGREDIENTES

function mostrarIngredientes() {

    const tabla = document.getElementById("tablaIngredientes");

    tabla.innerHTML = "";

    ingredientes.forEach(item => {

        tabla.innerHTML += `
            <tr>
                <td>${escapar(item.nombre)}</td>

                <td>${Number(item.cantidad)}</td>

                <td>${escapar(item.unidad)}</td>

                <td>${dinero(item.precio)}</td>

                <td>
                    <button
                        data-accion="eliminar-ingrediente"
                        data-id="${item.id}">
                        Eliminar
                    </button>
                </td>
            </tr>
        `;

    });

    document.getElementById("totalIngredientes").textContent =
        dinero(totalIngredientes());
}


// MOSTRAR PEDIDOS

function mostrarPedidos() {

    const tabla = document.getElementById("tablaPedidos");

    tabla.innerHTML = "";

    pedidos.forEach(pedido => {

        tabla.innerHTML += `
            <tr>

                <td>${escapar(pedido.fecha || "Sin fecha")}</td>

                <td>${escapar(pedido.cliente)}</td>

                <td>${Number(pedido.cantidad)}</td>

                <td>${dinero(pedido.precio)}</td>

                <td>${dinero(pedido.total)}</td>

                <td>
                    ${pedido.vendido ? "Vendido" : "Pendiente"}
                </td>

                <td>

                    ${pedido.vendido ? "" : `
                        <button
                            data-accion="vender-pedido"
                            data-id="${pedido.id}">
                            Marcar vendido
                        </button>
                    `}

                    <button
                        data-accion="eliminar-pedido"
                        data-id="${pedido.id}">
                        Eliminar
                    </button>

                </td>

            </tr>
        `;

    });

    const suma = pedidos.reduce(
        (total, pedido) => total + Number(pedido.total || 0),
        0
    );

    document.getElementById("totalPedidos").textContent =
        dinero(suma);
}


// MOSTRAR PRODUCCIÓN

function mostrarProduccion() {

    document.getElementById("totalProducido").textContent =
        totalProducido() + " galletas";

    document.getElementById("totalVendido").textContent =
        totalVendido() + " galletas";

    document.getElementById("totalDisponible").textContent =
        (totalProducido() - totalVendido()) + " galletas";


    const tabla = document.getElementById("tablaProduccion");

    tabla.innerHTML = "";

    produccion.forEach(item => {

        tabla.innerHTML += `
            <tr>

                <td>${escapar(item.fecha || "Registro anterior")}</td>

                <td>${Number(item.cantidad)}</td>

                <td>
                    <button
                        data-accion="eliminar-produccion"
                        data-id="${item.id}">
                        Eliminar
                    </button>
                </td>

            </tr>
        `;

    });

}


// MOSTRAR GANANCIAS

function mostrarGanancias() {

    document.getElementById("gananciaGastos").textContent =
        dinero(totalIngredientes());

    document.getElementById("gananciaVentas").textContent =
        dinero(totalVentas());

    document.getElementById("gananciaFinal").textContent =
        dinero(ganancia());

}


// MOSTRAR HISTORIAL

function mostrarHistorial() {

    const tabla = document.getElementById("tablaHistorial");

    tabla.innerHTML = "";

    pedidos.forEach(pedido => {

        tabla.innerHTML += `
            <tr>

                <td>${escapar(pedido.fecha || "Sin fecha")}</td>

                <td>${escapar(pedido.cliente)}</td>

                <td>${Number(pedido.cantidad)}</td>

                <td>${dinero(pedido.total)}</td>

                <td>
                    ${pedido.vendido ? "Vendido" : "Pendiente"}
                </td>

            </tr>
        `;

    });

}


// MOSTRAR REPORTES

function mostrarReportes() {

    document.getElementById("reportePedidos").textContent =
        pedidos.length;

    document.getElementById("reporteGalletas").textContent =
        totalVendido();

    document.getElementById("reporteIngresos").textContent =
        dinero(totalVentas());

    document.getElementById("reporteGanancia").textContent =
        dinero(ganancia());

}


// ACTUALIZAR TODA LA APLICACIÓN

function actualizarTodo() {

    document.getElementById("resumenGastos").textContent =
        dinero(totalIngredientes());

    document.getElementById("resumenVentas").textContent =
        dinero(totalVentas());

    document.getElementById("resumenGanancia").textContent =
        dinero(ganancia());

    document.getElementById("resumenProduccion").textContent =
        totalProducido();

    mostrarIngredientes();

    mostrarPedidos();

    mostrarProduccion();

    mostrarGanancias();

    mostrarHistorial();

    mostrarReportes();

}


// PROTEGER LOS TEXTOS INGRESADOS

function escapar(texto) {

    return String(texto).replace(/[&<>"']/g, caracter => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    })[caracter]);

}


// INICIAR APLICACIÓN

actualizarTodo();

console.log("Galletas Doña Mary está funcionando 🍪");