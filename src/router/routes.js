const routes = [
  {
    path: "/",
    component: () => import("layouts/MainLayout.vue"),
    children: [
      // Página principal con entrada manual
      { path: "", component: () => import("pages/IndexPage.vue") },

      // Página de pruebas automáticas
      {
        path: "test-formulas",
        component: () => import("pages/TestFormulaEngine.vue"),
      },

      // Página de prueba simple
      {
        path: "simple-test",
        component: () => import("components/SimpleTestComponent.vue"),
      },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: "/:catchAll(.*)*",
    component: () => import("pages/ErrorNotFound.vue"),
  },
];

export default routes;
