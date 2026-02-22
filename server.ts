import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { WebSocketServer, WebSocket } from "ws";
import { createServer } from "http";
import { Resend } from 'resend';
import fs from "fs/promises";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || 'ndis-secret-key-2024';
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const USERS_FILE = path.join(__dirname, "data", "users.json");
const PROFILES_FILE = path.join(__dirname, "data", "profiles.json");

// Helper to read/write data
async function readData(file: string) {
  try {
    const data = await fs.readFile(file, "utf-8");
    return JSON.parse(data);
  } catch (e) {
    return file === USERS_FILE ? [] : {};
  }
}

async function writeData(file: string, data: any) {
  try {
    const dir = path.dirname(file);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(file, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error(`Failed to write to ${file}:`, e);
    throw e;
  }
}

// In-memory store for shared workspaces (for real-time collaboration)
const workspaces: Record<string, { 
  state: any, 
  bannedUsers: Set<string>, 
  pausedUsers: Set<string>,
  ownerId: string 
}> = {};

async function startServer() {
  const app = express();
  const server = createServer(app);
  const wss = new WebSocketServer({ server });
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // Request logging
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
  });

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "No token provided" });

    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      req.userId = decoded.userId;
      next();
    } catch (e) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  // --- Auth Routes ---

  app.post("/api/auth/register", async (req, res) => {
    const { email, password, name } = req.body;
    const users = await readData(USERS_FILE);

    if (users.find((u: any) => u.email === email)) {
      return res.status(400).json({ error: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: nanoid(),
      email,
      password: hashedPassword,
      name,
      createdAt: Date.now()
    };

    users.push(newUser);
    await writeData(USERS_FILE, users);

    const token = jwt.sign({ userId: newUser.id }, JWT_SECRET, { expiresIn: '7d' });
    const { password: _, ...userWithoutPassword } = newUser;
    res.json({ user: userWithoutPassword, token });
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const users = await readData(USERS_FILE);

    const user = users.find((u: any) => u.email === email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword, token });
  });

  // --- Profile Routes ---

  app.get("/api/profiles", authenticate, async (req: any, res) => {
    const profilesMap = await readData(PROFILES_FILE);
    const userProfiles = profilesMap[req.userId] || [];
    res.json(userProfiles);
  });

  app.post("/api/profiles", authenticate, async (req: any, res) => {
    const profile = req.body;
    const profilesMap = await readData(PROFILES_FILE);
    const userProfiles = profilesMap[req.userId] || [];

    const existingIndex = userProfiles.findIndex((p: any) => p.id === profile.id);
    const now = Date.now();

    const profileToSave = {
      ...profile,
      updatedAt: now,
      createdAt: profile.createdAt || now
    };

    if (existingIndex >= 0) {
      userProfiles[existingIndex] = profileToSave;
    } else {
      userProfiles.push(profileToSave);
    }

    profilesMap[req.userId] = userProfiles;
    await writeData(PROFILES_FILE, profilesMap);
    res.json(profileToSave);
  });

  app.delete("/api/profiles/:id", authenticate, async (req: any, res) => {
    const { id } = req.params;
    const profilesMap = await readData(PROFILES_FILE);
    const userProfiles = profilesMap[req.userId] || [];

    const filtered = userProfiles.filter((p: any) => p.id !== id);
    profilesMap[req.userId] = filtered;
    await writeData(PROFILES_FILE, profilesMap);
    res.json({ success: true });
  });

  app.patch("/api/profiles/:id", authenticate, async (req: any, res) => {
    const { id } = req.params;
    const data = req.body;
    const profilesMap = await readData(PROFILES_FILE);
    const userProfiles = profilesMap[req.userId] || [];

    const index = userProfiles.findIndex((p: any) => p.id === id);
    if (index === -1) return res.status(404).json({ error: "Profile not found" });

    const updated = { ...userProfiles[index], ...data, updatedAt: Date.now() };
    userProfiles[index] = updated;
    profilesMap[req.userId] = userProfiles;
    await writeData(PROFILES_FILE, profilesMap);
    res.json(updated);
  });

  // --- Other API Routes ---

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/send-reset-code", async (req, res) => {
    const { email, code } = req.body;
    
    if (!resend) {
      console.log("Resend API key missing, logging code instead:", code);
      return res.json({ success: true, message: "Demo mode: Code logged to server console." });
    }

    try {
      const { data, error } = await resend.emails.send({
        from: 'NDIS Auto Plan <onboarding@resend.dev>',
        to: [email],
        subject: 'Your Password Reset Code',
        html: `
          <div style="font-family: sans-serif; padding: 20px; color: #334155;">
            <h2 style="color: #0d9488;">Password Reset Request</h2>
            <p>You requested to reset your password. Please use the following 6-digit code to proceed:</p>
            <div style="background: #f1f5f9; padding: 15px; border-radius: 10px; font-size: 24px; font-weight: bold; letter-spacing: 5px; text-align: center; margin: 20px 0;">
              ${code}
            </div>
            <p>This code will expire in 15 minutes.</p>
            <p style="font-size: 12px; color: #94a3b8; margin-top: 40px;">If you didn't request this, you can safely ignore this email.</p>
          </div>
        `,
      });

      if (error) {
        console.error("Resend Error:", error);
        return res.status(500).json({ success: false, error: error.message });
      }

      res.json({ success: true, data });
    } catch (err: any) {
      console.error("Email Error:", err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get("/api/workspace-info/:id", (req, res) => {
    const { id } = req.params;
    const workspace = workspaces[id];
    
    if (workspace) {
      let ownerName = "Unknown User";
      wss.clients.forEach((client: WebSocket & { roomId?: string, userId?: string, name?: string }) => {
        if (client.roomId === id && client.userId === workspace.ownerId) {
          ownerName = client.name || "Unknown User";
        }
      });

      res.json({ success: true, ownerName });
    } else {
      res.status(404).json({ success: false, error: "Workspace not found or inactive" });
    }
  });

  // WebSocket Logic (Presence & Sync)
  wss.on("connection", (ws: WebSocket & { roomId?: string, userId?: string, name?: string }) => {
    ws.on("message", (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === "join") {
          const { roomId, userId, name } = message;
          if (workspaces[roomId]?.bannedUsers.has(userId)) {
            ws.send(JSON.stringify({ type: "error", message: "You have been removed from this workspace." }));
            ws.close();
            return;
          }

          ws.roomId = roomId;
          ws.userId = userId;
          ws.name = name;
          
          if (!workspaces[roomId]) {
            workspaces[roomId] = { 
              state: null, 
              bannedUsers: new Set(), 
              pausedUsers: new Set(),
              ownerId: userId 
            };
          }
          
          if (workspaces[roomId].state) {
            ws.send(JSON.stringify({ type: "init", state: workspaces[roomId].state }));
          }
          
          wss.clients.forEach((client: WebSocket & { roomId?: string }) => {
            if (client !== ws && client.readyState === WebSocket.OPEN && client.roomId === roomId) {
              client.send(JSON.stringify({ type: "presence", userId, name, action: "join" }));
            }
          });
        }
        
        if (message.type === "sync") {
          const { roomId, state, userId } = message;
          if (!workspaces[roomId]) {
            workspaces[roomId] = { state: null, bannedUsers: new Set(), pausedUsers: new Set(), ownerId: userId };
          }
          if (workspaces[roomId].pausedUsers.has(userId)) return;
          workspaces[roomId].state = state;
          wss.clients.forEach((client: WebSocket & { roomId?: string, userId?: string }) => {
            if (client !== ws && client.readyState === WebSocket.OPEN && client.roomId === roomId) {
              if (!workspaces[roomId].pausedUsers.has(client.userId!)) {
                client.send(JSON.stringify({ type: "update", state: state }));
              }
            }
          });
        }

        if (message.type === "cursor") {
          const { roomId, userId, name, x, y } = message;
          if (workspaces[roomId]?.pausedUsers.has(userId)) return;
          wss.clients.forEach((client: WebSocket & { roomId?: string, userId?: string }) => {
            if (client !== ws && client.readyState === WebSocket.OPEN && client.roomId === roomId) {
              if (!workspaces[roomId].pausedUsers.has(client.userId!)) {
                client.send(JSON.stringify({ type: "cursor_update", userId, name, x, y }));
              }
            }
          });
        }
      } catch (e) {
        console.error("WS Message Error:", e);
      }
    });

    ws.on("close", () => {
      if (ws.roomId && ws.userId) {
        wss.clients.forEach((client: WebSocket & { roomId?: string }) => {
          if (client !== ws && client.readyState === WebSocket.OPEN && client.roomId === ws.roomId) {
            client.send(JSON.stringify({ type: "presence", userId: ws.userId, name: ws.name, action: "leave" }));
          }
        });
      }
    });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
