import { defineConfig, type Plugin } from "vite";
import { mathsCatalogue } from "./build/mathsCatalogue";

/** Serves /maths/catalogue.json, built from the lesson files, in dev and in the build. */
function mathsCataloguePlugin(): Plugin {
  const body = () => JSON.stringify(mathsCatalogue(import.meta.dirname));
  return {
    name: "maths-catalogue",
    configureServer(server) {
      server.middlewares.use("/maths/catalogue.json", (_request, response) => {
        response.setHeader("Content-Type", "application/json");
        response.end(body());
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "maths/catalogue.json", source: body() });
    },
  };
}

export default defineConfig({
  appType: "mpa",
  plugins: [mathsCataloguePlugin()],
  build: { rolldownOptions: { input: ["index.html", "maths/index.html", "electronics/radar-bracket.html", "electronics/experiment.html"] } },
});
