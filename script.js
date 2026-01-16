const fecha = new Date().toLocaleDateString();
document.getElementById("fecha").textContent = "Fecha: " + fecha;

let jugadores = JSON.parse(localStorage.getItem("jugadores")) || [];

function limpiarRut(rut) {
  return rut.replace(/[^0-9kK]/g, "").toUpperCase();
}

function calcularEdad() {
  const nacimiento = document.getElementById("nacimiento").value;
  if (!nacimiento) return;

  const hoy = new Date();
  const nac = new Date(nacimiento);

  let edad = hoy.getFullYear() - nac.getFullYear();
  const m = hoy.getMonth() - nac.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--;

  document.getElementById("edad").value = edad;
}

function obtenerCategoria(edad) {
  if (edad >= 18) return "TodoCompetidor";
  if (edad <= 12) return "Sub12";
  if (edad <= 14) return "Sub14";
  if (edad <= 16) return "Sub16";
  return "Sub18";
}

function agregarJugador() {
  const nombre = document.getElementById("nombre").value;
  const rutInput = document.getElementById("rut").value;
  const rut = limpiarRut(rutInput);
  const edad = parseInt(document.getElementById("edad").value);
  const sexo = document.getElementById("sexo").value;

  if (!nombre || !rut || !edad || !sexo) {
    alert("Completa todos los campos");
    return;
  }

  if (jugadores.some(j => j.rut === rut)) {
    alert("Este RUT ya existe");
    return;
  }

  jugadores.push({
    nombre,
    rut,
    rutMostrar: rutInput,
    edad,
    sexo,
    categoria: obtenerCategoria(edad)
  });

  localStorage.setItem("jugadores", JSON.stringify(jugadores));
  alert("Jugador agregado ✅");
  document.querySelectorAll("input").forEach(i => i.value = "");
}

function calcularPorcentaje(rut) {
  const historial = JSON.parse(localStorage.getItem("historial")) || [];
  let total = 0, presente = 0;

  historial.forEach(h => {
    h.registros.forEach(r => {
      if (r.rut === rut) {
        total++;
        if (r.presente) presente++;
      }
    });
  });

  return total === 0 ? "0%" : Math.round((presente / total) * 100) + "%";
}

function cargarCategoria() {
  const categoria = document.getElementById("categoria").value;
  const lista = document.getElementById("lista");
  lista.innerHTML = "";

  jugadores.filter(j => j.categoria === categoria).forEach((j, i) => {
    lista.innerHTML += `
      <div class="jugador">
        <div>
          <strong>${j.nombre}</strong><br>
          <small>${j.rutMostrar} · ${j.sexo} · ${j.edad} años<br>
          Asistencia: <strong>${calcularPorcentaje(j.rut)}</strong></small>
        </div>
        <button class="btn btn-sm btn-danger" onclick="eliminar(${i})">✕</button>
      </div>
    `;
  });
}

function eliminar(i) {
  jugadores.splice(i, 1);
  localStorage.setItem("jugadores", JSON.stringify(jugadores));
  cargarCategoria();
}

function cargarAsistencia() {
  const categoria = document.getElementById("categoriaAsistencia").value;
  const lista = document.getElementById("listaAsistencia");
  lista.innerHTML = "";

  jugadores.filter(j => j.categoria === categoria).forEach(j => {
    lista.innerHTML += `
      <div class="jugador">
        <label>
          <input type="checkbox" id="a-${j.rut}">
          ${j.nombre}
        </label>
      </div>
    `;
  });
}

function guardarAsistencia() {
  const categoria = document.getElementById("categoriaAsistencia").value;
  const fecha = new Date().toLocaleDateString();

  const registros = jugadores
    .filter(j => j.categoria === categoria)
    .map(j => ({
      rut: j.rut,
      rutMostrar: j.rutMostrar,
      nombre: j.nombre,
      presente: document.getElementById(`a-${j.rut}`)?.checked || false
    }));

  const historial = JSON.parse(localStorage.getItem("historial")) || [];
  historial.push({ fecha, categoria, registros });

  localStorage.setItem("historial", JSON.stringify(historial));
  alert("Asistencia guardada ✅");
}

function exportarExcel() {
  const historial = JSON.parse(localStorage.getItem("historial")) || [];
  if (historial.length === 0) return alert("No hay registros");

  const filas = [];
  historial.forEach(h => {
    h.registros.forEach(r => {
      filas.push({
        Fecha: h.fecha,
        Categoria: h.categoria,
        Nombre: r.nombre,
        RUT: r.rutMostrar,
        Presente: r.presente ? "Sí" : "No"
      });
    });
  });

  const ws = XLSX.utils.json_to_sheet(filas);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Asistencia");
  XLSX.writeFile(wb, "asistencia_voley.xlsx");
}
