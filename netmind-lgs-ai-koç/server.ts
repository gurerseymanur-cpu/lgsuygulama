import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc 
} from "firebase/firestore";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Load dynamic Firebase Config
const firebaseConfigPath = path.join(process.cwd(), "firebase-applet-config.json");
if (!fs.existsSync(firebaseConfigPath)) {
  throw new Error("firebase-applet-config.json configuration is missing. Run set_up_firebase first.");
}

const firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, "utf8"));

// Initialize Firebase App & Firestore
const firebaseApp = initializeApp(firebaseConfig);
const firestoreDb = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

interface UserRecord {
  userId: string;
  username: string;
  passwordHash: string;
  school: string;
  xp: number;
  level: number;
  streak: number;
  totalQuestions: number;
  createdAt: string;
  updatedAt: string;
}

interface FriendshipRecord {
  id: string;
  senderId: string;
  senderUsername: string;
  senderLevel: number;
  senderXp: number;
  receiverId: string;
  receiverUsername: string;
  status: "pending" | "accepted";
  createdAt: string;
}

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// -------------------------------------------------------------
// Firestore Database Helper Functions
// -------------------------------------------------------------

// Retrieve profile by key (lowercase username)
async function getUser(username: string): Promise<UserRecord | null> {
  if (!username) return null;
  const lowercaseUsername = username.trim().toLowerCase();
  const pathForGet = `users/${lowercaseUsername}`;
  try {
    const docRef = doc(firestoreDb, "users", lowercaseUsername);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as UserRecord;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, pathForGet);
  }
}

// Save or Update user profile
async function saveUser(user: UserRecord): Promise<void> {
  const lowercaseUsername = user.username.trim().toLowerCase();
  const pathForWrite = `users/${lowercaseUsername}`;
  try {
    const docRef = doc(firestoreDb, "users", lowercaseUsername);
    await setDoc(docRef, user);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, pathForWrite);
  }
}

// Fetch list of all registered users
async function getLeaderboard(): Promise<UserRecord[]> {
  const pathForList = "users";
  try {
    const colRef = collection(firestoreDb, "users");
    const snap = await getDocs(colRef);
    const list: UserRecord[] = [];
    snap.forEach((d) => {
      list.push(d.data() as UserRecord);
    });
    return list.sort((a, b) => b.xp - a.xp);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, pathForList);
  }
}

// Get friendships involving query student
async function getFriendships(username: string): Promise<FriendshipRecord[]> {
  const pathForList = "friendships";
  try {
    const lowername = username.trim().toLowerCase();
    const colRef = collection(firestoreDb, "friendships");
    
    const snap = await getDocs(colRef);
    const list: FriendshipRecord[] = [];
    snap.forEach((d) => {
      const data = d.data() as FriendshipRecord;
      if (data.senderUsername.toLowerCase() === lowername || data.receiverUsername.toLowerCase() === lowername) {
        list.push(data);
      }
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, pathForList);
  }
}

// Static Health Status Endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "online", system: "LGS Prep Assistant", database: "Cloud Firestore" });
});

// 1. Auth Register Endpoint
app.post("/api/auth/register", async (req, res) => {
  try {
    const { username, password, school } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Kullanıcı adı ve şifre zorunludur!" });
    }

    const trimmedUsername = username.trim();
    const existingUser = await getUser(trimmedUsername);
    
    if (existingUser) {
      return res.status(400).json({ error: "Bu kullanıcı adı zaten alınmış!" });
    }

    const timestamp = new Date().toISOString();
    const newUser: UserRecord = {
      userId: "u_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      username: trimmedUsername,
      passwordHash: password,
      school: school || "Galatasaray Lisesi",
      xp: 0,
      level: 1,
      streak: 1,
      totalQuestions: 0,
      createdAt: timestamp,
      updatedAt: timestamp
    };

    await saveUser(newUser);

    const { passwordHash, ...safeProfile } = newUser;
    res.json({ success: true, profile: safeProfile });
  } catch (error) {
    console.error("Register error on Firestore:", error);
    res.status(500).json({ error: "Hesap oluşturulurken Firebase bağlantı hatası oluştu." });
  }
});

// 2. Auth Login Endpoint
app.post("/api/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Kullanıcı adı ve şifre zorunludur!" });
    }

    const userRecord = await getUser(username);

    if (!userRecord) {
      return res.status(404).json({ error: "Böyle bir kullanıcı bulunamadı! Lütfen 'Kayıt Ol' sekmesinden hesap oluşturun." });
    }

    if (userRecord.passwordHash !== password) {
      return res.status(401).json({ error: "Hatalı şifre!" });
    }

    const { passwordHash, ...safeProfile } = userRecord;
    res.json({ success: true, profile: safeProfile });
  } catch (error) {
    console.error("Login verification error on Firestore:", error);
    res.status(500).json({ error: "Giriş doğrulaması sırasında bir sunucu hatası oluştu." });
  }
});

// 3. Sync Stats Endpoint
app.post("/api/user/sync", async (req, res) => {
  try {
    const { username, xp, level, streak, totalQuestions, school } = req.body;
    if (!username) {
      return res.status(400).json({ error: "username parameter is required" });
    }

    const trimmedUsername = username.trim();
    const user = await getUser(trimmedUsername);

    if (user) {
      user.xp = xp !== undefined ? xp : user.xp;
      user.level = level !== undefined ? level : user.level;
      user.streak = streak !== undefined ? streak : user.streak;
      user.totalQuestions = totalQuestions !== undefined ? totalQuestions : user.totalQuestions;
      user.school = school !== undefined ? school : user.school;
      user.updatedAt = new Date().toISOString();

      await saveUser(user);
      const { passwordHash, ...safeProfile } = user;
      return res.json({ success: true, profile: safeProfile });
    } else {
      // Auto sync transition backfill
      const timestamp = new Date().toISOString();
      const newUser: UserRecord = {
        userId: "u_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
        username: trimmedUsername,
        passwordHash: "123456",
        school: school || "Galatasaray Lisesi",
        xp: xp || 0,
        level: level || 1,
        streak: streak || 1,
        totalQuestions: totalQuestions || 0,
        createdAt: timestamp,
        updatedAt: timestamp
      };
      
      await saveUser(newUser);
      const { passwordHash, ...safeProfile } = newUser;
      return res.json({ success: true, profile: safeProfile });
    }
  } catch (error) {
    console.error("Firestore synchronisation failure:", error);
    res.status(500).json({ error: "Performans senkronizasyon hatası." });
  }
});

// 4. Leaderboard List (Real records only!)
app.get("/api/leaderboard", async (req, res) => {
  try {
    const allUsers = await getLeaderboard();
    const leaders = allUsers.map(u => ({
      userId: u.userId,
      username: u.username,
      level: u.level,
      xp: u.xp,
      streak: u.streak,
      school: u.school,
      totalQuestions: u.totalQuestions
    }));

    res.json({ leaders });
  } catch (error) {
    console.error("Leaderboard retrieval err:", error);
    res.status(500).json({ error: "Öğrenci sıralaması alınamadı." });
  }
});

// 5. Get Friendships and list pending
app.get("/api/friends/:username", async (req, res) => {
  try {
    const { username } = req.params;
    const userRecord = await getUser(username);
    if (!userRecord) {
      return res.status(404).json({ error: "Kullanıcı bulunamadı" });
    }

    const friendships = await getFriendships(username);

    const enrichedFriends = await Promise.all(friendships.map(async (f) => {
      const isSender = f.senderUsername.toLowerCase() === username.trim().toLowerCase();
      const friendName = isSender ? f.receiverUsername : f.senderUsername;
      const friendRecord = await getUser(friendName);

      return {
        ...f,
        friendDetails: friendRecord ? {
          username: friendRecord.username,
          level: friendRecord.level,
          xp: friendRecord.xp,
          streak: friendRecord.streak,
          school: friendRecord.school,
          totalQuestions: friendRecord.totalQuestions
        } : {
          username: friendName,
          level: 1,
          xp: 0,
          streak: 1,
          school: "Bilinmiyor",
          totalQuestions: 0
        }
      };
    }));

    res.json({ friendships: enrichedFriends });
  } catch (error) {
    console.error("Enrich friendships failure:", error);
    res.status(500).json({ error: "Bağlantılı arkadaş bilgileri alınamadı." });
  }
});

// 6. Request Friendship
app.post("/api/friends/request", async (req, res) => {
  try {
    const { senderUsername, receiverUsername } = req.body;
    if (!senderUsername || !receiverUsername) {
      return res.status(400).json({ error: "Gönderici ve alıcı kullanıcı bilgileri eksik" });
    }

    const sName = senderUsername.trim();
    const rName = receiverUsername.trim();

    if (sName.toLowerCase() === rName.toLowerCase()) {
      return res.status(400).json({ error: "Kendinize arkadaşlık teklifi gönderemezsiniz!" });
    }

    const receiverRecord = await getUser(rName);
    if (!receiverRecord) {
      return res.status(404).json({ error: `${rName} isminde bir LGS öğrencisi kayıtlı değil!` });
    }

    const senderRecord = await getUser(sName);
    if (!senderRecord) {
      return res.status(404).json({ error: "Oturum açmış kullanıcı bulunamadı!" });
    }

    const friendId = `f_${sName.toLowerCase()}_${rName.toLowerCase()}`;
    const reverseFriendId = `f_${rName.toLowerCase()}_${sName.toLowerCase()}`;

    // Query both possible combinations
    const ref1 = doc(firestoreDb, "friendships", friendId);
    const ref2 = doc(firestoreDb, "friendships", reverseFriendId);

    const [snap1, snap2] = await Promise.all([getDoc(ref1), getDoc(ref2)]);

    if (snap1.exists() || snap2.exists()) {
      const existing = snap1.exists() ? snap1.data() as FriendshipRecord : snap2.data() as FriendshipRecord;
      if (existing.status === "accepted") {
        return res.status(400).json({ error: "Zaten bu kullanıcıyla arkadaşsınız!" });
      } else {
        return res.status(400).json({ error: "Zaten bekleyen bir arkadaşlık isteği mevcut!" });
      }
    }

    const newRequest: FriendshipRecord = {
      id: friendId,
      senderId: senderRecord.userId,
      senderUsername: senderRecord.username,
      senderLevel: senderRecord.level,
      senderXp: senderRecord.xp,
      receiverId: receiverRecord.userId,
      receiverUsername: receiverRecord.username,
      status: "pending",
      createdAt: new Date().toISOString()
    };

    await setDoc(ref1, newRequest);
    res.json({ success: true, friendship: newRequest });
  } catch (error) {
    console.error("LGS friendship request failure:", error);
    res.status(500).json({ error: "Arkadaşlık isteği gönderilemedi." });
  }
});

// 7. Accept Friendship Request
app.post("/api/friends/accept", async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).json({ error: "İstek ID'si eksik!" });
    }

    const docRef = doc(firestoreDb, "friendships", id);
    const snap = await getDoc(docRef);

    if (!snap.exists()) {
      return res.status(404).json({ error: "Arkadaşlık isteği bulunamadı!" });
    }

    await updateDoc(docRef, { status: "accepted" });
    const updated = (await getDoc(docRef)).data() as FriendshipRecord;

    res.json({ success: true, friendship: updated });
  } catch (error) {
    console.error("Accept friendship request error:", error);
    res.status(500).json({ error: "Teklif kabul edilemedi." });
  }
});

// 8. Delete Friendship relation (unfriend / deny request)
app.post("/api/friends/delete", async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).json({ error: "İlişki ID'si eksik!" });
    }

    const docRef = doc(firestoreDb, "friendships", id);
    const snap = await getDoc(docRef);

    if (snap.exists()) {
      await deleteDoc(docRef);
      return res.json({ success: true });
    }

    // Attempt deleting inverted pair key as well if client sent sender_receiver
    const parts = id.split("_");
    if (parts.length === 3) {
      const invertedId = `f_${parts[2]}_${parts[1]}`;
      const invertedRef = doc(firestoreDb, "friendships", invertedId);
      const snapInverted = await getDoc(invertedRef);
      if (snapInverted.exists()) {
        await deleteDoc(invertedRef);
        return res.json({ success: true });
      }
    }

    res.status(404).json({ error: "Arkadaşlık ilişkisi bulunamadı!" });
  } catch (error) {
    console.error("Delete friendship error:", error);
    res.status(500).json({ error: "Bağlantı kesilemedi." });
  }
});


// Configure Vite or Static Production Serve
async function startServer() {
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
    console.log(`Server successfully running on http://localhost:${PORT}`);
  });
}

startServer();
