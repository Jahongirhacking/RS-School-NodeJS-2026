import { test, beforeEach } from "node:test";
import assert from "node:assert";
import { buildApp } from "./helper";

let app: any;

beforeEach(async () => {
  app = await buildApp();
});

test("GET /api/products → empty array", async () => {
  const res = await app.inject({
    method: "GET",
    url: "/api/products",
  });

  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(JSON.parse(res.body), []);
});

test("POST → create product", async () => {
  const payload = {
    name: "Phone",
    description: "iPhone",
    price: 1000,
    category: "electronics",
    inStock: true,
  };

  const res = await app.inject({
    method: "POST",
    url: "/api/products",
    payload,
  });

  const body = JSON.parse(res.body);

  assert.strictEqual(res.statusCode, 201);
  assert.ok(body.id);
  assert.strictEqual(body.name, payload.name);
});

test("FULL CRUD FLOW", async () => {
  // CREATE
  const createRes = await app.inject({
    method: "POST",
    url: "/api/products",
    payload: {
      name: "Book",
      description: "JS book",
      price: 20,
      category: "books",
      inStock: true,
    },
  });

  const created = JSON.parse(createRes.body);
  const id = created.id;

  // GET by id
  const getRes = await app.inject({
    method: "GET",
    url: `/api/products/${id}`,
  });

  assert.strictEqual(getRes.statusCode, 200);

  // UPDATE
  const updateRes = await app.inject({
    method: "PUT",
    url: `/api/products/${id}`,
    payload: {
      name: "Book updated",
      description: "JS book",
      price: 25,
      category: "books",
      inStock: false,
    },
  });

  const updated = JSON.parse(updateRes.body);
  assert.strictEqual(updated.name, "Book updated");

  // DELETE
  const deleteRes = await app.inject({
    method: "DELETE",
    url: `/api/products/${id}`,
  });

  assert.strictEqual(deleteRes.statusCode, 204);

  // GET after delete
  const getAfterDelete = await app.inject({
    method: "GET",
    url: `/api/products/${id}`,
  });

  assert.strictEqual(getAfterDelete.statusCode, 404);
});
