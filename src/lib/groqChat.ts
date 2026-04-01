import { groq } from "./groq";

// Generate a reply with optional web search context.
export async function getGroqChatCompletion(userMessage: string) {
  const searchResults = await web_search(userMessage);
  const searchContext = searchResults.length
    ? `Use this web search context if it is helpful:\n${searchResults
        .map(
          (item, index) =>
            `${index + 1}. ${item.title}\n${item.snippet}\n${item.url}`
        )
        .join("\n\n")}`
    : "No web search context was available.";

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0,
    messages: [
      {
        role: "system",
        content:
          "You are a smart AI assistant. Use the provided web search context when it helps answer the user accurately.",
      },
      {
        role: "system",
        content: searchContext,
      },
      {
        role: "user",
        content: userMessage,
      },
    ],
  });

  return completion.choices[0]?.message?.content?.trim() || "No response from Groq.";
}

type WebSearchItem = {
  title: string;
  snippet: string;
  url: string;
};

export async function web_search(query: string): Promise<WebSearchItem[]> {
  if (!process.env.WEBSEARCH_API_KEY) {
    return [];
  }

  try {
    const response = await fetch("https://api.langsearch.com/v1/web-search", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.WEBSEARCH_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    const results = Array.isArray(data?.data?.webPages?.value)
      ? data.data.webPages.value
      : [];

    return results.slice(0, 3).map((item: any) => ({
      title: typeof item?.name === "string" ? item.name : "Untitled",
      snippet: typeof item?.snippet === "string" ? item.snippet : "",
      url: typeof item?.url === "string" ? item.url : "",
    }));
  } catch {
    return [];
  }
}
