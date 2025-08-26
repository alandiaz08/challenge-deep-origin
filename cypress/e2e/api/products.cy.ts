/// <reference types="cypress" />
import { productsListSchema, productSchema, deleteResponseSchema } from "./schemas";

describe("DummyJSON Products API", () => {

  it("GET /products -> returns paginated list with correct shape", () => {
    cy.request("/products").then((res) => {
      expect(res.status).to.eq(200);
      cy.validateSchema(productsListSchema, res.body);
      expect(res.body).to.have.keys("products", "total", "skip", "limit");
      expect(res.body.products).to.be.an("array");
      expect(res.body.products.length).to.eq(res.body.limit);
    });
  });

  it("GET /products/1 -> returns single product with required fields", () => {
    cy.request("/products/1").then((res) => {
      expect(res.status).to.eq(200);
      cy.validateSchema(productSchema, res.body);
      expect(res.body.id).to.eq(1);
    });
  });

  it("GET /products/search?q=phone -> returns results that include the query", () => {
    const q = "phone";
    cy.request(`/products/search?q=${q}`).then((res) => {
      expect(res.status).to.eq(200);
      cy.validateSchema(productsListSchema, res.body);
      if (res.body.total > 0) {
        const containsQuery = res.body.products.some((p: any) => {
          const hay = `${p.title} ${p.description}`.toLowerCase();
          return hay.includes(q);
        });
        expect(containsQuery).to.be.true;
      }
    });
  });

  it("GET /products?limit=10&skip=10&select=title,price -> respects pagination and field selection", () => {
    cy.request("/products?limit=10&skip=10&select=title,price").then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.limit).to.eq(10);
      expect(res.body.skip).to.eq(10);
      expect(res.body.products).to.have.length(10);
      res.body.products.forEach((p: any) => {
        expect(p).to.have.all.keys("id", "title", "price");
      });
    });
  });

  it("GET /products?sortBy=title -> asc/desc are consistent", () => {
    const path = "/products?sortBy=title&limit=30";
    cy.request(`${path}&order=asc`).then((ascRes) => {
      expect(ascRes.status).to.eq(200);
      const ascTitles: string[] = ascRes.body.products.map((p: any) => String(p.title));

      cy.request(`${path}&order=desc`).then((descRes) => {
        expect(descRes.status).to.eq(200);
        const descTitles: string[] = descRes.body.products.map((p: any) => String(p.title));

        expect(new Set(ascTitles).size).to.eq(new Set(descTitles).size);
        ascTitles.forEach(t => expect(descTitles).to.include(t));

        expect(ascTitles[0]).to.eq(descTitles[descTitles.length - 1]);
        expect(ascTitles[ascTitles.length - 1]).to.eq(descTitles[0]);

        if (ascTitles.length > 1) {
          expect(ascTitles.join("|||")).to.not.eq(descTitles.join("|||"));
        }
      });
    });
  });

  it("GET /products/categories -> returns list of category objects", () => {
    cy.request("/products/categories").then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.be.an("array").and.not.be.empty;
      const first = res.body[0];
      expect(first).to.have.all.keys("slug", "name", "url");
    });
  });

  it("GET /products/category-list -> returns list of category slugs", () => {
    cy.request("/products/category-list").then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.be.an("array").and.not.be.empty;
      expect(res.body[0]).to.be.a("string");
    });
  });

  it("GET /products/category/smartphones -> returns filtered list", () => {
    cy.request("/products/category/smartphones").then((res) => {
      expect(res.status).to.eq(200);
      cy.validateSchema(productsListSchema, res.body);
      res.body.products.forEach((p: any) => {
        expect(p.category).to.eq("smartphones");
      });
    });
  });

  it("GET /products?limit=0 -> returns all items (length matches total)", () => {
    cy.request("/products?limit=0").then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.products.length).to.eq(res.body.total);
    });
  });

  it("POST /products/add -> simulates creation and returns new id + payload echo", () => {
    cy.fixture("newProduct.json").then((payload) => {
      cy.request("POST", "/products/add", payload).then((res) => {
        expect([200, 201]).to.include(res.status);

        expect(res.body.title).to.eq(payload.title);
        expect(res.body.description).to.eq(payload.description);
        expect(res.body.price).to.eq(payload.price);
        if (payload.brand !== undefined) expect(res.body.brand).to.eq(payload.brand);
        expect(res.body.category).to.eq(payload.category);
        expect(res.body.thumbnail).to.eq(payload.thumbnail);

        expect(res.body.images).to.be.an("array");
        if (Array.isArray(payload.images) && payload.images.length) {
          expect(res.body.images).to.include(payload.images[0]);
        }

        expect(res.body).to.have.property("id").and.to.be.a("number");
      });
    });
  });

  it("PUT /products/1 -> simulates full update and returns modified product", () => {
    cy.request("PUT", "/products/1", { title: "iPhone Galaxy +1" }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.title).to.eq("iPhone Galaxy +1");
      cy.validateSchema(productSchema, res.body);
    });
  });

  it("PATCH /products/1 -> simulates partial update and returns modified product", () => {
    cy.request("PATCH", "/products/1", { price: 9999.99 }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.price).to.eq(9999.99);
      cy.validateSchema(productSchema, res.body);
    });
  });

  it("DELETE /products/1 -> simulates deletion and returns isDeleted + deletedOn", () => {
    cy.request("DELETE", "/products/1").then((res) => {
      expect(res.status).to.eq(200);
      cy.validateSchema(deleteResponseSchema, res.body);
      expect(res.body.isDeleted).to.eq(true);
      expect(new Date(res.body.deletedOn).toString()).not.to.eq("Invalid Date");
    });
  });

  it("NEGATIVE: GET /products/999999 -> returns 404 for non-existing product", () => {
    cy.request({ url: "/products/999999", failOnStatusCode: false }).then((res) => {
      expect(res.status).to.be.oneOf([404, 400]);
    });
  });

});
