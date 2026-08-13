import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API route for rendering
  app.post("/api/render", async (req, res) => {
    const { format, actions } = req.body;
    console.log(`Rendering ${format} with actions:`, actions);

    // Simulate rendering time
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Return a dummy file for now to verify the download flow
    res.setHeader('Content-Type', format === 'video' ? 'video/mp4' : 'image/gif');
    res.setHeader('Content-Disposition', `attachment; filename=mascot-export.${format === 'video' ? 'mp4' : 'gif'}`);
    res.send(Buffer.from('dummy-data-for-now'));
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
