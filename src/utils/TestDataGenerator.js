/**
 * Generador de datos de prueba para el Motor de Fórmulas
 * Este script crea un conjunto de 140 ejemplos de variables y fórmulas
 * para probar el rendimiento del motor con grandes conjuntos de datos.
 */

// Función para generar datos de prueba y cargarlos en el motor de fórmulas
function generateTestData() {
  // Variables que generaremos
  const baseVariables = [];
  // Fórmulas que generaremos
  const baseFormulas = [];

  // 1. Generar variables base (50 variables con diferentes tipos de valores)
  for (let i = 1; i <= 10; i++) {
    // Alternamos entre diferentes tipos de valores para variedad
    let valor;

    if (i % 5 === 0) {
      // Valor grande
      valor = i * 1000;
    } else if (i % 3 === 0) {
      // Valor decimal
      valor = i + i / 10;
    } else {
      // Valor simple
      valor = i;
    }

    // Alternamos entre nombres de variables para tener variedad
    let nombre;
    if (i <= 10) {
      nombre = `param${i}`;
    } else if (i <= 20) {
      nombre = `var${i}`;
    } else if (i <= 30) {
      nombre = `x${i}`;
    } else if (i <= 40) {
      nombre = `input${i}`;
    } else {
      nombre = `base${i}`;
    }

    baseVariables.push({
      nombre,
      valor,
      tipo: "numero",
      editable: true,
    });
  }

  // 2. Generar fórmulas simples que usan 1-2 variables (30 fórmulas)
  for (let i = 1; i <= 30; i++) {
    // Escoge variables aleatorias para usar en la fórmula
    const randomIndex1 = Math.floor(Math.random() * baseVariables.length);
    let randomIndex2;
    do {
      randomIndex2 = Math.floor(Math.random() * baseVariables.length);
    } while (randomIndex2 === randomIndex1);

    const var1 = baseVariables[randomIndex1].nombre;
    const var2 = baseVariables[randomIndex2].nombre;

    // Escoge una operación aleatoria
    const operations = ["+", "-", "*", "/", "^"];
    const operation = operations[Math.floor(Math.random() * operations.length)];

    const formula = `${var1} ${operation} ${var2}`;

    baseFormulas.push({
      variable: `simple_result${i}`,
      formula,
      dependencias: [var1, var2],
    });
  }

  // 3. Generar fórmulas que usan funciones matemáticas (30 fórmulas)
  const mathFunctions = ["sin", "cos", "tan", "abs", "sqrt", "log10", "exp"];

  for (let i = 1; i <= 30; i++) {
    // Escoge variable aleatoria
    const randomIndex = Math.floor(Math.random() * baseVariables.length);
    const varName = baseVariables[randomIndex].nombre;

    // Escoge función aleatoria
    const func =
      mathFunctions[Math.floor(Math.random() * mathFunctions.length)];

    const formula = `${func}(${varName})`;

    baseFormulas.push({
      variable: `math_result${i}`,
      formula,
      dependencias: [varName],
    });
  }

  // 4. Generar fórmulas complejas que usan múltiples variables y operaciones (30 fórmulas)
  for (let i = 1; i <= 30; i++) {
    // Escoge 3-5 variables aleatorias
    const numVars = 3 + Math.floor(Math.random() * 3); // 3 a 5 variables
    const selectedVars = [];
    const uniqueIndices = new Set();

    while (selectedVars.length < numVars) {
      const randomIndex = Math.floor(Math.random() * baseVariables.length);
      if (!uniqueIndices.has(randomIndex)) {
        uniqueIndices.add(randomIndex);
        selectedVars.push(baseVariables[randomIndex].nombre);
      }
    }

    // Crea una fórmula compleja con múltiples operaciones y paréntesis
    let formula = `(${selectedVars[0]} + ${selectedVars[1]}) * (${selectedVars[2]}`;

    if (selectedVars.length > 3) {
      formula += ` - ${selectedVars[3]}`;
    }

    if (selectedVars.length > 4) {
      formula += ` / ${selectedVars[4]}`;
    }

    formula += ")";

    baseFormulas.push({
      variable: `complex_result${i}`,
      formula,
      dependencias: selectedVars,
    });
  }

  // 5. Generar fórmulas encadenadas que dependen de otras fórmulas (30 fórmulas)
  for (let i = 1; i <= 30; i++) {
    // Escoger una fórmula aleatoria entre las ya creadas
    const randomFormulaIndex = Math.floor(Math.random() * baseFormulas.length);
    const dependOnFormula = baseFormulas[randomFormulaIndex].variable;

    // Escoger una variable adicional aleatoria
    const randomVarIndex = Math.floor(Math.random() * baseVariables.length);
    const additionalVar = baseVariables[randomVarIndex].nombre;

    // Crear la fórmula encadenada
    const formula = `${dependOnFormula} * ${additionalVar} + 10`;

    baseFormulas.push({
      variable: `chain_result${i}`,
      formula,
      dependencias: [dependOnFormula, additionalVar],
    });
  }

  return {
    variables: baseVariables,
    formulas: baseFormulas,
  };
}

// Función para cargar los datos en el componente FormulaCalculator
function loadTestData(formulaCalculator) {
  // Genera los datos de prueba
  const { variables, formulas } = generateTestData();

  // Actualiza las variables en el componente
  formulaCalculator.variables = variables;

  // Registra todas las fórmulas
  formulas.forEach((formula) => {
    // Configurar la fórmula
    formulaCalculator.resultVariable = formula.variable;
    formulaCalculator.formulaText = formula.formula;

    // Registrar la fórmula en el motor
    formulaCalculator.registerFormula();
  });

  // Calcula todos los resultados
  formulaCalculator.calculateAll();

  console.log(
    `Se han cargado ${variables.length} variables y ${formulas.length} fórmulas de prueba.`
  );
  return { variables, formulas };
}

export { generateTestData, loadTestData };
