import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SearchBody } from "@/components/search/search-body";
import { storefrontFixture } from "@/lib/fixtures";
import type { ApiProduct } from "@/lib/api/shapes";

const toApi = (product: (typeof storefrontFixture)["bestSellers"][number]): ApiProduct => ({
  id: product.id,
  brand: product.brand,
  name: product.name,
  emoji: product.emoji,
  category: product.category,
  rating: product.rating,
  reviews: product.reviews,
  price: { amount: Math.round(product.price * 100), currency: "USD" },
  oldPrice: product.oldPrice
    ? { amount: Math.round(product.oldPrice * 100), currency: "USD" }
    : null,
  discount: product.discount ?? null,
  sold: product.sold,
  stock: product.stock,
  unit: product.unit ?? null,
});

const items = storefrontFixture.bestSellers.map(toApi);

const categories = storefrontFixture.categories.map((category, i) => ({
  slug: category.slug,
  name: category.name,
  emoji: category.emoji,
  productCount: i % 3,
  featured: false,
}));

const meta = {
  title: "Search/SearchBody",
  component: SearchBody,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `
The whole of \`/search\` — the destination the header's search box had never
had. Submitting that form used to reload the page it was already on.

## Everything on the first screen works without JavaScript

The search form in the header is a plain \`GET\`, the category chips are links,
and the sort control is a \`<form method="get">\` with an **Apply** button. The
URL is the entire state of this page: \`/search?q=beef&category=raw-meats&sort=price-asc\`
renders the same screen for anyone it is sent to, and the server reads those
same three parameters out of \`searchParams\`.

Paging is the exception. \`SearchLoadMore\` calls \`GET /api/products\` from the
browser and appends to the grid, because a "load more" button that re-renders
the whole page is not load-more.

## Where the data comes from

SQLite, through \`src/lib/db/queries.ts\` — the same \`listProducts\` the route
handler calls. The page does not fetch its own API: during prerender that
would be the server making an HTTP request to itself. The shapes are the
API's, though (\`price\` as integer minor units), so the server-rendered half
and the client-fetched half speak one language.

## Two states that did not exist anywhere in this project

- **Empty.** A search with no matches explains why and offers two ways out.
  Error recovery scored 0/4 in the critique, and a fruitless search is the
  likeliest way anyone meets that.
- **Failure.** If the paging request fails, the problem's \`title\` is shown
  and the button becomes **Try again**. The API answers RFC 9457, so there is
  something real to display.

## Known gaps

The chip counts are the whole catalogue's counts, not counts within the
current query — \`GET /api/categories\` has no \`q\` parameter. Sorting by
relevance with a query present is still the catalogue's own order; there is no
scoring.
`,
      },
    },
  },
  argTypes: {
    query: {
      description:
        "The three URL parameters that define the result set: `q`, `category`, `sort`.",
    },
    categories: {
      description:
        "Chips to filter by, from `GET /api/categories?surface=search`. `productCount` is catalogue-wide.",
    },
    items: {
      description: "The first page of results, in API shape (money in cents).",
    },
    page: {
      description:
        "`PageInfo` from the query: page, limit, total and whether more exist. Drives the load-more button.",
    },
  },
} satisfies Meta<typeof SearchBody>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A query that matched, with more results than the first page holds. */
export const WithResults: Story = {
  args: {
    query: { q: "fresh", category: "", sort: "relevance" },
    categories,
    items,
    page: { page: 1, limit: 6, total: 14, hasMore: true },
  },
  parameters: {
    docs: {
      description: {
        story:
          "Six of fourteen rendered on the server; **Load more** fetches the rest from `/api/products`. In Storybook that route does not exist, so pressing it demonstrates the failure state instead — which is the more interesting half.",
      },
    },
  },
};

/** Browsing a category rather than searching for words. */
export const FilteredByCategory: Story = {
  args: {
    query: { q: "", category: categories[3].slug, sort: "price-asc" },
    categories,
    items: items.slice(0, 3),
    page: { page: 1, limit: 12, total: 3, hasMore: false },
  },
  parameters: {
    docs: {
      description: {
        story:
          "Reached from a Browse by Category tile. With no `q` the heading is the category name, the active chip is filled, and no load-more button appears because the first page holds everything.",
      },
    },
  },
};

/** Nothing matched — the state this project did not have anywhere. */
export const Empty: Story = {
  args: {
    query: { q: "unobtainium", category: "", sort: "relevance" },
    categories,
    items: [],
    page: { page: 1, limit: 12, total: 0, hasMore: false },
  },
  parameters: {
    docs: {
      description: {
        story:
          "Says what was searched, why it might have failed, and offers two concrete next steps rather than a bare “0 results”. The count line above still reads `0 products`, so the page agrees with itself.",
      },
    },
  },
};
