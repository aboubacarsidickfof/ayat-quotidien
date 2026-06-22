// generate.js
// Génère une nouvelle méditation quotidienne (verset + réflexion) via l'API Claude
// et l'ajoute à data/publications.json
//
// Nécessite la variable d'environnement ANTHROPIC_API_KEY (fournie en secret GitHub Action)

import fs from "fs";
import path from "path";

const DATA_PATH = path.join(process.cwd(), "data", "publications.json");
const API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-6";

function loadExisting() {
  if (!fs.existsSync(DATA_PATH)) return [];
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

async function generateEntry(existing) {
  const usedThemes = existing.map((e) => e.theme).join(", ") || "aucun encore";
  const usedRefs = existing.map((e) => e.reference).join(", ") || "aucune encore";

  const systemPrompt = `Tu rédiges du contenu pour un site de méditation islamique intitulé "Ayât — les signes du jour".
Chaque publication présente UN verset du Coran et une courte réflexion qui relie ce verset à un signe observable dans la création (nature, cosmos, corps humain, comportement animal, phénomène physique, etc.), dans un esprit de contemplation (tafakkur) sobre et respectueux.

Règles strictes :
- Choisis un verset authentique et vérifiable du Coran, différent de ceux déjà utilisés : ${usedRefs}.
- Choisis un thème différent de ceux déjà traités : ${usedThemes}.
- La traduction française doit être une reformulation fidèle au sens, dans tes propres mots (pas une copie mot pour mot d'une traduction publiée).
- Le texte arabe doit être exact et correctement vocalisé si possible.
- La réflexion doit rester factuelle et mesurée : pas de ton prêcheur, pas de polémique, pas de comparaison dépréciative envers d'autres croyances ou la science. L'objectif est l'émerveillement, pas la démonstration forcée.
- Longueur de la réflexion : 3 à 5 phrases.
- Réponds STRICTEMENT en JSON valide, sans aucun texte avant ou après, avec exactement ces clés :
{
  "theme": "...",
  "arabic": "...",
  "reference": "Sourate X (NN), verset Y",
  "traduction_fr": "...",
  "reflexion_fr": "..."
}`;

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 800,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: "Génère la méditation du jour au format JSON demandé.",
        },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Erreur API Anthropic (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const textBlock = data.content.find((b) => b.type === "text");
  if (!textBlock) throw new Error("Pas de bloc texte dans la réponse de l'API.");

  const cleaned = textBlock.text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned);
  parsed.date = todayIso();
  return parsed;
}

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("ANTHROPIC_API_KEY manquante. Ajoute-la comme secret GitHub.");
    process.exit(1);
  }

  const existing = loadExisting();

  if (existing.some((e) => e.date === todayIso())) {
    console.log("Une méditation existe déjà pour aujourd'hui. Rien à faire.");
    return;
  }

  console.log("Génération de la méditation du jour...");
  const entry = await generateEntry(existing);
  existing.push(entry);

  fs.mkdirSync(path.dirname(DATA_PATH), { recursive: true });
  fs.writeFileSync(DATA_PATH, JSON.stringify(existing, null, 2), "utf-8");
  console.log(`Méditation ajoutée pour le ${entry.date} : "${entry.theme}"`);
}

main().catch((err) => {
  console.error("Échec de la génération :", err);
  process.exit(1);
});
