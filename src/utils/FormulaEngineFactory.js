import * as math from "mathjs";

/**
 * HighPerformanceFormulaEngine - Motor de evaluación de fórmulas altamente optimizado
 */
class HighPerformanceFormulaEngine {
  constructor(config = {}) {
    // Inicializar registro de variables (con metadatos)
    this.variables = new Map();

    // Inicializar registro de fórmulas
    this.formulas = new Map();

    // Crear contexto de evaluación con funciones base
    this.context = {
      ...this._getBaseFunctions(),
      ...(config.customFunctions || {}),
    };

    // Cargar variables iniciales
    if (config.variables && Array.isArray(config.variables)) {
      config.variables.forEach((variable) => {
        this.registerVariable(variable);
      });
    }

    // Cargar fórmulas
    if (config.formulas && Array.isArray(config.formulas)) {
      config.formulas.forEach((formula) => {
        this.registerFormula(formula);
      });
    }

    // Inicializar orden de evaluación y fórmulas compiladas
    this.evaluationOrder = [];
    this.compiledFormulas = {};

    // Generar orden de evaluación si hay fórmulas
    if (this.formulas.size > 0) {
      this.evaluationOrder = this._generateEvaluationOrder();
      this.compiledFormulas = this._compileFormulas();
    }
  }

  /**
   * Proporciona las funciones base del motor
   */
  _getBaseFunctions() {
    return {
      // Comparaciones de texto
      textEquals: (a, b) => String(a) === String(b),
      textContains: (a, b) => String(a).includes(String(b)),
      startsWith: (a, b) => String(a).startsWith(String(b)),
      endsWith: (a, b) => String(a).endsWith(String(b)),

      // Condicionales
      if: (condition, trueValue, falseValue) =>
        condition ? trueValue : falseValue,

      // Manipulación de texto
      concat: (...args) => args.join(""),
      upper: (text) => String(text).toUpperCase(),
      lower: (text) => String(text).toLowerCase(),
      trim: (text) => String(text).trim(),

      // Funciones numéricas
      roundTo: (num, decimals = 0) =>
        Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals),

      // Verificaciones
      isNull: (val) => val === null || val === undefined,
      isEmpty: (val) => {
        if (val === null || val === undefined) return true;
        if (typeof val === "string") return val.trim() === "";
        if (Array.isArray(val)) return val.length === 0;
        if (typeof val === "object") return Object.keys(val).length === 0;
        return false;
      },
    };
  }

  /**
   * Genera un ordenamiento topológico de todas las fórmulas
   */
  _generateEvaluationOrder() {
    console.log("Generando orden de evaluación...");

    // Construir grafo de dependencias
    const graph = {};
    const inDegree = {};
    const allNodes = new Set();

    // Agregar todas las variables base (sin fórmulas)
    for (const [varName] of this.variables) {
      allNodes.add(varName);
      inDegree[varName] = 0;
    }

    // Agregar todas las fórmulas y sus dependencias
    for (const [formulaVar, formula] of this.formulas) {
      allNodes.add(formulaVar);
      graph[formulaVar] = formula.dependencias || [];

      // Inicializar grado de entrada
      inDegree[formulaVar] = formula.dependencias
        ? formula.dependencias.length
        : 0;

      // Asegurar que todas las dependencias estén en el grafo
      if (formula.dependencias) {
        formula.dependencias.forEach((dep) => {
          allNodes.add(dep);
          if (!(dep in inDegree)) {
            inDegree[dep] = 0;
          }
        });
      }
    }

    console.log("Grafo construido:", graph);
    console.log("Grados de entrada:", inDegree);

    // Cola para el algoritmo de ordenamiento topológico
    const queue = [];
    const result = [];

    // Agregar nodos sin dependencias (grado de entrada 0)
    for (const [node, degree] of Object.entries(inDegree)) {
      if (degree === 0) {
        queue.push(node);
      }
    }

    console.log("Cola inicial:", queue);

    // Algoritmo de ordenamiento topológico (Kahn)
    while (queue.length > 0) {
      const current = queue.shift();
      result.push(current);

      console.log(`Procesando nodo: ${current}`);

      // Reducir grado de entrada para nodos dependientes
      for (const [node, deps] of Object.entries(graph)) {
        if (deps && deps.includes(current)) {
          inDegree[node]--;
          console.log(`  Reduciendo grado de ${node} a ${inDegree[node]}`);

          if (inDegree[node] === 0) {
            queue.push(node);
            console.log(`  Agregando ${node} a la cola`);
          }
        }
      }
    }

    console.log("Orden de evaluación generado:", result);

    // Verificar si hay ciclos
    const formulaNodes = Array.from(this.formulas.keys());
    const processedFormulas = result.filter((node) =>
      formulaNodes.includes(node)
    );

    if (processedFormulas.length < formulaNodes.length) {
      console.warn("Se detectaron dependencias circulares en las fórmulas");
      console.warn("Fórmulas esperadas:", formulaNodes);
      console.warn("Fórmulas procesadas:", processedFormulas);
    }

    return result;
  }

  /**
   * Compila todas las fórmulas para evaluación más rápida
   */
  _compileFormulas() {
    const compiled = {};

    for (const [variable, formula] of this.formulas) {
      try {
        compiled[variable] = math.compile(formula.formula);
        console.log(`Fórmula compilada para ${variable}: ${formula.formula}`);
      } catch (error) {
        console.warn(
          `Error al compilar fórmula '${variable}': ${error.message}`
        );
      }
    }

    return compiled;
  }

  /**
   * Registra una variable con sus metadatos
   */
  registerVariable(variable) {
    if (!variable.nombre) {
      throw new Error("La variable debe tener un nombre");
    }

    // Valores por defecto para metadatos
    const metadata = {
      tipo: this._inferType(variable.valor),
      editable: true,
      visible: true,
      ...variable,
    };

    // Validar el valor inicial contra metadatos
    const valorValidado = this._validateValue(metadata.valor, metadata);

    // Almacenar la variable con sus metadatos
    this.variables.set(metadata.nombre, {
      ...metadata,
      valor: valorValidado,
    });

    // Agregar al contexto de evaluación
    this.context[metadata.nombre] = valorValidado;

    console.log(`Variable registrada: ${metadata.nombre} = ${valorValidado}`);

    return this;
  }

  /**
   * Infiere el tipo de dato basado en un valor
   */
  _inferType(value) {
    if (value === null || value === undefined) return "nulo";
    if (typeof value === "number") return "numero";
    if (typeof value === "string") return "texto";
    if (typeof value === "boolean") return "booleano";
    if (Array.isArray(value)) return "array";
    if (typeof value === "object") return "objeto";
    return "desconocido";
  }

  /**
   * Valida un valor contra los metadatos de tipo y rango
   */
  _validateValue(value, metadata) {
    // Validación básica de tipo
    if (metadata.tipo) {
      const actualType = this._inferType(value);

      if (metadata.tipo === "numero" && actualType !== "numero") {
        if (actualType === "texto" && !isNaN(Number(value))) {
          value = Number(value);
        } else {
          throw new Error(
            `La variable '${metadata.nombre}' debe ser de tipo número, recibido ${actualType}`
          );
        }
      }
    }

    return value;
  }

  /**
   * Registra una fórmula con dependencias explícitas
   */
  registerFormula(formula) {
    if (!formula.variable) {
      throw new Error("La fórmula debe tener un nombre de variable resultado");
    }

    if (!formula.formula) {
      throw new Error(
        `La fórmula para '${formula.variable}' debe tener una expresión`
      );
    }

    // Almacenar la fórmula
    this.formulas.set(formula.variable, {
      variable: formula.variable,
      formula: formula.formula,
      dependencias: formula.dependencias || [],
      metadatos: formula.metadatos || {},
    });

    console.log(`Fórmula registrada: ${formula.variable} = ${formula.formula}`);
    console.log(`Dependencias: ${formula.dependencias}`);

    // Recompilar el orden de evaluación y fórmulas
    this.evaluationOrder = this._generateEvaluationOrder();
    this.compiledFormulas = this._compileFormulas();

    return this;
  }

  /**
   * Establece el valor de una variable
   */
  setVariable(nombre, valor) {
    if (!this.variables.has(nombre)) {
      return this.registerVariable({
        nombre,
        valor,
        tipo: this._inferType(valor),
      });
    }

    const metadata = this.variables.get(nombre);
    const valorValidado = this._validateValue(valor, metadata);

    metadata.valor = valorValidado;
    this.context[nombre] = valorValidado;

    console.log(`Variable actualizada: ${nombre} = ${valorValidado}`);

    return this;
  }

  /**
   * Calcula una fórmula usando la versión compilada
   */
  calculate(variable) {
    console.log(`Calculando variable: ${variable}`);

    // Si no es una fórmula, devolver el valor de la variable
    if (!this.formulas.has(variable)) {
      if (this.variables.has(variable)) {
        const value = this.getVariable(variable);
        console.log(`Variable ${variable} = ${value} (no es fórmula)`);
        return value;
      }
      throw new Error(`No existe la fórmula ni variable: ${variable}`);
    }

    const formula = this.formulas.get(variable);
    console.log(`Calculando fórmula: ${variable} = ${formula.formula}`);

    // Verificar que todas las dependencias existan
    for (const dep of formula.dependencias) {
      if (!this.context.hasOwnProperty(dep)) {
        throw new Error(
          `Dependencia no encontrada: ${dep} (requerida por ${variable})`
        );
      }
    }

    try {
      // Usar la fórmula compilada para evaluar
      const compiledFormula = this.compiledFormulas[variable];

      if (!compiledFormula) {
        throw new Error(`Fórmula compilada no disponible para: ${variable}`);
      }

      console.log(`Contexto de evaluación para ${variable}:`, this.context);

      // Evaluar la fórmula usando la versión compilada
      const result = compiledFormula.evaluate(this.context);
      console.log(`Resultado de ${variable}: ${result}`);

      // Registrar el resultado como variable
      this.setVariable(variable, result);

      return result;
    } catch (error) {
      console.error(`Error al calcular '${variable}':`, error);
      throw new Error(`Error al calcular '${variable}': ${error.message}`);
    }
  }

  /**
   * Calcula todas las fórmulas en orden basado en dependencias
   */
  calculateAll() {
    console.log("Iniciando calculateAll...");
    console.log("Orden de evaluación:", this.evaluationOrder);

    // Recorrer el orden de evaluación y calcular cada variable
    for (const variable of this.evaluationOrder) {
      console.log(`Procesando variable en orden: ${variable}`);

      if (this.formulas.has(variable)) {
        console.log(`Es una fórmula, calculando: ${variable}`);
        this.calculate(variable);
      } else {
        console.log(`Es una variable base, saltando: ${variable}`);
      }
    }

    // Devolver todos los valores
    const allValues = this.getAllValues();
    console.log("Valores finales:", allValues);
    return allValues;
  }

  /**
   * Obtiene el valor de una variable
   */
  getVariable(nombre) {
    if (!this.variables.has(nombre)) {
      throw new Error(`Variable no encontrada: ${nombre}`);
    }

    return this.variables.get(nombre).valor;
  }

  /**
   * Obtiene los valores de todas las variables
   */
  getAllValues(options = {}) {
    const result = {};

    for (const [nombre, metadata] of this.variables.entries()) {
      if (options.soloEditables && !metadata.editable) continue;
      if (options.soloVisibles && !metadata.visible) continue;
      if (options.grupo && metadata.grupo !== options.grupo) continue;

      result[nombre] = metadata.valor;
    }

    return result;
  }

  /**
   * Obtiene los metadatos de todas las variables
   */
  getAllMetadata(options = {}) {
    const result = {};

    for (const [nombre, metadata] of this.variables.entries()) {
      if (options.soloEditables && !metadata.editable) continue;
      if (options.soloVisibles && !metadata.visible) continue;
      if (options.grupo && metadata.grupo !== options.grupo) continue;

      const { valor, ...meta } = metadata;
      result[nombre] = meta;
    }

    return result;
  }

  /**
   * Obtiene el orden de evaluación actual
   */
  getEvaluationOrder() {
    return [...this.evaluationOrder];
  }

  /**
   * Reinicia el motor con nuevas variables
   */
  reset(variables = []) {
    // Reiniciar contexto manteniendo solo funciones
    this.context = {
      ...this._getBaseFunctions(),
      ...Object.fromEntries(
        Object.entries(this.context).filter(([_, v]) => typeof v === "function")
      ),
    };

    // Limpiar variables
    this.variables.clear();
    this.formulas.clear();
    this.evaluationOrder = [];
    this.compiledFormulas = {};

    // Cargar nuevas variables
    if (variables && Array.isArray(variables)) {
      variables.forEach((variable) => {
        this.registerVariable(variable);
      });
    }

    console.log("Motor reiniciado");

    return this;
  }
}

/**
 * Clase de utilidad para crear instancias optimizadas del motor
 */
class FormulaEngineFactory {
  constructor(formulas, customFunctions = {}) {
    this.formulas = formulas;
    this.customFunctions = customFunctions;
    this.precomputeSharedResources();
  }

  precomputeSharedResources() {
    const tempEngine = new HighPerformanceFormulaEngine({
      formulas: this.formulas,
      customFunctions: this.customFunctions,
    });

    this.evaluationOrder = tempEngine.getEvaluationOrder();
    this.compiledFormulas = tempEngine.compiledFormulas;
  }

  createEngine(variables) {
    return new HighPerformanceFormulaEngine({
      variables,
      formulas: this.formulas,
      customFunctions: this.customFunctions,
      evaluationOrder: this.evaluationOrder,
      compiledFormulas: this.compiledFormulas,
    });
  }

  calculate(variables) {
    const engine = this.createEngine(variables);
    return engine.calculateAll();
  }

  batchCalculate(multipleVariables) {
    return multipleVariables.map((variables) => this.calculate(variables));
  }
}

export { HighPerformanceFormulaEngine, FormulaEngineFactory };
