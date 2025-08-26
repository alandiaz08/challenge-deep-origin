# DummyJSON Deep Origin Challenge Product API Tests (Cypress + TypeScript)

API test suite for the **Products** endpoints of [DummyJSON](https://dummyjson.com/docs/products), built with **Cypress 13** and **TypeScript**.  
Includes **AJV** JSON-schema validation and a ready-to-use **GitHub Actions** CI workflow.

---

## 🎯 Challenge Scope

**Task:** “Write API tests for the Product API using TypeScript and Cypress.”  
**Target:** Validate `/products` endpoints (listing, detail, search, filters, sorting, and simulated CRUD) against the public DummyJSON docs.

> **Note:** DummyJSON simulates `POST/PUT/PATCH/DELETE`. Data is **not persisted**; responses echo changes or return deletion metadata. Tests are written with this behavior in mind.

---

## ⚙️ Tech Stack / Framework

- **Cypress 13** (API testing)
- **TypeScript** (typing & DX)
- **AJV** (JSON schema validation)
- **GitHub Actions** (CI)

**Key conventions**
- `baseUrl` = `https://dummyjson.com` (configured in `cypress.config.ts`)
- Custom command: `cy.validateSchema(schema, data)` via AJV

---

## ✅ Test Coverage

### Read / List / Search
- **GET `/products`**  
  Returns `200` with `{ products, total, skip, limit }`, and `products.length === limit`.
- **GET `/products/1`**  
  Returns `200` and matches **product** schema.
- **GET `/products/search?q=phone`**  
  Returns `200`. If results > 0, at least one item contains the query in `title` or `description`.
- **GET `/products?limit=10&skip=10&select=title,price`**  
  Respects pagination and **field selection** (each item has only `id`, `title`, `price`).
- **GET `/products?sortBy=title` (asc/desc consistency)**  
  Validates that `order=asc` and `order=desc` are **consistent** over the same set of items (robust to server collation differences).
- **GET `/products/categories`**  
  Returns `200` with an array of objects `{ slug, name, url }`.
- **GET `/products/category-list`**  
  Returns `200` with an array of slugs (`string`).
- **GET `/products/category/smartphones`**  
  Returns `200` and all items have `category = "smartphones"`.
- **GET `/products?limit=0`**  
  Returns **all** items (`products.length === total`).

### Write (Simulated by DummyJSON)
- **POST `/products/add`**  
  Returns `200` **or** `201`. Verifies generated `id`, scalar echoes, and that `images` includes the first sent entry.
- **PUT `/products/1`**  
  Simulated full update; verifies the change and matches product schema.
- **PATCH `/products/1`**  
  Simulated partial update; verifies the change.
- **DELETE `/products/1`**  
  Simulated delete; expects `{ id, isDeleted: true, deletedOn }`.

### Negative
- **GET `/products/999999`**  
  Expects `404` **or** `400` depending on the mock.

---

## 🔍 JSON Schema Validation (AJV)

Defined in `cypress/e2e/api/schemas.ts`:
- `productSchema` (does **not** require `brand`, since some items may omit it)
- `productsListSchema`
- `deleteResponseSchema`

Usage in specs:
```ts
cy.validateSchema(productsListSchema, res.body);

## 🚀 Setup & Run

### Requirements
- Node.js **>= 18**
- (Optional) Google Chrome. If not installed, remove `--browser chrome` from the `test` script in `package.json`.

### Install
```bash
npm install
npm test



