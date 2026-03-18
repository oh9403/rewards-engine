// ═══════════════════════════════════════════════════
// WebMCP — Expose prototype tools to AI agents
// https://webmachinelearning.github.io/webmcp/
// ═══════════════════════════════════════════════════
import { brands } from './data.js';
import { switchPage, currentPage } from './state.js';

export function initWebMCP() {
  if (!navigator.modelContext) return;

  navigator.modelContext.registerTool({
    name: 'switch_page',
    description: 'Navigate to a different page tab (Home, Cashback, or Gift Cards)',
    inputSchema: {
      type: 'object',
      properties: {
        page: {
          type: 'string',
          enum: ['home', 'cashback', 'giftcards'],
          description: 'The page to navigate to',
        },
      },
      required: ['page'],
    },
    execute: ({ page }) => {
      switchPage(page);
      return { success: true, page };
    },
  });

  navigator.modelContext.registerTool({
    name: 'get_prototype_info',
    description: 'Get the current active page and brand counts',
    inputSchema: { type: 'object', properties: {} },
    execute: () => ({
      currentPage,
      brandCount: {
        cashback: brands.cashback.length,
        giftcards: brands.giftcards.length,
      },
    }),
  });

  navigator.modelContext.registerTool({
    name: 'search_brands',
    description: 'Search available brands by name across cashback and gift card categories',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query to match against brand names',
        },
      },
      required: ['query'],
    },
    execute: ({ query }) => {
      const q = query.toLowerCase();
      return {
        cashback: brands.cashback.filter(b => b.name.toLowerCase().includes(q)),
        giftcards: brands.giftcards.filter(b => b.name.toLowerCase().includes(q)),
      };
    },
  });
}
