<template>
  <div class="q-pa-md">
    <div class="row q-col-gutter-md">
      <div class="col-12">
        <q-card>
          <q-card-section>
            <div class="text-h6">Test Básico - Motor de Fórmulas</div>
          </q-card-section>

          <q-card-section>
            <p>
              Esta página te permite probar el motor de fórmulas con un ejemplo
              simple.
            </p>

            <div class="row q-gutter-md">
              <q-btn
                color="primary"
                label="Cargar Ejemplo Simple"
                icon="data_array"
                @click="loadSimpleExample"
                :loading="loading"
              />

              <q-btn
                color="secondary"
                label="Calcular"
                icon="calculate"
                @click="calculateExample"
                :loading="calculating"
                :disable="!dataLoaded"
              />
            </div>

            <div class="q-mt-md" v-if="error">
              <p class="text-negative">{{ error }}</p>
            </div>

            <div class="q-mt-md" v-if="result">
              <p class="text-subtitle1">Resultado:</p>
              <pre>{{ JSON.stringify(result, null, 2) }}</pre>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from "vue";
import { useQuasar } from "quasar";
import { HighPerformanceFormulaEngine } from "../utils/FormulaEngineFactory";

export default {
  name: "SimpleTestComponent",

  setup() {
    const $q = useQuasar();
    const formulaEngine = ref(null);
    const loading = ref(false);
    const calculating = ref(false);
    const dataLoaded = ref(false);
    const error = ref("");
    const result = ref(null);

    // Cargar ejemplo simple
    const loadSimpleExample = () => {
      loading.value = true;
      error.value = "";
      result.value = null;

      try {
        console.log("Iniciando ejemplo simple...");

        // Crear una instancia nueva del motor
        formulaEngine.value = new HighPerformanceFormulaEngine();
        console.log("Motor creado:", formulaEngine.value);

        // Registrar variables básicas
        formulaEngine.value.registerVariable({ nombre: "x", valor: 5 });
        formulaEngine.value.registerVariable({ nombre: "y", valor: 10 });

        // Registrar una fórmula simple
        formulaEngine.value.registerFormula({
          variable: "resultado",
          formula: "x + y",
          dependencias: ["x", "y"],
        });

        dataLoaded.value = true;

        $q.notify({
          color: "positive",
          message: "Ejemplo simple cargado correctamente",
          icon: "check",
        });
      } catch (e) {
        error.value = `Error al cargar ejemplo: ${e.message}`;
        console.error("Error completo:", e);

        $q.notify({
          color: "negative",
          message: `Error: ${e.message}`,
          icon: "error",
        });
      } finally {
        loading.value = false;
      }
    };

    // Calcular ejemplo
    const calculateExample = () => {
      calculating.value = true;
      error.value = "";

      try {
        if (!formulaEngine.value) {
          throw new Error("El motor de fórmulas no está inicializado");
        }

        // Calcular resultado
        result.value = formulaEngine.value.calculateAll();
        console.log("result --> " + result.value);
        $q.notify({
          color: "positive",
          message: "Cálculo completado correctamente",
          icon: "check",
        });
      } catch (e) {
        error.value = `Error al calcular: ${e.message}`;
        console.error("Error completo:", e);

        $q.notify({
          color: "negative",
          message: `Error: ${e.message}`,
          icon: "error",
        });
      } finally {
        calculating.value = false;
      }
    };

    return {
      loading,
      calculating,
      dataLoaded,
      error,
      result,
      loadSimpleExample,
      calculateExample,
    };
  },
};
</script>
