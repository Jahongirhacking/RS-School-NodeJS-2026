import cluster from "node:cluster";
import os from "node:os";
import http from "node:http";
import Fastify from "fastify";
import app from "./app";

const numCPUs = os.availableParallelism();
const PORT = Number(process.env.PORT) || 4000;

if (cluster.isPrimary) {
  const products: any[] = [];

  const workers: number[] = [];

  for (let i = 0; i < numCPUs - 1; i++) {
    const port = PORT + i + 1;

    const worker = cluster.fork({ WORKER_PORT: port });
    workers.push(port);

    worker.on("message", (msg: any) => {
      const { type, payload, requestId } = msg;

      let result: any;
      let error: any;

      try {
        switch (type) {
          case "GET_ALL":
            result = products;
            break;

          case "GET_ONE":
            const found = products.find((p) => p.id === payload);
            if (!found) throw new Error("NOT_FOUND");
            result = found;
            break;

          case "CREATE":
            products.push(payload);
            result = payload;
            break;

          case "UPDATE":
            const idx = products.findIndex((p) => p.id === payload.id);
            if (idx === -1) throw new Error("NOT_FOUND");

            products[idx] = payload;
            result = payload;
            break;

          case "DELETE":
            const i = products.findIndex((p) => p.id === payload);
            if (i === -1) throw new Error("NOT_FOUND");

            products.splice(i, 1);
            result = true;
            break;
        }
      } catch (e: any) {
        error = e.message;
      }

      worker.send({ requestId, result, error });
    });
  }

  let current = 0;

  const server = http.createServer((req, res) => {
    const port = workers[current];

    const proxy = http.request(
      {
        hostname: "localhost",
        port,
        path: req.url,
        method: req.method,
        headers: req.headers,
      },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode || 500, proxyRes.headers);
        proxyRes.pipe(res);
      },
    );

    req.pipe(proxy);

    current = (current + 1) % workers.length;
  });

  server.listen(PORT, () => {
    console.log(`Load balancer on ${PORT}`);
  });
} else {
  const port = Number(process.env.WORKER_PORT);

  const server = Fastify();

  let requestId = 0;
  const pending = new Map();

  process.on("message", (msg: any) => {
    const { requestId, result, error } = msg;
    const cb = pending.get(requestId);

    if (cb) {
      pending.delete(requestId);
      cb({ result, error });
    }
  });

  const sendToMaster = (type: string, payload?: any) => {
    return new Promise((resolve, reject) => {
      const id = requestId++;

      pending.set(id, ({ result, error }: any) => {
        if (error) reject(new Error(error));
        else resolve(result);
      });

      process.send?.({ type, payload, requestId: id });
    });
  };

  server.decorate("db", {
    getAll: () => sendToMaster("GET_ALL"),
    getOne: (id: string) => sendToMaster("GET_ONE", id),
    create: (data: any) => sendToMaster("CREATE", data),
    update: (data: any) => sendToMaster("UPDATE", data),
    delete: (id: string) => sendToMaster("DELETE", id),
  });

  server.register(app);

  server.listen({ port }, () => {
    console.log(`Worker on ${port}`);
  });
}
