document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("inputExpresion");
  const btnGenerar = document.getElementById("btnGenerar");
  const btnLimpiar = document.getElementById("btnLimpiar");
  const output = document.getElementById("output");
  const historial = document.getElementById("historial");
  const modo = document.getElementById("modo");

  // arreglo para guardar el historial de operaciones realizadas
  const historialOperaciones = [];

  btnGenerar.addEventListener("click", () => {
    const expresion = input.value.trim();
    if (!expresion) {
      output.textContent = "⚠️ Ingresa una expresión.";
      return;
    }

    const tokens = expresion.match(/[A-Za-z0-9]+|[\+\-\*\/\(\)]/g);
    const pilaOperandos = [];
    const pilaOperadores = [];
    const cuadruplos = [];
    const triplos = [];
    let tempCount = 1;
    let triploCount = 1;

    const prioridad = (op) => {
      if (op === '+' || op === '-') return 1;
      if (op === '*' || op === '/') return 2;
      return 0;
    };

    const generarCuadruplo = () => {
      const op = pilaOperadores.pop();
      const der = pilaOperandos.pop();
      const izq = pilaOperandos.pop();
      const temp = "t" + tempCount++;
      cuadruplos.push({ op, izq, der, res: temp });
      triplos.push({ num: triploCount++, op, arg1: izq, arg2: der });
      pilaOperandos.push(temp);
    };

    // algoritmo tipo Shunting Yard
    for (const token of tokens) {
      if (/^[A-Za-z0-9]+$/.test(token)) {
        pilaOperandos.push(token);
      } else if (token === '(') {
        pilaOperadores.push(token);
      } else if (token === ')') {
        while (pilaOperadores.length && pilaOperadores[pilaOperadores.length - 1] !== '(') {
          generarCuadruplo();
        }
        pilaOperadores.pop();
      } else if (/[\+\-\*\/]/.test(token)) {
        while (
          pilaOperadores.length &&
          prioridad(pilaOperadores[pilaOperadores.length - 1]) >= prioridad(token)
        ) {
          generarCuadruplo();
        }
        pilaOperadores.push(token);
      }
    }

    while (pilaOperadores.length) generarCuadruplo();

    // generar salida según tipo seleccionado
    let salida = "";

    if (modo.value === "cuadruplos" || modo.value === "ambos") {
      salida += "=== Cuádruplos ===\n\n";
      cuadruplos.forEach((c, i) => {
        salida += `${i + 1}. ( ${c.op}, ${c.izq}, ${c.der}, ${c.res} )\n`;
      });
      salida += "\n";
    }

    if (modo.value === "triplos" || modo.value === "ambos") {
      salida += "=== Triplos ===\n\n";
      triplos.forEach((t) => {
        salida += `${t.num}. ( ${t.op}, ${t.arg1}, ${t.arg2} )\n`;
      });
      salida += "\n";
    }

    // intentar calcular resultado numérico si no hay variables
    let resultadoFinal;
    try {
      if (!/[a-zA-Z]/.test(expresion)) {
        resultadoFinal = eval(expresion);
      }
    } catch (e) {
      resultadoFinal = "No se pudo evaluar.";
    }

    salida += "Resultado final en: " + pilaOperandos[0] + "\n";
    if (resultadoFinal !== undefined) salida += "Valor numérico: " + resultadoFinal;

    // mostrar resultado actual
    output.textContent = salida;

    // agregar al historial
    historialOperaciones.push({
      expresion,
      modo: modo.value,
      salida,
    });

    actualizarHistorial();
  });

  // limpiar expresión y resultado actual (NO historial)
  btnLimpiar.addEventListener("click", () => {
    input.value = "";
    output.textContent = "";
  });

  // mostrar historial acumulado
  function actualizarHistorial() {
    let texto = "";
    historialOperaciones.forEach((item, i) => {
      texto += `Operación #${i + 1}\n`;
      texto += `Expresión: ${item.expresion}\n`;
      texto += `Modo: ${item.modo}\n`;
      texto += item.salida + "\n";
      texto += "------------------------------------\n";
    });
    historial.textContent = texto;
  }
});
