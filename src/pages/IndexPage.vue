<template>
  <q-page padding>
    <formula-calculator />
  </q-page>
</template>

<script>
import { defineComponent } from "vue";
import FormulaCalculator from "src/components/FormulaCalculator.vue";

export default defineComponent({
  name: "IndexPage",
  components: {
    FormulaCalculator,
  },
});
</script>
