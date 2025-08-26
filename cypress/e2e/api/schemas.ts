export const productSchema = {
  type: "object",
  required: [
    "id",
    "title",
    "description",
    "category",
    "price",
    "rating",
    "stock",
    "thumbnail",
    "images"
  ],
  properties: {
    id: { type: "number" },
    title: { type: "string" },
    description: { type: "string" },
    category: { type: "string" },
    price: { type: "number" },
    discountPercentage: { type: "number", nullable: true },
    rating: { type: "number" },
    stock: { type: "number" },
    brand: { type: "string", nullable: true },
    sku: { type: "string", nullable: true },
    weight: { type: "number", nullable: true },
    dimensions: { type: "object", nullable: true },
    warrantyInformation: { type: "string", nullable: true },
    shippingInformation: { type: "string", nullable: true },
    availabilityStatus: { type: "string", nullable: true },
    reviews: { type: "array", nullable: true },
    returnPolicy: { type: "string", nullable: true },
    minimumOrderQuantity: { type: "number", nullable: true },
    meta: { type: "object", nullable: true },
    thumbnail: { type: "string" },
    images: { type: "array", items: { type: "string" } }
  },
  additionalProperties: true
} as const;

export const productsListSchema = {
  type: "object",
  required: ["products", "total", "skip", "limit"],
  properties: {
    products: {
      type: "array",
      items: productSchema
    },
    total: { type: "number" },
    skip: { type: "number" },
    limit: { type: "number" }
  },
  additionalProperties: true
} as const;

export const deleteResponseSchema = {
  type: "object",
  required: ["id", "isDeleted", "deletedOn"],
  properties: {
    id: { type: "number" },
    isDeleted: { type: "boolean" },
    deletedOn: { type: "string" }
  },
  additionalProperties: true
} as const;
