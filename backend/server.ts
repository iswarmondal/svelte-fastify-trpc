import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import fastifyCors from "@fastify/cors";
import { fastifyTRPCPlugin } from "@trpc/server/adapters/fastify";

import path from "path";
import { fileURLToPath } from "url";
import { appRouter } from "./src/router.js";
import { createContext } from "./src/context.js";
import { productionMode } from "./src/env.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const __rootdir = path.dirname(__dirname);

const server = Fastify({
  logger: true,
});

server.register(fastifyTRPCPlugin, {
  prefix: "/api",
  trpcOptions: { router: appRouter, createContext },
});

if (productionMode) {
  server.log.info("Setting up for production");
  server.register(fastifyStatic, {
    root: path.join(__rootdir, "frontend/dist"),
  });
  server.setNotFoundHandler((_, res) => {
    res.sendFile("index.html");
  });
} else {
  server.register(fastifyCors, {
    origin: ["http://127.0.0.1:5173", "http://localhost:5173"],
    methods: ["OPTIONS", "GET", "POST"],
    credentials: true,
  });
}

// Run the server!
const start = async () => {
  try {
    const address = await server.listen({ port: 3000 });
    server.log.info(`Server is now listening on ${address}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};
start();

// for use in client/frontend modules
export type AppRouter = typeof appRouter;
