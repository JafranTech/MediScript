import { useMutation } from "@tanstack/react-query";
import { api, type AnalysisResponse } from "@shared/routes";
import { analysisResponseSchema } from "@shared/schema";

interface AnalyzeParams {
  text?: string;
  image?: File;
}

export function useAnalyzeMedicine() {
  return useMutation({
    mutationFn: async ({ text, image }: AnalyzeParams) => {
      const formData = new FormData();
      if (text) formData.append("text", text);
      if (image) formData.append("image", image);

      // We can't use the standard JSON fetcher here because we need to send FormData
      // api.analyze.process.path is '/api/analyze'
      const res = await fetch(api.analyze.process.path, {
        method: api.analyze.process.method,
        body: formData,
        // Don't set Content-Type header manually, let browser set it with boundary for FormData
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Failed to analyze medicine");
      }

      const data = await res.json();
      
      // Validate response with Zod schema
      return analysisResponseSchema.parse(data);
    },
  });
}
