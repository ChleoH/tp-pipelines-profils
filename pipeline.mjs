import 'dotenv/config';

const RANDOMMER_API_KEY = process.env.RANDOMMER_API_KEY;
if (!RANDOMMER_API_KEY) {
  console.error('⛔️ Manque RANDOMMER_API_KEY dans .env');
  process.exit(1);
}

// --- utils ---
const timeoutMs = (ms) => {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(new Error('Timeout')), ms);
  return { signal: ctrl.signal, cancel: () => clearTimeout(id) };
};

async function safeJsonFetch(url, opts = {}, ms = 8000) {
  const t = timeoutMs(ms);
  try {
    const res = await fetch(url, { ...opts, signal: t.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} on ${url}`);
    return await res.json();
  } finally {
    t.cancel();
  }
}

function pick(obj, keys) {
  return keys.reduce((acc, k) => (obj?.[k] !== undefined ? (acc[k] = obj[k], acc) : acc), {});
}

// --- APIS ---
// 1) Randomuser (public, sans clé)
async function getRandomUser(nat = 'FR') {
  const data = await safeJsonFetch(`https://randomuser.me/api/?nat=${encodeURIComponent(nat)}`);
  const u = data.results?.[0];
  return {
    name: `${u.name.first} ${u.name.last}`,
    email: u.email,
    gender: u.gender,
    location: `${u.location.city}, ${u.location.country}`,
    picture: u.picture?.large
  };
}

// 2) Randommer.io (clé requise en header X-Api-Key)
// NB: Les chemins ci-dessous suivent la doc publique Randommer (peuvent évoluer).
// - Phone: /api/Phone/Generate?Country=FR&Quantity=1
// - IBAN:  /api/IBAN/Generate?Country=FR           (certains comptes exposent /api/IBAN?country=FR)
// - Card:  /api/Card  (option: type via query)     + /api/Card/Types
// - Name:  /api/Name?nameType=firstname|surname|fullname&quantity=1
// - Pet:   /api/Name/Pets?animalType=cat|dog&quantity=1 (selon la doc, exposé comme "Pet Names")
const rHeaders = { 'X-Api-Key': RANDOMMER_API_KEY };

async function getRandomPhoneFR() {
  // Exemple FR ; changez Country si besoin
  const data = await safeJsonFetch('https://randommer.io/api/Phone/Generate?Country=FR&Quantity=1', { headers: rHeaders });
  // l’API renvoie un tableau
  return Array.isArray(data) ? data[0] : String(data);
}

async function getRandomIBANFR() {
  // Deux variantes courantes existent côté Randommer ; on essaie l’une puis fallback sur l’autre.
  const tryUrls = [
    'https://randommer.io/api/IBAN/Generate?Country=FR',
    'https://randommer.io/api/IBAN?country=FR'
  ];
  for (const url of tryUrls) {
    try {
      const out = await safeJsonFetch(url, { headers: rHeaders });
      if (typeof out === 'string') return out;
      if (out?.iban) return out.iban;
    } catch (_) { /* next */ }
  }
  throw new Error('IBAN Randommer introuvable (vérifiez votre compte/plan ou l’endpoint).');
}

async function getRandomCard() {
  // On récupère une carte générique ; optionnellement, vous pouvez passer un type (VISA, MasterCard…)
  const data = await safeJsonFetch('https://randommer.io/api/Card', { headers: rHeaders });
  // La forme varie selon l’API ; on normalise
  const card = Array.isArray(data) ? data[0] : data;
  return {
    card_number: card?.cardNumber || card?.number || card?.card || '0000000000000000',
    card_type: card?.type || card?.brand || 'VISA',
    expiration_date: card?.expiration || card?.exp || card?.expirationDate || '12/2026',
    cvv: String(card?.cvv || card?.cvc || '123')
  };
}

async function getRandomName() {
  const data = await safeJsonFetch('https://randommer.io/api/Name?nameType=firstname&quantity=1', { headers: rHeaders });
  return Array.isArray(data) ? data[0] : String(data);
}

async function getRandomPet() {
  // Si /api/Name/Pets n’est pas activé sur votre compte, remplacez animalType ou fallback vers un autre type de nom.
  const tryUrls = [
    'https://randommer.io/api/Name/Pets?animalType=cat&quantity=1',
    'https://randommer.io/api/Name/Pets?animalType=dog&quantity=1'
  ];
  for (const url of tryUrls) {
    try {
      const arr = await safeJsonFetch(url, { headers: rHeaders });
      if (Array.isArray(arr) && arr[0]) return arr[0];
    } catch (_) { /* next */ }
  }
  // Fallback : un prénom simple si l’endpoint Pet n’est pas dispo sur votre plan
  const alt = await getRandomName();
  return alt;
}

// 3) Deux APIs « open source / publiques » supplémentaires
async function getRandomQuote() {
  const q = await safeJsonFetch('https://api.quotable.io/random');
  return { content: q.content, author: q.author };
}

async function getProgrammingJoke() {
  const j = await safeJsonFetch('https://v2.jokeapi.dev/joke/Programming?type=single');
  return { type: 'Programming', content: j.joke };
}

// --- orchestrateur ---
async function buildProfile() {
  const [user, phone, iban, card, randomName, pet, quote, joke] = await Promise.all([
    getRandomUser('FR'),          // FR par défaut (changez si besoin)
    getRandomPhoneFR(),
    getRandomIBANFR(),
    getRandomCard(),
    getRandomName(),
    getRandomPet(),
    getRandomQuote(),
    getProgrammingJoke()
  ]);

  return {
    user,
    phone_number: phone,
    iban,
    credit_card: card,
    random_name: randomName,
    pet,
    quote,
    joke
  };
}

// --- run ---
buildProfile()
  .then((profile) => {
    console.log(JSON.stringify(profile, null, 2));
  })
  .catch((err) => {
    console.error('Erreur pipeline:', err.message);
    process.exit(1);
  });
