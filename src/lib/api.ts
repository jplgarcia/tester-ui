const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:6751';
const INSPECT_URL = `${BASE_URL}/inspect`;
const ADVANCE_URL = `${BASE_URL}/advance`;

export const api = {
  async sendInspect(payload: string) {
    try {
      const response = await fetch(INSPECT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      throw new Error(`Inspect failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  },

  async sendAdvance(payload: string) {
    try {
      const response = await fetch(ADVANCE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      throw new Error(`Advance failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  },

  async getNotices() {
    try {
      const response = await fetch(`${BASE_URL}/graphql`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `{
            notices(last: 100) {
              edges {
                node {
                  index
                  input { index }
                  payload
                }
              }
            }
          }`,
        }),
      });
      const data = await response.json();
      return data.data?.notices?.edges || [];
    } catch (error) {
      throw new Error(`Failed to fetch notices: ${error instanceof Error ? error.message : String(error)}`);
    }
  },

  async getVouchers() {
    try {
      const response = await fetch(`${BASE_URL}/graphql`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `{
            vouchers(last: 100) {
              edges {
                node {
                  index
                  input { index }
                  payload
                  proof
                }
              }
            }
          }`,
        }),
      });
      const data = await response.json();
      return data.data?.vouchers?.edges || [];
    } catch (error) {
      throw new Error(`Failed to fetch vouchers: ${error instanceof Error ? error.message : String(error)}`);
    }
  },
};
