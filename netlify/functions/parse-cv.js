exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST')   return { statusCode: 405, headers, body: 'Method not allowed' };

  try {
    const { cvText } = JSON.parse(event.body);
    if (!cvText) return { statusCode: 400, headers, body: JSON.stringify({ error: 'No CV text provided' }) };

    const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
    if (!ANTHROPIC_API_KEY) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'ANTHROPIC_API_KEY not configured' }) };
    }

    const prompt = `Tu es un expert en analyse de CV. Analyse le CV suivant et extrait toutes les informations dans un objet JSON structuré.

CV à analyser:
"""
${cvText}
"""

Retourne UNIQUEMENT un objet JSON valide (sans markdown, sans backticks) avec cette structure exacte:
{
  "name": "Nom complet",
  "jobTitle": "Titre du poste / métier principal (ex: INGÉNIEUR LOGICIEL, COMPTABLE)",
  "phone": "Numéro de téléphone",
  "email": "Email",
  "portfolio": "URL portfolio si présent",
  "github": "URL GitHub si présent",
  "linkedin": "URL LinkedIn si présent",
  "fne": "Numéro FNE si présent",
  "location": "Ville/Pays si présent",
  "yearsExp": "X ans d'expérience professionnelle (reformulé)",
  "about": "Résumé professionnel / À propos (si présent ou synthétisé)",
  "skills": ["compétence 1", "compétence 2", "..."],
  "education": [
    { "year": "2024", "degree": "Titre du diplôme", "institution": "École" }
  ],
  "professionalTraining": [
    { "duration": "6 mois", "title": "Titre de la formation", "institution": "Institution" }
  ],
  "internships": [
    { "period": "2022 (3 mois)", "company": "Nom entreprise", "role": "Service/Rôle", "tasks": ["tâche 1", "tâche 2"] }
  ],
  "experience": [
    { "period": "2023 - 2025", "company": "Nom entreprise", "role": "Poste", "tasks": ["tâche 1", "tâche 2"], "responsibility": "Chef de service (si mentionné)" }
  ],
  "projects": "Description des projets ou lien portfolio",
  "languages": ["Français (courant)", "Anglais (intermédiaire)"],
  "associativeLife": "Description vie associative si présente",
  "hobbies": ["loisir 1", "loisir 2"],
  "license": "Permis de conduire catégorie X si présent"
}

Si une information n'est pas présente, utilise null ou un tableau vide [].
Ne jamais inventer d'informations. Extrais uniquement ce qui est dans le CV.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const aiData = await response.json();
    if (!response.ok) throw new Error(aiData.error?.message || 'Claude API error');

    const rawText = aiData.content[0].text.trim();
    // Strip any accidental markdown fences
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsed  = JSON.parse(cleaned);

    return {
      statusCode: 200,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: true, data: parsed })
    };

  } catch (err) {
    console.error('Parse error:', err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message })
    };
  }
};
