import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// --- FIREBASE CONFIG (YOUR CREDENTIALS) ---
const firebaseConfig = {
    apiKey: "AIzaSyDM0JrQ4ZxEB0c0rDyz3X_Ina275r5o7pk",
    authDomain: "myfullstackjournal.firebaseapp.com",
    projectId: "myfullstackjournal",
    storageBucket: "myfullstackjournal.firebasestorage.app",
    messagingSenderId: "374552887124",
    appId: "1:374552887124:web:31cc65b455de506a5d92c1",
    measurementId: "G-0S560RK2XY"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- AI REFLECTION ENGINE ---
function getDailyReflection() {
    const prompts = [
        "What was the highlight of your day?",
        "Name one challenge you conquered today.",
        "What are you most grateful for right now?",
        "How did you make someone smile today?",
        "What is your top priority for tomorrow?"
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
}

// --- UI SELECTION ---
const authSection = document.getElementById('auth-section');
const journalSection = document.getElementById('journal-section');
const aiDisplay = document.getElementById('ai-prompt-display');
const entriesList = document.getElementById('entries-list');

// --- LOAD ENTRIES (REAL-TIME) ---
function loadEntries(userId) {
    const q = query(collection(db, "entries"), where("uid", "==", userId), orderBy("timestamp", "desc"));
    
    onSnapshot(q, (snapshot) => {
        entriesList.innerHTML = "";
        snapshot.forEach((doc) => {
            const data = doc.data();
            const date = data.timestamp ? data.timestamp.toDate().toLocaleDateString() : "Saving...";
            
            const li = document.createElement('li');
            li.className = "entry-item";
            li.innerHTML = `<span class="entry-date">${date}</span><div class="entry-preview">${data.content.substring(0, 30)}...</div>`;
            entriesList.appendChild(li);
        });
    });
}

// --- AUTH STATE OBSERVER ---
onAuthStateChanged(auth, (user) => {
    if (user) {
        authSection.style.display = 'none';
        journalSection.style.display = 'block';
        aiDisplay.innerText = getDailyReflection();
        loadEntries(user.uid);
    } else {
        authSection.style.display = 'block';
        journalSection.style.display = 'none';
    }
});

// Auth Actions
document.getElementById('register-btn').onclick = () => {
    const email = document.getElementById('email').value;
    const pass = document.getElementById('password').value;
    createUserWithEmailAndPassword(auth, email, pass).catch(e => alert(e.message));
};

document.getElementById('login-btn').onclick = () => {
    const email = document.getElementById('email').value;
    const pass = document.getElementById('password').value;
    signInWithEmailAndPassword(auth, email, pass).catch(e => alert(e.message));
};

document.getElementById('logout-btn').onclick = () => signOut(auth);

// Save Action
document.getElementById('save-btn').onclick = async () => {
    const text = document.getElementById('entry-text').value;
    if(!text) return;
    try {
        await addDoc(collection(db, "entries"), {
            content: text,
            uid: auth.currentUser.uid,
            timestamp: serverTimestamp()
        });
        document.getElementById('entry-text').value = "";
    } catch (e) { alert(e.message); }
};