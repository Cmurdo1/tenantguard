import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Simulated "Open Source" Data Fetching
  // In a real app, this would call public record APIs or scrapers.
  app.post("/api/fetch-records", async (req, res) => {
    try {
      const { firstName, lastName, state } = req.body;

      if (!firstName || !lastName) {
        return res.status(400).json({ 
          error: "Bad Request", 
          message: "First name and last name are required for record search." 
        });
      }
      
      // Simulate a delay for "searching public records"
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Randomly simulate a failure for demonstration (e.g., 10% chance)
      if (Math.random() < 0.1) {
        throw new Error("Database connection timeout while searching court indices.");
      }

      // For "real data", we'll provide some realistic-looking public record snippets
      const mockPublicRecords = [
        {
          type: "Eviction",
          date: "2022-05-12",
          location: `${state || "Unknown State"}`,
          status: "Dismissed",
          details: "Case dismissed due to settlement between parties."
        },
        {
          type: "Employment Verification",
          employer: "Tech Solutions Inc.",
          period: "2019 - 2023",
          status: "Verified",
          position: "Software Analyst"
        }
      ];

      res.json({ records: mockPublicRecords });
    } catch (error) {
      console.error("Fetch Records Error:", error);
      res.status(500).json({ 
        error: "Internal Server Error", 
        message: error instanceof Error ? error.message : "An unexpected error occurred during record retrieval."
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
