/* eslint-disable @typescript-eslint/no-explicit-any */
export const searchCompany = async (searchQuery: string): Promise<any> => {
  const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${searchQuery}&country=India`;

  try {
  const response = await fetch(url, {
    method: "GET",
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    }
  });

  if (!response.ok) {
    throw new Error("Failed to fetch data from Yahoo Finance");
  }
  const data = await response.json();
  return data.quotes || [];
  } catch(error) {
    throw new Error(`Error fetching data: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}
