const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:6751';
const APP_ADDRESS = process.env.NEXT_PUBLIC_APP_ADDRESS || '';

export const api = {
  async sendInspect(payload: string) {
    try {
      const url = APP_ADDRESS 
        ? `${BASE_URL}/inspect/${APP_ADDRESS}`
        : `${BASE_URL}/inspect`;
      
      const response = await fetch(url, {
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
      const url = APP_ADDRESS 
        ? `${BASE_URL}/advance/${APP_ADDRESS}`
        : `${BASE_URL}/advance`;
      
      const response = await fetch(url, {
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
      const appFilter = APP_ADDRESS ? `app: "${APP_ADDRESS}"` : '';
      const response = await fetch(`${BASE_URL}/graphql`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `{
            notices(${appFilter} last: 100) {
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
      const appFilter = APP_ADDRESS ? `app: "${APP_ADDRESS}"` : '';
      const response = await fetch(`${BASE_URL}/graphql`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `{
            vouchers(${appFilter} last: 100) {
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
