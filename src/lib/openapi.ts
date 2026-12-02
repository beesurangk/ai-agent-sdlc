/**
 * The API contract for the Farmart storefront, as an OpenAPI 3.1 document.
 *
 * Designed **from the pages that exist**, not from a database: every operation
 * below is there because some rendered affordance needs it. `x-ui-origin` cites
 * the component that asks the question, so an endpoint can be traced back to
 * the pixel that needs it — the same discipline `src/lib/site-map.ts` uses for
 * links.
 *
 * `x-implemented` is the honest part. Only `/api/hello` is built. Everything
 * else is a designed contract that `src/lib/data.ts` currently answers
 * in-process at render time, and it is marked `false` so `/docs` can say so
 * out loud rather than implying a backend exists.
 *
 * Served as JSON from `/api/openapi.json`; rendered at `/docs`.
 */

type HttpMethod = "get" | "post" | "patch" | "delete";

/** Loose by design — a schema object is arbitrary JSON Schema. */
export type SchemaObject = { [key: string]: unknown };

export type ParameterObject = {
  name: string;
  in: "query" | "path" | "header";
  required?: boolean;
  description: string;
  schema: SchemaObject;
};

/** Keyed by media type — not every response is JSON; `/api/schema.mmd` is text. */
export type MediaTypeMap = Record<
  string,
  { schema: SchemaObject; example?: unknown }
>;

export type ResponseObject = {
  description: string;
  content?: MediaTypeMap;
};

export type OperationObject = {
  operationId: string;
  summary: string;
  description: string;
  tags: string[];
  parameters?: ParameterObject[];
  requestBody?: {
    required: true;
    content: MediaTypeMap;
  };
  responses: Record<string, ResponseObject | { $ref: string }>;
  /** The component(s) that need this call, as `file:line` or component name. */
  "x-ui-origin": string[];
  /** False means "designed, not built" — the UI still reads `src/lib/data.ts`. */
  "x-implemented": boolean;
};

export type PathItemObject = Partial<Record<HttpMethod, OperationObject>>;

export type OpenApiDocument = {
  openapi: string;
  info: {
    title: string;
    version: string;
    summary: string;
    description: string;
    license: { name: string };
  };
  servers: { url: string; description: string }[];
  tags: { name: string; description: string }[];
  paths: Record<string, PathItemObject>;
  components: {
    schemas: Record<string, SchemaObject>;
    responses: Record<string, ResponseObject>;
  };
};

export const httpMethods: HttpMethod[] = ["get", "post", "patch", "delete"];

const problem = (status: string, description: string) => ({
  description,
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/Problem" },
      example: {
        type: `https://farmart.example/problems/${status}`,
        title: description,
        status: Number(status),
      },
    },
  },
});

export const openApiDocument: OpenApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "Farmart Storefront API",
    version: "0.1.0",
    summary: "Read and write endpoints behind the Farmart grocery storefront.",
    description: [
      "A contract designed backwards from the rendered UI. Every operation",
      "exists because a component on `/` or `/product/{id}` needs it, and each",
      "one cites that component in `x-ui-origin`.",
      "",
      "**Seven operations are implemented**, backed by SQLite: the homepage",
      "reads (`products`, `categories`, `brands`, `promotions`) and three",
      "`Meta` routes. `/` and `/search` are served from that database through",
      "`src/lib/db/queries.ts` — the same query layer the route handlers call,",
      "because a page cannot fetch its own HTTP API while it is being",
      "prerendered. Cart, wishlist, reviews and the per-product read are still",
      "contract only, and carry `x-implemented: false`.",
      "",
      "Three gaps in the UI drove the design. Two are now closed: products",
      "carry a `category`, so the tab strips filter, and `/search` ships an",
      "empty state and a failure state built on the `Problem` schema. The cart",
      "badge and total in `site-header.tsx` are still literals — those",
      "endpoints are specified and not yet built.",
      "",
      "Money is minor units of `currency` (integer cents) on the wire, so no",
      "float rounding reaches a price. The UI divides by 100 to render",
      "`$16.00`.",
    ].join("\n"),
    license: { name: "UNLICENSED" },
  },
  servers: [
    { url: "http://localhost:3000", description: "Local dev (`npm run dev`)" },
    { url: "/", description: "Same origin as the storefront" },
  ],
  tags: [
    {
      name: "Catalogue",
      description:
        "Products, categories and brands — everything the storefront reads to render a band.",
    },
    {
      name: "Cart",
      description:
        "The shared cart state the header badge and total are supposed to reflect.",
    },
    {
      name: "Wishlist",
      description: "The ♡ affordance on the header and in the buy box.",
    },
    {
      name: "Content",
      description:
        "Editorial surfaces: hero slides, navigation, the countdown promotion.",
    },
    { name: "Meta", description: "Health and the spec itself." },
  ],

  paths: {
    "/api/hello": {
      get: {
        operationId: "getHello",
        summary: "Liveness probe",
        description:
          "Returns a fixed greeting. The one operation in this document that is actually built; prerendered as static, so it also proves the route layer works under `cacheComponents`.",
        tags: ["Meta"],
        responses: {
          "200": {
            description: "A greeting.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["message"],
                  properties: { message: { type: "string" } },
                },
                example: { message: "Hello World" },
              },
            },
          },
        },
        "x-ui-origin": ["src/app/api/hello/route.ts"],
        "x-implemented": true,
      },
    },

    "/api/openapi.json": {
      get: {
        operationId: "getOpenApiDocument",
        summary: "This document",
        description:
          "The OpenAPI 3.1 document itself, served from `src/lib/openapi.ts`. `/docs` renders exactly this response — there is no second copy of the spec to drift.",
        tags: ["Meta"],
        responses: {
          "200": {
            description: "The OpenAPI document.",
            content: {
              "application/json": {
                schema: { type: "object", description: "An OpenAPI 3.1 document." },
              },
            },
          },
        },
        "x-ui-origin": ["src/components/docs/api-docs-body.tsx"],
        "x-implemented": true,
      },
    },

    "/api/schema.mmd": {
      get: {
        operationId: "getSchemaDiagram",
        summary: "The database schema as a Mermaid diagram",
        description:
          "An `erDiagram` of the SQLite catalogue, generated per request from `PRAGMA table_info` and `PRAGMA foreign_key_list` against the live file — so it cannot drift from the database the storefront queries. Text rather than JSON, because the point is to paste it into a Markdown fence or the Mermaid live editor. `/mermaid.html` renders it.",
        tags: ["Meta"],
        responses: {
          "200": {
            description: "Mermaid source, with row counts as comments.",
            content: {
              "text/vnd.mermaid": {
                schema: { type: "string" },
                example:
                  "erDiagram\n    CATEGORIES ||--o{ PRODUCTS : \"category_slug → slug\"\n",
              },
            },
          },
        },
        "x-ui-origin": ["public/mermaid.html", "src/lib/db/schema-diagram.ts"],
        "x-implemented": true,
      },
    },

    "/api/products": {
      get: {
        operationId: "listProducts",
        summary: "List or search products",
        description:
          "The one read behind every product rail. `rail` selects a homepage band (the id prefixes `ts-`, `bs-`, `jl-` in `src/lib/data.ts`); `category` is what the 14 product tabs need and cannot do today, because `Product` carries no category field; `q` is the header search box, which currently submits nowhere.",
        tags: ["Catalogue"],
        parameters: [
          {
            name: "rail",
            in: "query",
            description:
              "Homepage band to draw from. Omit for the whole catalogue.",
            schema: {
              type: "string",
              enum: ["top-savers", "best-sellers", "just-landing"],
            },
          },
          {
            name: "category",
            in: "query",
            description:
              "Category slug, as returned by `GET /api/categories`. Drives the tab strips.",
            schema: { type: "string" },
          },
          {
            name: "q",
            in: "query",
            description: "Free-text search over name and brand.",
            schema: { type: "string", minLength: 1, maxLength: 120 },
          },
          {
            name: "sort",
            in: "query",
            description: "Ordering. Defaults to the catalogue's own order.",
            schema: {
              type: "string",
              enum: ["relevance", "price-asc", "price-desc", "rating", "sold"],
              default: "relevance",
            },
          },
          {
            name: "page",
            in: "query",
            description: "1-based page number.",
            schema: { type: "integer", minimum: 1, default: 1 },
          },
          {
            name: "limit",
            in: "query",
            description:
              "Items per page. A rail shows 4–6, so the default matches the widest band.",
            schema: { type: "integer", minimum: 1, maximum: 60, default: 6 },
          },
        ],
        responses: {
          "200": {
            description:
              "A page of products. An empty `items` array is a valid answer and the UI owes it an empty state.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["items", "page"],
                  properties: {
                    items: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Product" },
                    },
                    page: { $ref: "#/components/schemas/PageInfo" },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
        },
        "x-ui-origin": [
          "src/app/api/products/route.ts",
          "src/lib/storefront.ts",
          "src/components/search/search-body.tsx",
          "src/components/search/search-load-more.tsx",
        ],
        "x-implemented": true,
      },
    },

    "/api/products/{id}": {
      get: {
        operationId: "getProduct",
        summary: "Get one product with its detail copy",
        description:
          "Backs `/product/{id}`. Returns the card fields plus the `detail` block the gallery, Description and Additional Info tabs render. Today `productDetail` is one shared object, so a glass storage jar claims it must be kept at 2–6°C; per-product `detail` is the fix, and the schema requires it per product rather than globally.",
        tags: ["Catalogue"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "Catalogue id, e.g. `ts-1`.",
            schema: { type: "string", pattern: "^(ts|bs|jl)-\\d+$" },
          },
        ],
        responses: {
          "200": {
            description: "The product.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProductWithDetail" },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
        },
        "x-ui-origin": [
          "src/app/product/[id]/page.tsx",
          "src/components/product/product-gallery.tsx",
          "src/components/product/product-info-tabs.tsx",
        ],
        "x-implemented": false,
      },
    },

    "/api/products/{id}/related": {
      get: {
        operationId: "listRelatedProducts",
        summary: "Related products",
        description:
          "The Related Products rail, and the self-loop edge on `/overview`. `getRelatedProducts` currently returns `slice(0, 6)` of everything else, which is why beef steak is related to soy milk; the contract states relatedness is by category then brand so the fix has somewhere to live.",
        tags: ["Catalogue"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "The product being viewed.",
            schema: { type: "string" },
          },
          {
            name: "limit",
            in: "query",
            description: "How many to return. The rail renders 6.",
            schema: { type: "integer", minimum: 1, maximum: 12, default: 6 },
          },
        ],
        responses: {
          "200": {
            description:
              "Products in the same category, then the same brand, excluding `id`.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["items"],
                  properties: {
                    items: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Product" },
                    },
                  },
                },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
        },
        "x-ui-origin": ["src/components/product/product-detail-body.tsx"],
        "x-implemented": false,
      },
    },

    "/api/products/{id}/reviews": {
      get: {
        operationId: "listProductReviews",
        summary: "Reviews and the rating breakdown",
        description:
          "The Reviews tab shows a count in its label (`Reviews (124)`) and nothing behind it. `summary` is what `Stars` needs — it renders a rating as an image of a number — and `items` is the list that tab is missing.",
        tags: ["Catalogue"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "The product reviewed.",
            schema: { type: "string" },
          },
          {
            name: "page",
            in: "query",
            description: "1-based page number.",
            schema: { type: "integer", minimum: 1, default: 1 },
          },
          {
            name: "limit",
            in: "query",
            description: "Reviews per page.",
            schema: { type: "integer", minimum: 1, maximum: 50, default: 10 },
          },
        ],
        responses: {
          "200": {
            description: "Rating summary and a page of reviews.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["summary", "items", "page"],
                  properties: {
                    summary: { $ref: "#/components/schemas/RatingSummary" },
                    items: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Review" },
                    },
                    page: { $ref: "#/components/schemas/PageInfo" },
                  },
                },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
        },
        "x-ui-origin": ["src/components/product/product-info-tabs.tsx:37"],
        "x-implemented": false,
      },
    },

    "/api/categories": {
      get: {
        operationId: "listCategories",
        summary: "Categories",
        description:
          "Three surfaces read one list today and disagree about it: `categories` (8, with emoji) draws the Browse by Category tiles, `shopByCategory` (10, strings) fills the mega-menu and the search `<select>`, and `bestSellerTabs` (7, different spellings — `Coffee & Teas` vs `Coffees and Teas`) draws the tabs. One endpoint with a `slug` ends the divergence.",
        tags: ["Catalogue"],
        parameters: [
          {
            name: "surface",
            in: "query",
            description:
              "Which surface is asking. Filters to the subset that surface shows, in its order.",
            schema: {
              type: "string",
              enum: ["tiles", "menu", "tabs", "search"],
            },
          },
        ],
        responses: {
          "200": {
            description: "Categories in display order.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["items"],
                  properties: {
                    items: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Category" },
                    },
                  },
                },
              },
            },
          },
        },
        "x-ui-origin": [
          "src/app/api/categories/route.ts",
          "src/components/storefront/browse-by-category.tsx",
          "src/components/search/search-body.tsx",
        ],
        "x-implemented": true,
      },
    },

    "/api/brands": {
      get: {
        operationId: "listFeaturedBrands",
        summary: "Featured brand cards",
        description:
          "The four cards in the Featured Brands band. `tone` is a background colour the band applies as a class today (`bg-[#6a4b9a]`); over the wire it is a hex value, because an API has no business shipping Tailwind class names.",
        tags: ["Catalogue"],
        responses: {
          "200": {
            description: "Brand cards in display order.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["items"],
                  properties: {
                    items: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Brand" },
                    },
                  },
                },
              },
            },
          },
        },
        "x-ui-origin": [
          "src/app/api/brands/route.ts",
          "src/components/storefront/featured-brands.tsx",
        ],
        "x-implemented": true,
      },
    },

    "/api/navigation": {
      get: {
        operationId: "getNavigation",
        summary: "Header navigation",
        description:
          "The main nav and the Shop By Category menu. Every entry renders `href=\"#\"` today — 36 dead links across the storefront — so `href` is required here and nullable only for an entry that exists to open a submenu.",
        tags: ["Content"],
        responses: {
          "200": {
            description: "Navigation trees for the header.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["main", "shopByCategory", "support"],
                  properties: {
                    main: {
                      type: "array",
                      items: { $ref: "#/components/schemas/NavItem" },
                    },
                    shopByCategory: {
                      type: "array",
                      items: { $ref: "#/components/schemas/NavItem" },
                    },
                    support: {
                      type: "object",
                      description:
                        "The phone block in the header and the one real `tel:` link in the footer.",
                      required: ["phone", "hours"],
                      properties: {
                        phone: { type: "string", examples: ["8 800 332 65-66"] },
                        hours: { type: "string", examples: ["Support 24/7"] },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "x-ui-origin": [
          "src/components/storefront/site-header.tsx:131",
          "src/components/storefront/site-footer.tsx:79",
        ],
        "x-implemented": false,
      },
    },

    "/api/promotions": {
      get: {
        operationId: "listPromotions",
        summary: "Hero slides and the countdown",
        description:
          "The two hero panels, the side promo and the Top Saver countdown pill. The pill is hardcoded and counts down to nothing; `endsAt` is the field that fixes it. Note `cacheComponents` fails the build on an unstable value during prerender, so a page that renders `endsAt` must read it client-side or accept a dynamic hole.",
        tags: ["Content"],
        parameters: [
          {
            name: "placement",
            in: "query",
            description: "Which slot is asking.",
            schema: {
              type: "string",
              enum: ["hero", "hero-side", "top-saver"],
            },
          },
        ],
        responses: {
          "200": {
            description: "Promotions for the requested placement.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["items"],
                  properties: {
                    items: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Promotion" },
                    },
                  },
                },
              },
            },
          },
        },
        "x-ui-origin": [
          "src/app/api/promotions/route.ts",
          "src/components/storefront/hero.tsx",
          "src/components/storefront/top-saver-today.tsx:4",
        ],
        "x-implemented": true,
      },
    },

    "/api/cart": {
      get: {
        operationId: "getCart",
        summary: "The cart",
        description:
          "What the header badge and total must be driven from. They are the literals `3` and `$2,690.50` today, and the critique scored visibility of system status 1/4 for it. `itemCount` and `total` are the two fields the header needs; everything else is for the `/cart` route that does not exist yet.",
        tags: ["Cart"],
        responses: {
          "200": {
            description:
              "The current cart. A new session gets an empty cart, not a 404.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Cart" },
              },
            },
          },
        },
        "x-ui-origin": ["src/components/storefront/site-header.tsx:96"],
        "x-implemented": false,
      },
      delete: {
        operationId: "clearCart",
        summary: "Empty the cart",
        description:
          "Removes every line. Destructive, so the UI must confirm first — `Dialog` with `tone=\"danger\"` is the specified pattern.",
        tags: ["Cart"],
        responses: {
          "200": {
            description: "The now-empty cart.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Cart" },
              },
            },
          },
        },
        "x-ui-origin": ["src/components/overlay/dialog.tsx"],
        "x-implemented": false,
      },
    },

    "/api/cart/items": {
      post: {
        operationId: "addCartItem",
        summary: "Add to cart",
        description:
          "Behind both Add To Cart buttons. Adding an id already in the cart increments that line rather than creating a second one, which is what `inCart` in `product-purchase.tsx` fakes locally. The response is the whole cart so the header can re-render from one round trip — the add-to-cart dialog's **View Cart** button currently just calls `onClose()`.",
        tags: ["Cart"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["productId", "quantity"],
                properties: {
                  productId: { type: "string", examples: ["ts-1"] },
                  quantity: { type: "integer", minimum: 1, examples: [2] },
                },
              },
              example: { productId: "ts-1", quantity: 2 },
            },
          },
        },
        responses: {
          "200": {
            description: "The cart after the add.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Cart" },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
          "409": { $ref: "#/components/responses/OutOfStock" },
          "422": { $ref: "#/components/responses/Unprocessable" },
        },
        "x-ui-origin": [
          "src/components/ui/product-card-actions.tsx:56",
          "src/components/product/product-purchase.tsx:57",
        ],
        "x-implemented": false,
      },
    },

    "/api/cart/items/{itemId}": {
      patch: {
        operationId: "updateCartItem",
        summary: "Change a line's quantity",
        description:
          "The quantity stepper, once it means anything. `quantity` is clamped against stock server-side; the client clamps too (`Math.min(product.stock, q + 1)`), and the server is the one that counts.",
        tags: ["Cart"],
        parameters: [
          {
            name: "itemId",
            in: "path",
            required: true,
            description: "Cart line id, not a product id.",
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["quantity"],
                properties: {
                  quantity: {
                    type: "integer",
                    minimum: 1,
                    description: "Use DELETE to remove a line, not quantity 0.",
                  },
                },
              },
              example: { quantity: 3 },
            },
          },
        },
        responses: {
          "200": {
            description: "The cart after the change.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Cart" },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
          "409": { $ref: "#/components/responses/OutOfStock" },
          "422": { $ref: "#/components/responses/Unprocessable" },
        },
        "x-ui-origin": ["src/components/product/product-purchase.tsx:25"],
        "x-implemented": false,
      },
      delete: {
        operationId: "removeCartItem",
        summary: "Remove a line",
        description:
          "The `Remove (n)` button, which opens the danger dialog first. Idempotent: removing a line that is already gone returns the cart, not a 404.",
        tags: ["Cart"],
        parameters: [
          {
            name: "itemId",
            in: "path",
            required: true,
            description: "Cart line id.",
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": {
            description: "The cart after the removal.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Cart" },
              },
            },
          },
        },
        "x-ui-origin": ["src/components/product/product-purchase.tsx:76"],
        "x-implemented": false,
      },
    },

    "/api/wishlist": {
      get: {
        operationId: "getWishlist",
        summary: "The wishlist",
        description:
          "The ♡ badge in the header reads `2` as a literal. Same shape of problem as the cart, one size smaller.",
        tags: ["Wishlist"],
        responses: {
          "200": {
            description: "The wishlist.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["itemCount", "items"],
                  properties: {
                    itemCount: { type: "integer", minimum: 0 },
                    items: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Product" },
                    },
                  },
                },
              },
            },
          },
        },
        "x-ui-origin": ["src/components/storefront/site-header.tsx:84"],
        "x-implemented": false,
      },
    },

    "/api/wishlist/items": {
      post: {
        operationId: "addWishlistItem",
        summary: "Add to wishlist",
        description:
          "The `♡ Add To Wishlist` button in the buy box, which has no handler at all today.",
        tags: ["Wishlist"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["productId"],
                properties: { productId: { type: "string", examples: ["bs-3"] } },
              },
              example: { productId: "bs-3" },
            },
          },
        },
        responses: {
          "200": {
            description:
              "The wishlist after the add. Adding twice is a no-op, not an error.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["itemCount", "items"],
                  properties: {
                    itemCount: { type: "integer", minimum: 0 },
                    items: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Product" },
                    },
                  },
                },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
        },
        "x-ui-origin": ["src/components/product/product-purchase.tsx:68"],
        "x-implemented": false,
      },
    },

    "/api/wishlist/items/{productId}": {
      delete: {
        operationId: "removeWishlistItem",
        summary: "Remove from wishlist",
        description:
          "Un-hearting. Keyed by product id rather than a line id, because a wishlist has no quantity.",
        tags: ["Wishlist"],
        parameters: [
          {
            name: "productId",
            in: "path",
            required: true,
            description: "The product to drop.",
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": {
            description: "The wishlist after the removal.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["itemCount", "items"],
                  properties: {
                    itemCount: { type: "integer", minimum: 0 },
                    items: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Product" },
                    },
                  },
                },
              },
            },
          },
        },
        "x-ui-origin": ["src/components/product/product-purchase.tsx:68"],
        "x-implemented": false,
      },
    },
  },

  components: {
    schemas: {
      Money: {
        type: "object",
        description:
          "An amount in minor units. `1600` with currency `USD` renders as `$16.00`.",
        required: ["amount", "currency"],
        properties: {
          amount: { type: "integer", examples: [1600] },
          currency: { type: "string", pattern: "^[A-Z]{3}$", examples: ["USD"] },
        },
      },

      Product: {
        type: "object",
        description:
          "Everything `ProductCard` draws. `category` is the field the repo's `Product` type is missing, and the reason 14 tabs filter nothing.",
        required: [
          "id",
          "brand",
          "name",
          "emoji",
          "rating",
          "reviews",
          "price",
          "sold",
          "stock",
          "category",
        ],
        properties: {
          id: { type: "string", examples: ["ts-1"] },
          brand: { type: "string", examples: ["Brand Name"] },
          name: {
            type: "string",
            examples: ["Soy Milk Original Unsweetened 300ml x 2x Pieces"],
          },
          emoji: {
            type: "string",
            description:
              "Stands in for product photography — the catalogue has none. A real image URL replaces this field, it does not join it.",
            examples: ["🥛"],
          },
          category: {
            type: "string",
            description: "Category slug from `GET /api/categories`.",
            examples: ["milks-and-dairies"],
          },
          rating: {
            type: "number",
            minimum: 0,
            maximum: 5,
            description:
              "Rendered by `Stars`, which has `role=\"img\"` and an `aria-label`.",
            examples: [5],
          },
          reviews: { type: "integer", minimum: 0, examples: [124] },
          price: { $ref: "#/components/schemas/Money" },
          oldPrice: {
            description: "Present only when discounted. Struck through in sale red.",
            oneOf: [
              { $ref: "#/components/schemas/Money" },
              { type: "null" },
            ],
          },
          discount: {
            description: "Percent off, as shown on the card badge.",
            type: ["integer", "null"],
            minimum: 1,
            maximum: 99,
            examples: [33],
          },
          sold: { type: "integer", minimum: 0, examples: [36] },
          stock: {
            type: "integer",
            minimum: 0,
            description:
              "Zero is the out-of-stock state the storefront has never rendered.",
            examples: [50],
          },
          unit: {
            type: ["string", "null"],
            description: "Pack size, e.g. `1 Box`. Not every product has one.",
            examples: ["1 Box"],
          },
        },
      },

      ProductWithDetail: {
        allOf: [
          { $ref: "#/components/schemas/Product" },
          {
            type: "object",
            required: ["detail"],
            properties: {
              detail: { $ref: "#/components/schemas/ProductDetail" },
            },
          },
        ],
      },

      ProductDetail: {
        type: "object",
        description:
          "Per-product body copy. Shared across the whole catalogue today, which is why a storage jar must be refrigerated.",
        required: ["gallery", "highlights", "specs", "shipping"],
        properties: {
          gallery: {
            type: "array",
            description: "Thumbnails, emoji until there is real imagery.",
            items: { type: "string" },
            examples: [["📦", "🧺", "🏷️", "🚚"]],
          },
          highlights: { type: "array", items: { type: "string" } },
          specs: {
            type: "array",
            items: { $ref: "#/components/schemas/LabelledValue" },
          },
          shipping: {
            type: "array",
            items: { $ref: "#/components/schemas/LabelledValue" },
          },
        },
      },

      LabelledValue: {
        type: "object",
        required: ["label", "value"],
        properties: {
          label: { type: "string", examples: ["Storage"] },
          value: { type: "string", examples: ["Keep refrigerated at 2–6°C"] },
        },
      },

      Category: {
        type: "object",
        required: ["slug", "name", "emoji", "productCount"],
        properties: {
          slug: { type: "string", examples: ["fruits-and-vegetables"] },
          name: { type: "string", examples: ["Fruits & Vegetables"] },
          emoji: { type: "string", examples: ["🍋"] },
          productCount: { type: "integer", minimum: 0, examples: [12] },
          featured: {
            type: "boolean",
            description:
              "The highlighted tile. Hardcoded to the second one today.",
            default: false,
          },
        },
      },

      Brand: {
        type: "object",
        required: ["label", "title", "emoji", "tone"],
        properties: {
          label: { type: "string", examples: ["SNACKSHUB"] },
          title: { type: "string", examples: ["New Snacks Release"] },
          emoji: { type: "string", examples: ["🍿"] },
          tone: {
            type: "string",
            pattern: "^#[0-9a-fA-F]{6}$",
            description:
              "Card background. Hex, not a class name — and never with white text on `--color-brand`, which measures 1.85:1.",
            examples: ["#6a4b9a"],
          },
          href: { type: ["string", "null"], examples: [null] },
        },
      },

      NavItem: {
        type: "object",
        required: ["label", "href", "children"],
        properties: {
          label: { type: "string", examples: ["Deals Today"] },
          href: {
            type: ["string", "null"],
            description:
              "Null means the entry only opens a submenu. A nav entry with neither `href` nor `children` is the dead link this field exists to prevent.",
            examples: ["/category/deals-today"],
          },
          children: {
            type: "array",
            items: { $ref: "#/components/schemas/NavItem" },
            default: [],
          },
        },
      },

      Promotion: {
        type: "object",
        required: ["id", "placement", "headline"],
        properties: {
          id: { type: "string", examples: ["hero-summer-juice"] },
          placement: {
            type: "string",
            enum: ["hero", "hero-side", "top-saver"],
          },
          headline: {
            type: "string",
            examples: ["Active Summer With Juice Milk 300ml"],
          },
          body: { type: ["string", "null"] },
          ctaLabel: { type: ["string", "null"], examples: ["Shop Now"] },
          ctaHref: { type: ["string", "null"] },
          emoji: { type: ["string", "null"], examples: ["🧃"] },
          endsAt: {
            type: ["string", "null"],
            format: "date-time",
            description:
              "What the countdown pill should count to. It counts to nothing today.",
          },
        },
      },

      RatingSummary: {
        type: "object",
        required: ["average", "count", "breakdown"],
        properties: {
          average: { type: "number", minimum: 0, maximum: 5, examples: [4.7] },
          count: { type: "integer", minimum: 0, examples: [124] },
          breakdown: {
            type: "object",
            description: "Review count per star value.",
            properties: {
              "1": { type: "integer", minimum: 0 },
              "2": { type: "integer", minimum: 0 },
              "3": { type: "integer", minimum: 0 },
              "4": { type: "integer", minimum: 0 },
              "5": { type: "integer", minimum: 0 },
            },
          },
        },
      },

      Review: {
        type: "object",
        required: ["id", "author", "rating", "body", "createdAt"],
        properties: {
          id: { type: "string" },
          author: { type: "string", examples: ["A. Shopper"] },
          rating: { type: "integer", minimum: 1, maximum: 5 },
          title: { type: ["string", "null"] },
          body: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
        },
      },

      CartItem: {
        type: "object",
        required: ["id", "product", "quantity", "lineTotal"],
        properties: {
          id: {
            type: "string",
            description: "Line id. Stable across quantity changes.",
            examples: ["line-1"],
          },
          product: { $ref: "#/components/schemas/Product" },
          quantity: { type: "integer", minimum: 1, examples: [2] },
          lineTotal: { $ref: "#/components/schemas/Money" },
        },
      },

      Cart: {
        type: "object",
        description:
          "The shared state the header is supposed to render. `itemCount` is the badge, `total` is the price beside it.",
        required: ["id", "items", "itemCount", "subtotal", "total"],
        properties: {
          id: { type: "string", examples: ["cart-01HX"] },
          items: {
            type: "array",
            items: { $ref: "#/components/schemas/CartItem" },
          },
          itemCount: {
            type: "integer",
            minimum: 0,
            description: "Sum of quantities, not number of lines.",
            examples: [3],
          },
          subtotal: { $ref: "#/components/schemas/Money" },
          shipping: {
            description: "Free over $50.00, per the shipping copy.",
            oneOf: [{ $ref: "#/components/schemas/Money" }, { type: "null" }],
          },
          total: { $ref: "#/components/schemas/Money" },
        },
      },

      PageInfo: {
        type: "object",
        required: ["page", "limit", "total", "hasMore"],
        properties: {
          page: { type: "integer", minimum: 1 },
          limit: { type: "integer", minimum: 1 },
          total: { type: "integer", minimum: 0 },
          hasMore: { type: "boolean" },
        },
      },

      Problem: {
        type: "object",
        description:
          "RFC 9457 problem details. The storefront has no error, empty or out-of-stock state anywhere — error recovery scored 0/4 — so every failure here is specified rather than left to the framework's unstyled 404.",
        required: ["type", "title", "status"],
        properties: {
          type: {
            type: "string",
            format: "uri",
            examples: ["https://farmart.example/problems/product-not-found"],
          },
          title: { type: "string", examples: ["Product not found"] },
          status: { type: "integer", examples: [404] },
          detail: {
            type: "string",
            examples: ["No product with id `ts-99` is in the catalogue."],
          },
          instance: { type: "string", examples: ["/api/products/ts-99"] },
          errors: {
            type: "array",
            description: "Field-level detail, for a 422.",
            items: {
              type: "object",
              required: ["field", "message"],
              properties: {
                field: { type: "string", examples: ["quantity"] },
                message: { type: "string", examples: ["Must be at least 1."] },
              },
            },
          },
        },
      },
    },

    responses: {
      BadRequest: problem("400", "The query parameters could not be read."),
      NotFound: problem("404", "No such resource."),
      OutOfStock: problem(
        "409",
        "Not enough stock to satisfy the requested quantity.",
      ),
      Unprocessable: problem("422", "The body failed validation."),
    },
  },
};

export type EndpointSummary = {
  path: string;
  method: Uppercase<HttpMethod>;
  operation: OperationObject;
};

/** Every operation flattened, in document order — what `/docs` lists. */
export function listEndpoints(
  doc: OpenApiDocument = openApiDocument,
): EndpointSummary[] {
  return Object.entries(doc.paths).flatMap(([path, item]) =>
    httpMethods
      .filter((method) => item[method])
      .map((method) => ({
        path,
        method: method.toUpperCase() as Uppercase<HttpMethod>,
        operation: item[method]!,
      })),
  );
}

/** Counts for the summary strip on `/docs`. */
export function specTotals(doc: OpenApiDocument = openApiDocument) {
  const endpoints = listEndpoints(doc);
  return {
    operations: endpoints.length,
    implemented: endpoints.filter((e) => e.operation["x-implemented"]).length,
    designed: endpoints.filter((e) => !e.operation["x-implemented"]).length,
    schemas: Object.keys(doc.components.schemas).length,
    tags: doc.tags.length,
  };
}
