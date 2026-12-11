from typing import List
import httpx
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.parenting_guide import ParentingGuide, ParentingDoDont

LITTLE_STEPS_SYSTEM_PROMPT = """You are LittleSteps AI, a supportive parenting guidance assistant for parents raising children aged 1–10 years.
Always consider the child's age and developmental stage.
Provide a simple explanation, practical steps, what to do, what to avoid, and when to consult a professional.
Never diagnose a medical condition. Use warm, respectful, simple language."""


def retrieve_age_context(db: Session, age: int) -> str:
    guide = db.query(ParentingGuide).filter(ParentingGuide.age_years == age).first()
    if not guide:
        return f"Child age: {age} years."
    dos_donts = db.query(ParentingDoDont).filter(ParentingDoDont.guide_id == guide.id).limit(4).all()
    dd_text = "\n".join([f"- [{d.kind.upper()}] {d.title}: {d.better_approach}" for d in dos_donts])
    return (
        f"Age {age} ({guide.stage_name}) - Focus: {guide.main_focus}\n"
        f"What to expect: {guide.what_to_expect}\n"
        f"What to do: {guide.what_to_do}\n"
        f"What to avoid: {guide.what_to_avoid}\n"
        f"Key Do's & Don'ts:\n{dd_text}"
    )


def _smart_topic_response(question: str, age: int, stage: str) -> str:
    q = question.lower()

    if any(w in q for w in ["cry", "crying", "cries", "tears"]):
        return (
            f"**Why your {age}-year-old may be crying ({stage}):**\n"
            f"Crying is your child's way of saying they feel overwhelmed, tired, hungry, or need closeness.\n\n"
            f"**What you can do right now:**\n"
            f"- Check basic needs first (hunger, thirst, tired, discomfort).\n"
            f"- Sit at eye level, offer a calm hug, and use a soft voice: *'I'm right here with you.'*\n"
            f"- Move to a quiet, dimly lit space if they are overstimulated.\n\n"
            f"**What to avoid:**\n"
            f"- Avoid yelling or saying 'stop crying'—it increases their stress.\n\n"
            f"**When to seek help:** If crying is sudden, inconsolable, or paired with fever or pain, contact your pediatrician."
        )

    if any(w in q for w in ["sleep", "bedtime", "night", "wake", "nap"]):
        return (
            f"**Sleep & Bedtime Guidance for Age {age}:**\n"
            f"At {age} years old, a predictable wind-down routine signals the brain that it's time to rest.\n\n"
            f"**Practical 3-Step Bedtime Routine:**\n"
            f"1. **Dim the lights** and turn off screens 45 minutes before bed.\n"
            f"2. **Warm bath & pajamas** at the same time each evening.\n"
            f"3. **One calm bedtime story** and a cozy cuddle.\n\n"
            f"**What to avoid:**\n"
            f"- Avoid exciting rough play or sugary snacks right before bed."
        )

    if any(w in q for w in ["tantrum", "angry", "mad", "scream", "meltdown", "hit", "bite"]):
        return (
            f"**Handling Big Emotions & Tantrums (Age {age}):**\n"
            f"Tantrums happen when big feelings are stronger than your child's words or self-control.\n\n"
            f"**Practical Steps:**\n"
            f"- **Stay calm:** Your calm presence helps their nervous system settle.\n"
            f"- **Ensure safety:** Gently prevent hitting or throwing.\n"
            f"- **Name the feeling:** *'You're mad because playtime ended. It's okay to feel mad.'*\n"
            f"- **Offer 2 simple choices** once they are calm.\n\n"
            f"**What to avoid:**\n"
            f"- Avoid reasoning or lecturing mid-tantrum—wait until the storm passes."
        )

    if any(w in q for w in ["eat", "food", "vegetable", "picky", "meal", "hungry", "feed"]):
        return (
            f"**Picky Eating & Mealtime Tips (Age {age}):**\n"
            f"It is very common for {age}-year-olds to be cautious with new foods or vegetables.\n\n"
            f"**What you can try:**\n"
            f"- Serve one familiar food alongside a tiny portion of a new vegetable.\n"
            f"- Let your child help wash or stir food—kids eat what they help make!\n"
            f"- Keep mealtimes relaxed and screen-free.\n\n"
            f"**What to avoid:**\n"
            f"- Avoid forcing bites or using dessert as a bribe."
        )

    if any(w in q for w in ["speak", "talk", "speech", "word", "language"]):
        return (
            f"**Encouraging Speech & Communication (Age {age}):**\n"
            f"Every child develops language at their own pace, and daily conversation is the best boost.\n\n"
            f"**What you can do:**\n"
            f"- Narrate your day (*'Now we are putting on your blue shoes'*).\n"
            f"- Read picture books together and point to objects.\n"
            f"- Pause and give your child plenty of time to respond.\n\n"
            f"**When to seek help:** If you have concerns about hearing or speech milestones, consult your pediatrician or a speech therapist."
        )

    if any(w in q for w in ["potty", "toilet", "diaper"]):
        return (
            f"**Potty Training Readiness & Tips (Age {age}):**\n"
            f"Potty training works best when your child shows readiness signs (staying dry for 2+ hours, showing interest).\n\n"
            f"**What to do:**\n"
            f"- Let them sit on the potty for 2 minutes after meals.\n"
            f"- Celebrate effort, not just results.\n\n"
            f"**What to avoid:**\n"
            f"- Never shame or punish accidents—they are a normal part of learning."
        )

    if any(w in q for w in ["screen", "tv", "phone", "tablet", "ipad"]):
        return (
            f"**Healthy Screen Time Boundaries (Age {age}):**\n"
            f"Clear, predictable limits make screen transitions much easier.\n\n"
            f"**What to do:**\n"
            f"- Use a visual timer and give a 5-minute warning before turning screens off.\n"
            f"- Offer an exciting next activity (coloring, blocks, or outdoor play).\n\n"
            f"**What to avoid:**\n"
            f"- Avoid screens within 45 minutes of bedtime."
        )

    return (
        f"**Guidance for your {age}-year-old ({stage}):**\n"
        f"Thank you for asking about: *\"{question}\"*\n\n"
        f"**Simple Explanation:**\n"
        f"At age {age}, children are learning through daily routines, play, and your calm example. Every child grows at their own pace.\n\n"
        f"**Practical Steps You Can Try:**\n"
        f"- **Connect first:** Get down to eye level and listen warmly.\n"
        f"- **Keep it simple:** Use short, clear sentences and offer 2 simple choices.\n"
        f"- **Stay consistent:** Predictable daily rhythms help your child feel safe.\n\n"
        f"**When to Seek Extra Support:**\n"
        f"If this is an ongoing medical, behavioral, or developmental concern, please check in with your pediatrician."
    )


async def generate_parenting_response(
    db: Session,
    question: str,
    age: int,
    history: List[dict],
) -> str:
    context = retrieve_age_context(db, age)
    if settings.AI_API_KEY and settings.AI_API_KEY != "your_gemini_api_key_here":
        try:
            url = (
                f"https://generativelanguage.googleapis.com/v1beta/models/"
                f"{settings.AI_MODEL}:generateContent?key={settings.AI_API_KEY}"
            )
            history_text = "\n".join([f"{m['role'].capitalize()}: {m['content']}" for m in history[-6:]])
            prompt = (
                f"{LITTLE_STEPS_SYSTEM_PROMPT}\n\n"
                f"Verified Age Guidance Context:\n{context}\n\n"
                f"Recent Conversation:\n{history_text}\n\n"
                f"Parent Question (Child Age {age}): {question}"
            )
            payload = {"contents": [{"parts": [{"text": prompt}]}]}
            async with httpx.AsyncClient(timeout=20.0) as client:
                resp = await client.post(url, json=payload)
                if resp.status_code == 200:
                    data = resp.json()
                    candidates = data.get("candidates", [])
                    if candidates:
                        parts = candidates[0].get("content", {}).get("parts", [])
                        if parts and parts[0].get("text"):
                            return parts[0]["text"]
        except Exception:
            pass

    guide = db.query(ParentingGuide).filter(ParentingGuide.age_years == age).first()
    stage = guide.stage_name if guide else f"Age {age}"
    return _smart_topic_response(question, age, stage)
