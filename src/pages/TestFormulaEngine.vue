<template>
  <div class="q-pa-md">
    <div class="row q-col-gutter-md">
      <div class="col-12">
        <q-card>
          <q-card-section>
            <div class="text-h6">Test de Rendimiento - Motor de Fórmulas</div>
          </q-card-section>

          <q-card-section>
            <p>
              Esta página te permite probar el rendimiento del motor de fórmulas
              con grandes conjuntos de datos.
            </p>

            <div class="row q-gutter-md">
              <q-btn
                color="primary"
                label="Cargar 140 Ejemplos"
                icon="data_array"
                @click="loadTestData"
                :loading="loading"
              />

              <q-btn
                color="secondary"
                label="Calcular Todo"
                icon="calculate"
                @click="calculateAllFormulas"
                :loading="calculating"
                :disable="!dataLoaded"
              />

              <q-btn
                color="negative"
                label="Reiniciar"
                icon="refresh"
                @click="resetEngine"
                :disable="!dataLoaded"
              />
            </div>

            <div class="q-mt-md">
              <template v-if="stats.variables > 0 || stats.formulas > 0">
                <p class="text-subtitle1">Estadísticas:</p>
                <ul>
                  <li><b>Variables cargadas:</b> {{ stats.variables }}</li>
                  <li><b>Fórmulas registradas:</b> {{ stats.formulas }}</li>
                  <li v-if="stats.calculationTime > 0">
                    <b>Tiempo de cálculo:</b>
                    {{ stats.calculationTime.toFixed(2) }} ms
                  </li>
                </ul>
              </template>

              <template v-if="error">
                <p class="text-negative">{{ error }}</p>
              </template>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-md-6">
        <q-card class="full-height">
          <q-card-section>
            <div class="text-h6">Variables ({{ stats.variables }})</div>
          </q-card-section>

          <q-card-section class="q-pa-none">
            <q-table
              :rows="variablesData"
              :columns="variablesColumns"
              row-key="name"
              :pagination="{ rowsPerPage: 10 }"
              :loading="loading"
              flat
              bordered
              class="full-width"
            />
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-md-6">
        <q-card class="full-height">
          <q-card-section>
            <div class="text-h6">Fórmulas ({{ stats.formulas }})</div>
          </q-card-section>

          <q-card-section class="q-pa-none">
            <q-table
              :rows="formulasData"
              :columns="formulasColumns"
              row-key="name"
              :pagination="{ rowsPerPage: 10 }"
              :loading="loading"
              flat
              bordered
              class="full-width"
            />
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12">
        <q-card v-if="dataLoaded">
          <q-card-section>
            <div class="text-h6">Resultados ({{ stats.results }})</div>
          </q-card-section>

          <q-card-section class="q-pa-none">
            <q-table
              :rows="resultsData"
              :columns="resultsColumns"
              row-key="name"
              :pagination="{ rowsPerPage: 20 }"
              :loading="calculating"
              flat
              bordered
              class="full-width"
            />
          </q-card-section>
        </q-card>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from "vue";
import { useQuasar } from "quasar";
import {
  HighPerformanceFormulaEngine,
  FormulaEngineFactory,
} from "../utils/FormulaEngineFactory";
import { generateTestData } from "../utils/TestDataGenerator";

export default {
  name: "TestFormulaEngine",

  setup() {
    const $q = useQuasar();
    const formulaEngine = ref(null);
    const loading = ref(false);
    const calculating = ref(false);
    const dataLoaded = ref(false);
    const error = ref("");

    const stats = reactive({
      variables: 0,
      formulas: 0,
      results: 0,
      calculationTime: 0,
    });

    const testData = ref({
      variables: [],
      formulas: [],
    });

    const results = ref({});

    // Columnas para tablas
    const variablesColumns = [
      { name: "name", label: "Nombre", field: "name", align: "left" },
      { name: "value", label: "Valor", field: "value", align: "right" },
      { name: "type", label: "Tipo", field: "type", align: "left" },
    ];

    const formulasColumns = [
      { name: "name", label: "Nombre", field: "name", align: "left" },
      { name: "formula", label: "Fórmula", field: "formula", align: "left" },
      {
        name: "dependencies",
        label: "Dependencias",
        field: "dependencies",
        align: "left",
      },
    ];

    const resultsColumns = [
      { name: "name", label: "Variable", field: "name", align: "left" },
      {
        name: "value",
        label: "Valor Calculado",
        field: "value",
        align: "right",
      },
    ];

    // Datos formateados para tablas
    const variablesData = computed(() => {
      return testData.value.variables.map((v) => ({
        name: v.nombre,
        value: v.valor,
        type: v.tipo || "número",
      }));
    });

    const formulasData = computed(() => {
      return testData.value.formulas.map((f) => ({
        name: f.variable,
        formula: f.formula,
        dependencies: f.dependencias.join(", "),
      }));
    });

    const resultsData = computed(() => {
      return Object.entries(results.value).map(([key, value]) => ({
        name: key,
        value: typeof value === "number" ? value.toFixed(4) : value,
      }));
    });

    // Inicializar el motor
    const initEngine = () => {
      try {
        formulaEngine.value = new HighPerformanceFormulaEngine();
        return true;
      } catch (e) {
        error.value = `Error al inicializar el motor: ${e.message}`;
        console.error(e);
        return false;
      }
    };

    // Cargar datos de prueba
    const loadTestData = async () => {
      loading.value = true;
      error.value = "";

      try {
        // Asegurarnos de que el motor esté inicializado
        if (!formulaEngine.value) {
          const success = initEngine();
          if (!success) {
            throw new Error("No se pudo inicializar el motor de fórmulas");
          }
        } else {
          // Reiniciar el motor si ya existe
          resetEngine();
        }

        // Verificar nuevamente que el motor exista
        if (!formulaEngine.value) {
          throw new Error("El motor de fórmulas no está disponible");
        }

        // Generar datos de prueba
        testData.value = generateTestData();

        console.log("Motor inicializado:", formulaEngine.value);
        console.log("Variables a registrar:", testData.value.variables.length);

        // Registrar variables
        testData.value.variables.forEach((variable) => {
          console.log("variable");
          console.log(variable);
          formulaEngine.value.registerVariable(variable);
        });

        // Registrar fórmulas
        testData.value.formulas.forEach((formula) => {
          console.log("formula");
          console.log(formula);
          formulaEngine.value.registerFormula(formula);
        });

        // Actualizar estadísticas
        stats.variables = testData.value.variables.length;
        stats.formulas = testData.value.formulas.length;

        dataLoaded.value = true;

        $q.notify({
          color: "positive",
          message: `Se cargaron ${stats.variables} variables y ${stats.formulas} fórmulas exitosamente`,
          icon: "check",
        });
      } catch (e) {
        error.value = `Error al cargar datos: ${e.message}`;
        console.error(e);

        $q.notify({
          color: "negative",
          message: `Error: ${e.message}`,
          icon: "error",
        });
      } finally {
        loading.value = false;
      }
    };

    // Calcular todas las fórmulas
    const calculateAllFormulas = async () => {
      if (!formulaEngine.value) return;

      calculating.value = true;
      error.value = "";

      try {
        // Medir tiempo de cálculo
        const startTime = performance.now();

        // Ejecutar cálculos
        results.value = formulaEngine.value.calculateAll();
        console.log("--------------------------");
        console.log(results.value);
        // Calcular tiempo transcurrido
        const endTime = performance.now();
        stats.calculationTime = endTime - startTime;

        // Actualizar estadísticas
        stats.results = Object.keys(results.value).length;

        $q.notify({
          color: "positive",
          message: `Cálculos completados en ${stats.calculationTime.toFixed(
            2
          )} ms`,
          icon: "check",
        });
      } catch (e) {
        error.value = `Error al calcular: ${e.message}`;
        console.error(e);

        $q.notify({
          color: "negative",
          message: `Error: ${e.message}`,
          icon: "error",
        });
      } finally {
        calculating.value = false;
      }
    };

    // Reiniciar el motor
    const resetEngine = () => {
      const success = initEngine();
      if (success) {
        results.value = {};
        stats.calculationTime = 0;
        stats.results = 0;

        if (dataLoaded.value) {
          $q.notify({
            color: "info",
            message: "Motor de fórmulas reiniciado",
            icon: "refresh",
          });
        }
        return true;
      }
      return false;
    };

    // Inicializar al montar el componente
    onMounted(() => {
      initEngine();
    });

    return {
      loading,
      calculating,
      dataLoaded,
      error,
      stats,
      variablesColumns,
      formulasColumns,
      resultsColumns,
      variablesData,
      formulasData,
      resultsData,
      loadTestData,
      calculateAllFormulas,
      resetEngine,
    };
  },
};
</script>
