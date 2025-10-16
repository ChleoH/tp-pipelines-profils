# 🧩 API Pipeline – Random User Profile Generator

This project creates a **pipeline of chained API calls** combining data from multiple services to generate a **complete random user profile**.  
It integrates the following APIs:

- [Randomuser.me](https://randomuser.me) → base user info (name, email, picture, location)  
- [Randommer.io](https://randommer.io) → phone number, IBAN, credit card, random name, pet name  
- [Quotable.io](https://api.quotable.io) → random inspirational quote  
- [JokeAPI](https://v2.jokeapi.dev) → random programming joke  

---

## 🚀 Features

- Fetches data from **multiple public APIs**  
- Chains asynchronous API calls with `Promise.all()`  
- Outputs a **single structured JSON object**  
- Includes basic timeout and error handling  
- Uses only one dependency (`dotenv`)

---

## 🧰 Requirements

- **Node.js 18+** (fetch is built-in)
- A **Randommer.io API key**  
  (free registration at [https://randommer.io](https://randommer.io))

---

## 🪄 Installation & Usage

### 1️⃣ Clone the repository
git clone https://github.com/<your-username>/tp-pipeline-profils.git
cd tp-pipeline-profils

2️⃣ Initialize the project
npm init -y

3️⃣ Install dependencies
npm i dotenv

4️⃣ Create a .env file
Add your Randommer API key:

RANDOMMER_API_KEY=YOUR_RANDOMMER_KEY_HERE

5️⃣ Run the script
node pipeline.mjs

🧩 Expected Output
{
  "user": {
    "name": "John Doe",
    "email": "john.doe@example.com",
    "gender": "male",
    "location": "Paris, France",
    "picture": "https://randomuser.me/api/portraits/men/1.jpg"
  },
  "phone_number": "+33 6 12 34 56 78",
  "iban": "FR1420041010050500013M02606",
  "credit_card": {
    "card_number": "4111111111111111",
    "card_type": "VISA",
    "expiration_date": "12/2026",
    "cvv": "123"
  },
  "random_name": "Alice",
  "pet": "Cat",
  "quote": {
    "content": "The only way to do great work is to love what you do.",
    "author": "Steve Jobs"
  },
  "joke": {
    "type": "Programming",
    "content": "Why do programmers prefer dark mode? Because light attracts bugs."
  }
}


📁 File Structure
tp-pipeline-profils/
│
├── pipeline.mjs        
├── .env                
├── package.json
└── README.md

⚙️ Notes
Ensure your Randommer API key is valid and the endpoints used are available on your plan.

If an endpoint returns 403 or 404, try alternative Randommer routes (some depend on account tier).

You can easily extend this pipeline to include other public APIs like:
- BoredAPI
- Dog CEO

