<template>
  <div class="formula-calculator q-pa-md">
    <div class="row q-col-gutter-md">
      <!-- Header -->
      <div class="col-12">
        <q-card>
          <q-card-section>
            <div class="text-h6">
              Motor de Evaluación de Fórmulas - Entrada Manual
            </div>
            <div class="text-subtitle2 text-grey">
              Agrega variables y fórmulas manualmente para probar el motor
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Variables Section -->
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6">Variables ({{ variables.length }})</div>
            <div class="text-caption text-grey">
              Agrega las variables que usarás en tus fórmulas
            </div>
          </q-card-section>

          <q-card-section>
            <!-- Add Variable Form -->
            <div class="q-mb-md">
              <div class="row q-col-gutter-sm">
                <div class="col-5">
                  <q-input
                    v-model="newVariable.nombre"
                    outlined
                    dense
                    label="Nombre"
                    placeholder="ej: x, precio, cantidad"
                    :error="!!newVariableError"
                    :error-message="newVariableError"
                    @keyup.enter="addVariable"
                  />
                </div>
                <div class="col-5">
                  <q-input
                    v-model.number="newVariable.valor"
                    outlined
                    dense
                    label="Valor"
                    type="number"
                    step="any"
                    placeholder="ej: 10, 3.14, -5"
                    @keyup.enter="addVariable"
                  />
                </div>
                <div class="col-2">
                  <q-btn
                    color="primary"
                    icon="add"
                    @click="addVariable"
                    :loading="loading"
                    dense
                    class="full-width"
                  />
                </div>
              </div>
            </div>

            <!-- Variables List -->
            <div class="q-mb-md" style="max-height: 300px; overflow-y: auto">
              <div
                class="row q-col-gutter-sm q-mb-sm"
                v-for="(variable, idx) in variables"
                :key="idx"
              >
                <div class="col-5">
                  <q-input
                    v-model="variable.nombre"
                    outlined
                    dense
                    label="Nombre"
                    @blur="updateVariable(idx)"
                    :readonly="!variable.editable"
                  />
                </div>
                <div class="col-5">
                  <q-input
                    v-model.number="variable.valor"
                    outlined
                    dense
                    label="Valor"
                    type="number"
                    step="any"
                    @blur="updateVariable(idx)"
                    :readonly="!variable.editable"
                  />
                </div>
                <div class="col-2">
                  <q-btn
                    color="negative"
                    icon="delete"
                    flat
                    dense
                    @click="removeVariable(idx)"
                    :disable="!variable.editable"
                  />
                </div>
              </div>
            </div>

            <!-- Empty State -->
            <div
              v-if="variables.length === 0"
              class="text-center text-grey q-pa-md"
            >
              <q-icon name="functions" size="3rem" />
              <div class="text-subtitle2 q-mt-sm">No hay variables</div>
              <div class="text-caption">Agrega una variable para comenzar</div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Formulas Section -->
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6">Fórmulas ({{ formulas.length }})</div>
            <div class="text-caption text-grey">
              Crea fórmulas usando las variables definidas
            </div>
          </q-card-section>

          <q-card-section>
            <!-- Add Formula Form -->
            <div class="q-mb-md">
              <div class="row q-col-gutter-sm q-mb-sm">
                <div class="col-4">
                  <q-input
                    v-model="newFormula.variable"
                    outlined
                    dense
                    label="Variable resultado"
                    placeholder="ej: total, area"
                    :error="!!formulaVariableError"
                    :error-message="formulaVariableError"
                  />
                </div>
                <div class="col-8">
                  <q-input
                    v-model="newFormula.formula"
                    outlined
                    dense
                    label="Fórmula"
                    placeholder="ej: x + y, precio * cantidad"
                    :error="!!formulaError"
                    :error-message="formulaError"
                    @keyup.enter="addFormula"
                  />
                </div>
              </div>
              <div class="row">
                <div class="col-12">
                  <q-btn
                    color="primary"
                    icon-right="add"
                    label="Añadir Fórmula"
                    @click="addFormula"
                    :loading="loading"
                    class="full-width"
                  />
                </div>
              </div>
            </div>

            <!-- Available Variables Helper -->
            <div class="q-mb-md" v-if="variables.length > 0">
              <div class="text-caption text-grey q-mb-xs">
                Variables disponibles:
              </div>
              <div class="row q-gutter-xs">
                <q-chip
                  v-for="variable in variables"
                  :key="variable.nombre"
                  :label="variable.nombre"
                  size="sm"
                  color="blue-grey-2"
                  text-color="blue-grey-8"
                  clickable
                  @click="insertVariable(variable.nombre)"
                />
              </div>
            </div>

            <!-- Formulas List -->
            <div style="max-height: 300px; overflow-y: auto">
              <q-list bordered separator v-if="formulas.length > 0">
                <q-item v-for="(formula, idx) in formulas" :key="idx">
                  <q-item-section>
                    <q-item-label>{{ formula.variable }}</q-item-label>
                    <q-item-label caption>{{ formula.formula }}</q-item-label>
                    <q-item-label caption class="text-blue-grey-6">
                      Dependencias:
                      {{ formula.dependencias.join(", ") || "Ninguna" }}
                    </q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-btn
                      flat
                      round
                      icon="delete"
                      color="negative"
                      @click="removeFormula(idx)"
                      size="sm"
                    />
                  </q-item-section>
                </q-item>
              </q-list>

              <!-- Empty State -->
              <div v-else class="text-center text-grey q-pa-md">
                <q-icon name="calculate" size="3rem" />
                <div class="text-subtitle2 q-mt-sm">No hay fórmulas</div>
                <div class="text-caption">Agrega una fórmula para comenzar</div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Results Section -->
      <div class="col-12">
        <q-card>
          <q-card-section class="row items-center justify-between">
            <div>
              <div class="text-h6">Resultados</div>
              <div class="text-caption text-grey">
                Resultados del cálculo de todas las fórmulas
              </div>
            </div>
            <div class="q-gutter-sm">
              <q-btn
                color="grey"
                icon="bug_report"
                label="Debug"
                @click="showDebugInfo"
                outline
                size="sm"
              />
              <q-btn
                color="orange"
                icon="refresh"
                label="Limpiar Todo"
                @click="clearAll"
                outline
              />
              <q-btn
                color="primary"
                icon="calculate"
                label="Calcular"
                @click="calculateAll"
                :loading="calculating"
                :disable="formulas.length === 0"
              />
            </div>
          </q-card-section>

          <q-card-section>
            <div v-if="hasResults">
              <q-table
                :rows="resultRows"
                :columns="resultColumns"
                row-key="name"
                dense
                :pagination="{ rowsPerPage: 0 }"
                class="full-width"
              />

              <div class="q-mt-md text-caption text-grey">
                Tiempo de cálculo: {{ calculationTime.toFixed(2) }} ms
              </div>
            </div>

            <!-- Empty State -->
            <div v-else class="text-center text-grey q-pa-md">
              <q-icon name="bar_chart" size="3rem" />
              <div class="text-subtitle2 q-mt-sm">Sin resultados</div>
              <div class="text-caption">
                {{
                  formulas.length === 0
                    ? "Agrega fórmulas y calcula para ver los resultados"
                    : 'Presiona "Calcular" para ver los resultados'
                }}
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from "vue";
import { useQuasar } from "quasar";
import { HighPerformanceFormulaEngine } from "../utils/FormulaEngineFactory";

export default {
  name: "FormulaCalculator",

  setup() {
    const $q = useQuasar();
    const formulaEngine = ref(null);
    const loading = ref(false);
    const calculating = ref(false);
    const formulaError = ref("");
    const formulaVariableError = ref("");
    const newVariableError = ref("");
    const calculationTime = ref(0);

    // New variable form
    const newVariable = ref({
      nombre: "",
      valor: 0,
    });

    // New formula form
    const newFormula = ref({
      variable: "",
      formula: "",
    });

    // Variables and formulas
    const variables = ref([]);
    const formulas = ref([]);
    const results = ref({});

    // Computed properties
    const hasResults = computed(() => Object.keys(results.value).length > 0);

    // Table columns
    const resultColumns = [
      { name: "name", label: "Variable", field: "name", align: "left" },
      { name: "value", label: "Valor", field: "value", align: "right" },
      { name: "type", label: "Tipo", field: "type", align: "left" },
      { name: "source", label: "Origen", field: "source", align: "left" },
    ];

    // Table rows
    const resultRows = computed(() => {
      const rows = [];

      // Add input variables
      variables.value.forEach((variable) => {
        if (results.value.hasOwnProperty(variable.nombre)) {
          rows.push({
            name: variable.nombre,
            value:
              typeof results.value[variable.nombre] === "number"
                ? Number(results.value[variable.nombre].toFixed(6))
                : results.value[variable.nombre],
            type:
              typeof results.value[variable.nombre] === "number"
                ? "número"
                : typeof results.value[variable.nombre],
            source: "Variable de entrada",
          });
        }
      });

      // Add formula results
      formulas.value.forEach((formula) => {
        if (results.value.hasOwnProperty(formula.variable)) {
          rows.push({
            name: formula.variable,
            value:
              typeof results.value[formula.variable] === "number"
                ? Number(results.value[formula.variable].toFixed(6))
                : results.value[formula.variable],
            type:
              typeof results.value[formula.variable] === "number"
                ? "número"
                : typeof results.value[formula.variable],
            source: "Resultado de fórmula",
          });
        }
      });

      return rows;
    });

    // Initialize formula engine
    const initFormulaEngine = () => {
      try {
        formulaEngine.value = new HighPerformanceFormulaEngine();
        return true;
      } catch (error) {
        $q.notify({
          color: "negative",
          message: `Error al inicializar el motor: ${error.message}`,
          icon: "error",
        });
        return false;
      }
    };

    // Add variable
    const addVariable = () => {
      newVariableError.value = "";

      // Validations
      if (!newVariable.value.nombre.trim()) {
        newVariableError.value =
          "El nombre de la variable no puede estar vacío";
        return;
      }

      if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(newVariable.value.nombre)) {
        newVariableError.value =
          "El nombre debe comenzar con una letra y solo contener letras, números y guiones bajos";
        return;
      }

      if (variables.value.some((v) => v.nombre === newVariable.value.nombre)) {
        newVariableError.value = "Ya existe una variable con este nombre";
        return;
      }

      if (isNaN(newVariable.value.valor)) {
        newVariableError.value = "El valor debe ser un número válido";
        return;
      }

      loading.value = true;

      try {
        // Add to variables array
        variables.value.push({
          nombre: newVariable.value.nombre,
          valor: newVariable.value.valor,
          tipo: "numero",
          editable: true,
        });

        // Clear form
        newVariable.value = { nombre: "", valor: 0 };

        $q.notify({
          color: "positive",
          message: "Variable agregada correctamente",
          icon: "check",
        });
      } catch (error) {
        $q.notify({
          color: "negative",
          message: `Error al agregar variable: ${error.message}`,
          icon: "error",
        });
      } finally {
        loading.value = false;
      }
    };

    // Remove variable
    const removeVariable = (index) => {
      const variableName = variables.value[index].nombre;

      // Check if variable is used in formulas
      const usedInFormulas = formulas.value.filter((f) =>
        f.dependencias.includes(variableName)
      );

      if (usedInFormulas.length > 0) {
        $q.dialog({
          title: "Variable en uso",
          message: `La variable "${variableName}" está siendo usada en ${usedInFormulas.length} fórmula(s). ¿Deseas eliminarla de todas formas?`,
          cancel: true,
          persistent: true,
        }).onOk(() => {
          variables.value.splice(index, 1);
          // Also remove formulas that depend on this variable
          formulas.value = formulas.value.filter(
            (f) => !f.dependencias.includes(variableName)
          );

          $q.notify({
            color: "warning",
            message: `Variable "${variableName}" y sus fórmulas dependientes eliminadas`,
            icon: "warning",
          });
        });
      } else {
        variables.value.splice(index, 1);
        $q.notify({
          color: "positive",
          message: "Variable eliminada correctamente",
          icon: "check",
        });
      }
    };

    // Update variable
    const updateVariable = (index) => {
      // This function is called when a variable is edited
      // You could add validation here if needed
    };

    // Insert variable name into formula input
    const insertVariable = (variableName) => {
      const currentFormula = newFormula.value.formula;
      const cursorPos =
        document.querySelector('input[label="Fórmula"]')?.selectionStart ||
        currentFormula.length;

      newFormula.value.formula =
        currentFormula.slice(0, cursorPos) +
        variableName +
        currentFormula.slice(cursorPos);
    };

    // Extract dependencies from formula
    const extractDependencies = (formula) => {
      const availableVariables = variables.value.map((v) => v.nombre);
      const dependencies = [];

      for (const varName of availableVariables) {
        // Use word boundaries to match complete variable names
        const regex = new RegExp(`\\b${varName}\\b`, "g");
        if (regex.test(formula)) {
          dependencies.push(varName);
        }
      }

      return dependencies;
    };

    // Add formula
    const addFormula = () => {
      formulaError.value = "";
      formulaVariableError.value = "";

      // Validations
      if (!newFormula.value.variable.trim()) {
        formulaVariableError.value =
          "El nombre de la variable resultado no puede estar vacío";
        return;
      }

      if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(newFormula.value.variable)) {
        formulaVariableError.value =
          "El nombre debe comenzar con una letra y solo contener letras, números y guiones bajos";
        return;
      }

      if (!newFormula.value.formula.trim()) {
        formulaError.value = "La fórmula no puede estar vacía";
        return;
      }

      if (
        formulas.value.some((f) => f.variable === newFormula.value.variable)
      ) {
        formulaVariableError.value =
          "Ya existe una fórmula con este nombre de variable";
        return;
      }

      if (variables.value.some((v) => v.nombre === newFormula.value.variable)) {
        formulaVariableError.value = "Ya existe una variable con este nombre";
        return;
      }

      loading.value = true;

      try {
        // Extract dependencies
        const dependencies = extractDependencies(newFormula.value.formula);

        // Validate that all dependencies exist
        const missingDeps = dependencies.filter(
          (dep) => !variables.value.some((v) => v.nombre === dep)
        );

        if (missingDeps.length > 0) {
          formulaError.value = `Variables no encontradas: ${missingDeps.join(
            ", "
          )}`;
          return;
        }

        // Test formula compilation
        try {
          const testEngine = new HighPerformanceFormulaEngine();

          // Register test variables
          variables.value.forEach((variable) => {
            console.log("Registering test variable:", variable);
            testEngine.registerVariable(variable);
          });

          // Try to register the formula
          const testFormula = {
            variable: newFormula.value.variable,
            formula: newFormula.value.formula,
            dependencias: dependencies,
          };

          console.log("Registering test formula:", testFormula);
          testEngine.registerFormula(testFormula);

          // Try to calculate it
          const testResult = testEngine.calculate(newFormula.value.variable);
          console.log("Test calculation result:", testResult);
        } catch (testError) {
          console.error("Test error:", testError);
          formulaError.value = `Error en la fórmula: ${testError.message}`;
          return;
        }

        // Add to formulas array
        formulas.value.push({
          variable: newFormula.value.variable,
          formula: newFormula.value.formula,
          dependencias: dependencies,
        });

        // Clear form
        newFormula.value = { variable: "", formula: "" };

        $q.notify({
          color: "positive",
          message: "Fórmula agregada correctamente",
          icon: "check",
        });
      } catch (error) {
        formulaError.value = error.message;
        $q.notify({
          color: "negative",
          message: `Error al agregar fórmula: ${error.message}`,
          icon: "error",
        });
      } finally {
        loading.value = false;
      }
    };

    // Remove formula
    const removeFormula = (index) => {
      const formulaName = formulas.value[index].variable;

      // Check if this formula is used by other formulas
      const dependentFormulas = formulas.value.filter((f) =>
        f.dependencias.includes(formulaName)
      );

      if (dependentFormulas.length > 0) {
        $q.dialog({
          title: "Fórmula en uso",
          message: `La fórmula "${formulaName}" está siendo usada por ${dependentFormulas.length} fórmula(s). ¿Deseas eliminarla de todas formas?`,
          cancel: true,
          persistent: true,
        }).onOk(() => {
          formulas.value.splice(index, 1);

          $q.notify({
            color: "warning",
            message: `Fórmula "${formulaName}" eliminada`,
            icon: "warning",
          });
        });
      } else {
        formulas.value.splice(index, 1);
        $q.notify({
          color: "positive",
          message: "Fórmula eliminada correctamente",
          icon: "check",
        });
      }
    };

    // Calculate all formulas
    const calculateAll = () => {
      if (formulas.value.length === 0) {
        $q.notify({
          color: "warning",
          message: "No hay fórmulas para calcular",
          icon: "warning",
        });
        return;
      }

      calculating.value = true;

      try {
        // Initialize engine
        if (!initFormulaEngine()) {
          return;
        }

        // Register variables
        variables.value.forEach((variable) => {
          formulaEngine.value.registerVariable(variable);
        });

        // Register formulas
        formulas.value.forEach((formula) => {
          formulaEngine.value.registerFormula(formula);
        });

        // Measure calculation time
        const startTime = performance.now();

        // Calculate all
        const calculationResults = formulaEngine.value.calculateAll();

        // Debug: Log the results to see what we're getting
        console.log("Calculation results:", calculationResults);
        console.log(
          "Formula engine variables:",
          formulaEngine.value.getAllValues()
        );

        // Store results including formula results
        results.value = calculationResults;

        const endTime = performance.now();
        calculationTime.value = endTime - startTime;

        $q.notify({
          color: "positive",
          message: `Cálculos completados en ${calculationTime.value.toFixed(
            2
          )} ms`,
          icon: "check",
        });
      } catch (error) {
        console.error("Error calculating:", error);
        $q.notify({
          color: "negative",
          message: `Error al calcular: ${error.message}`,
          icon: "error",
        });
      } finally {
        calculating.value = false;
      }
    };

    // Show debug information
    const showDebugInfo = () => {
      console.log("=== DEBUG INFORMATION ===");
      console.log("Variables:", variables.value);
      console.log("Formulas:", formulas.value);
      console.log("Results:", results.value);
      console.log("Formula Engine:", formulaEngine.value);

      if (formulaEngine.value) {
        console.log("Engine Variables:", formulaEngine.value.getAllValues());
        console.log("Engine Metadata:", formulaEngine.value.getAllMetadata());
      }

      $q.notify({
        color: "info",
        message: "Información de debug enviada a la consola",
        icon: "info",
      });
    };

    // Clear all data
    const clearAll = () => {
      $q.dialog({
        title: "Limpiar todo",
        message:
          "¿Estás seguro de que deseas eliminar todas las variables, fórmulas y resultados?",
        cancel: true,
        persistent: true,
      }).onOk(() => {
        variables.value = [];
        formulas.value = [];
        results.value = {};
        calculationTime.value = 0;

        // Clear forms
        newVariable.value = { nombre: "", valor: 0 };
        newFormula.value = { variable: "", formula: "" };

        // Clear errors
        formulaError.value = "";
        formulaVariableError.value = "";
        newVariableError.value = "";

        $q.notify({
          color: "info",
          message: "Todo limpiado correctamente",
          icon: "refresh",
        });
      });
    };

    // Initialize on mount
    onMounted(() => {
      initFormulaEngine();
    });

    return {
      loading,
      calculating,
      formulaError,
      formulaVariableError,
      newVariableError,
      calculationTime,
      newVariable,
      newFormula,
      variables,
      formulas,
      results,
      hasResults,
      resultColumns,
      resultRows,
      addVariable,
      removeVariable,
      updateVariable,
      insertVariable,
      addFormula,
      removeFormula,
      calculateAll,
      showDebugInfo,
      clearAll,
    };
  },
};
</script>

<style scoped>
.formula-calculator {
  max-width: 1400px;
  margin: 0 auto;
}

.q-chip {
  cursor: pointer;
}

.q-chip:hover {
  opacity: 0.8;
}
</style>
