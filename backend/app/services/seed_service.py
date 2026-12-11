from sqlalchemy.orm import Session

from app.models.parenting_guide import ParentingGuide, ParentingGuideTopic, ParentingDoDont
from app.models.animation import AnimationLesson
from app.models.story import StoryCategory, Story, StoryPage
from app.models.game import Game, GameQuestion, GameOption
from app.models.toy import ToyCategory, Toy
from app.models.parenting_task import ParentingTask
from app.services.seed_stories_50 import ensure_fifty_stories


AGE_GUIDES_DATA = [
    (1, "1 Year Old: Infancy to Toddlerhood", "Infancy to Toddlerhood", "Trust, safety, and exploration.",
     "Walking, first words, attachment, exploration, and separation anxiety.",
     "Childproof the home. Talk, read, and sing daily. Maintain consistent sleep and meal routines. Respond to the child's needs. Encourage safe exploration.",
     "Avoid leaving small choking hazards within reach. Avoid harsh scolding for normal curiosity. Avoid irregular sleep schedules."),
    (2, "2 Years Old: Early Toddlerhood", "Early Toddlerhood", "Independence and big emotions.",
     "Running, climbing, short sentences, tantrums, and saying no.",
     "Offer limited choices. Stay calm during tantrums. Name the child's feelings. Use clear and consistent boundaries. Encourage independence safely.",
     "Avoid yelling during tantrums. Avoid giving too many choices at once. Avoid comparing your child's speech or behavior to others."),
    (3, "3 Years Old: Preschool Readiness", "Preschool Readiness", "Imagination and social basics.",
     "Pretend play, curiosity, questions, social interaction, and potty-training readiness.",
     "Encourage imaginative play. Answer questions simply. Teach manners. Practice turn-taking. Praise effort and positive behavior.",
     "Avoid shaming potty accidents. Avoid dismissing endless 'why' questions. Avoid forcing sharing before they feel ready."),
    (4, "4 Years Old: Curious Explorer", "Curious Explorer", "Social skills and emotional regulation.",
     "Cooperative play, storytelling, testing limits, and developing fears.",
     "Teach simple coping skills. Give small responsibilities. Validate fears. Encourage communication. Maintain calming bedtime routines.",
     "Avoid mocking nighttime fears. Avoid inconsistent rules. Avoid over-scheduling their day without free play."),
    (5, "5 Years Old: Kindergarten Prep", "Kindergarten Prep", "Routine, confidence, and early learning.",
     "Longer attention spans, early reading, counting, and growing independence.",
     "Establish predictable routines. Encourage dressing and brushing teeth independently. Read together daily. Discuss the child's day. Build confidence.",
     "Avoid doing everything for them. Avoid pressuring academic perfection. Avoid skipping wind-down time before bed."),
    (6, "6 Years Old: Early School Years", "Early School Years", "School adjustment and friendships.",
     "Structured learning, peer relationships, and emotional fatigue after school.",
     "Provide downtime after school. Support friendship skills. Encourage kindness and empathy. Balance screen time with outdoor activities. Support homework without unnecessary pressure.",
     "Avoid overloading after-school hours. Avoid harsh homework battles. Avoid dismissing friendship worries."),
    (7, "7 Years Old: Growing Confidence", "Growing Confidence", "Responsibility and self-esteem.",
     "Stronger opinions, sensitivity to criticism, and growing interests.",
     "Avoid harsh criticism. Solve problems together. Introduce regular chores. Support hobbies. Encourage confidence.",
     "Avoid public embarrassment or sharp criticism. Avoid comparing grades or talents with siblings or peers."),
    (8, "8 Years Old: Independent Thinker", "Independent Thinker", "Social growth and resilience.",
     "Deeper friendships, academic challenges, comparison with others, and testing rules.",
     "Teach a growth mindset. Stay involved in school life. Encourage honest communication. Discuss fairness and peer pressure. Support emotional resilience.",
     "Avoid solving every peer conflict for them. Avoid labeling mistakes as failures."),
    (9, "9 Years Old: Pre-Teen Foundations", "Pre-Teen Foundations", "Identity and emotional maturity.",
     "More privacy, stronger opinions, mood changes, and desire for independence.",
     "Respect growing privacy. Maintain clear family rules. Teach digital safety. Discuss healthy boundaries. Maintain meaningful parent-child time.",
     "Avoid invading privacy without reason. Avoid lecturing instead of listening."),
    (10, "10 Years Old: Preparing for Adolescence", "Preparing for Adolescence", "Trust, values, and preparing for adolescence.",
     "Early puberty-related changes, peer influence, questioning rules, and deeper thinking.",
     "Shift from controlling to coaching. Listen more and lecture less. Discuss body changes. Teach respect and online safety. Encourage independent problem-solving. Reassure unconditional love.",
     "Avoidpower struggles over small preferences. Avoid avoiding conversations about growing up."),
]


def seed_database(db: Session) -> None:
    ensure_fifty_stories(db)
    if db.query(ParentingGuide).count() > 0:
        return

    # 1. Seed Parenting Guides (Ages 1-10)
    for age, title, stage, focus, expect, do_text, avoid_text in AGE_GUIDES_DATA:
        guide = ParentingGuide(
            age_years=age,
            title=title,
            stage_name=stage,
            main_focus=focus,
            overview=f"At age {age}, your child is in the {stage} stage, focusing on {focus.lower()} Remember that every child grows at their own unique pace.",
            what_to_expect=expect,
            what_to_do=do_text,
            what_to_avoid=avoid_text,
            daily_care=f"Keep a warm, predictable daily rhythm tailored for a {age}-year-old, balancing active play, rest, and connection.",
            feeding_nutrition="Offer colorful, balanced meals with patience. Avoid pressuring or bribing around food.",
            sleep_routine="Maintain a calm, screen-free wind-down routine 30–45 minutes before bedtime.",
            emotional_development="Name feelings gently and model calm regulation so your child learns emotional safety.",
            learning_play="Prioritize hands-on, age-appropriate play, storytelling, and curiosity-led exploration.",
            safety_guidance="Ensure age-appropriate supervision, safe spaces, and clear, calm safety boundaries.",
            communication_tips="Get down to eye level, listen with patience, and use simple, encouraging language.",
            is_featured=age in (1, 2, 3, 5),
        )
        db.add(guide)
        db.flush()

        db.add(ParentingGuideTopic(
            guide_id=guide.id,
            title=f"Sleep & Bedtime Routine for Age {age}",
            category="Sleep",
            summary=f"Gentle ways to help your {age}-year-old settle into restful sleep.",
            practical_steps="1. Dim lights 30 minutes before bed. 2. Read a calm story together. 3. Keep wake and sleep times consistent.",
            when_to_seek_help="Consult your pediatrician if snoring, persistent night terrors, or severe sleep disruption occurs.",
        ))
        db.add(ParentingDoDont(
            guide_id=guide.id,
            kind="do",
            title="Respond with Patience & Warmth",
            explanation="Calm responses help your child's nervous system settle and build lifelong trust.",
            example_situation="Your child spills water or refuses to put on shoes.",
            better_approach="Take a breath, acknowledge their feeling, and guide them step by step.",
            conversation_example="'I see you're frustrated. Let's wipe this up together and try again.'",
        ))
        db.add(ParentingDoDont(
            guide_id=guide.id,
            kind="dont",
            title="Avoid Shaming or Harsh Punishment",
            explanation="Shaming big emotions teaches fear rather than self-regulation.",
            example_situation="Your child cries loudly in public.",
            better_approach="Move to a quiet spot, offer comfort, and talk once calm.",
            conversation_example="'You're having a hard time right now. I'm right here with you.'",
        ))

    # 2. Seed Animation Lessons
    animations = [
        AnimationLesson(
            title="How to Brush Your Teeth",
            skill_tag="brush_teeth",
            age_min=2, age_max=6, duration_minutes=3, thumbnail_emoji="🪥",
            learning_objective="Make toothbrushing a fun, tear-free daily habit.",
            step_by_step="1. Pick a soft toothbrush together.\n2. Use a pea-sized drop of toothpaste.\n3. Brush in gentle circles for 2 minutes with a song.",
            parent_instructions="Let your child brush first, then gently take a turn to 'check for sugar bugs'.",
            what_to_do="Use a timer or favorite 2-minute song.",
            what_not_to_do="Do not force the brush or rush when they feel anxious.",
            example_conversation="'Let's count your shiny teeth! Can you roar like a lion so I can see the back ones?'",
            practice_activity="Brush together in front of the mirror tonight and award a star!",
        ),
        AnimationLesson(
            title="Potty Training Made Easy",
            skill_tag="potty_training",
            age_min=2, age_max=4, duration_minutes=4, thumbnail_emoji="🚽",
            learning_objective="Recognize readiness cues and build confidence without pressure.",
            step_by_step="1. Introduce the potty chair casually.\n2. Watch for readiness signs.\n3. Celebrate small tries without pressure.",
            parent_instructions="Keep reactions calm and encouraging, even when accidents happen.",
            what_to_do="Praise effort and sitting on the potty.",
            what_not_to_do="Never scold or shame for accidents.",
            example_conversation="'Your body is learning something new! Next time we'll try the potty.'",
            practice_activity="Read a potty-time story and practice sitting for 2 minutes after breakfast.",
        ),
        AnimationLesson(
            title="How to Handle Tantrums Calmly",
            skill_tag="tantrums",
            age_min=1, age_max=5, duration_minutes=4, thumbnail_emoji="💛",
            learning_objective="Stay calm and co-regulate when big emotions hit.",
            step_by_step="1. Ensure safety.\n2. Stay calm and quiet.\n3. Name the feeling once the storm passes.",
            parent_instructions="Your calm presence is the anchor your child needs during emotional overload.",
            what_to_do="Offer a hug or quiet space nearby.",
            what_not_to_do="Do not lecture or yell mid-tantrum.",
            example_conversation="'You really wanted that toy. It's okay to feel mad, and I'm here until you're ready.'",
            practice_activity="Practice 'smell the flower, blow the candle' breathing together when calm.",
        ),
        AnimationLesson(
            title="Building a Bedtime Routine",
            skill_tag="bedtime",
            age_min=1, age_max=8, duration_minutes=3, thumbnail_emoji="🌙",
            learning_objective="Create a predictable 3-step wind-down for peaceful sleep.",
            step_by_step="1. Warm bath or wash.\n2. Pajamas and brushing teeth.\n3. One calm bedtime story and cuddle.",
            parent_instructions="Keep the order identical every night so your child's brain recognizes sleep cues.",
            what_to_do="Dim lights and speak softly.",
            what_not_to_do="Avoid stimulating screens 45 minutes before bed.",
            example_conversation="'It's time for our cozy routine. Which story should we read tonight?'",
            practice_activity="Start the 3-step routine 15 minutes earlier tonight.",
        ),
    ]
    db.add_all(animations)

    # 3. Seed Story Categories & Stories
    cat_bedtime = StoryCategory(name="Bedtime Stories", slug="bedtime")
    cat_kindness = StoryCategory(name="Kindness & Empathy", slug="kindness")
    cat_courage = StoryCategory(name="Courage", slug="courage")
    db.add_all([cat_bedtime, cat_kindness, cat_courage])
    db.flush()

    s1 = Story(
        category_id=cat_kindness.id,
        title="The Kind Little Bunny",
        age_min=2, age_max=7, reading_time_minutes=4, cover_emoji="🐰",
        preview_text="Once upon a time, a little bunny named Pip discovered how small acts of kindness brighten the whole forest.",
        moral_lesson="Small acts of kindness make everyone's day warmer.",
        reflection_question="Who can you help or share a smile with tomorrow?",
        parent_conversation_prompt="Ask your child how Pip's friends felt when he helped them.",
        is_featured=True,
    )
    db.add(s1)
    db.flush()
    db.add_all([
        StoryPage(story_id=s1.id, page_number=1, content="Once upon a time, in a sunny meadow, lived a little bunny named Pip with soft, floppy ears."),
        StoryPage(story_id=s1.id, page_number=2, content="One morning, Pip saw Little Squirrel looking sad because his acorns had rolled down the hill."),
        StoryPage(story_id=s1.id, page_number=3, content="Pip hopped right over and helped gather every single acorn. 'Thank you, Pip!' smiled Squirrel."),
        StoryPage(story_id=s1.id, page_number=4, content="As the stars came out, Pip curled up in his cozy burrow, happy and warm inside. Goodnight, Pip!"),
    ])

    s2 = Story(
        category_id=cat_bedtime.id,
        title="The Starlight Blanket",
        age_min=1, age_max=6, reading_time_minutes=3, cover_emoji="🌟",
        preview_text="A gentle sleepy-time tale about a little cloud who tucks the forest animals in for the night.",
        moral_lesson="Nighttime is safe, quiet, and made for resting.",
        reflection_question="What is your favorite cozy thing about bedtime?",
        parent_conversation_prompt="Take three slow, deep breaths together before saying goodnight.",
        is_featured=True,
    )
    db.add(s2)
    db.flush()
    db.add_all([
        StoryPage(story_id=s2.id, page_number=1, content="High above the sleepy trees floated a soft, silver cloud carrying a blanket of starlight."),
        StoryPage(story_id=s2.id, page_number=2, content="First, the cloud tucked in the little bear cubs, who yawned a big, sleepy yawn."),
        StoryPage(story_id=s2.id, page_number=3, content="Now it's your turn to close your eyes, safe and warm under your cozy blanket. Sweet dreams!"),
    ])

    # 4. Seed Learning Games
    g_alpha = Game(title="Alphabet Learning", category="Alphabet", age_min=1, age_max=5, description="Click letters, hear sounds, and match pictures!", icon_emoji="🔤", is_featured=True)
    g_math = Game(title="Maths Challenge", category="Math", age_min=6, age_max=10, description="Fun addition and number puzzles!", icon_emoji="🔢", is_featured=True)
    g_animals = Game(title="Animal Friends", category="Animals", age_min=1, age_max=6, description="Discover animal names and friendly sounds!", icon_emoji="🦁", is_featured=True)
    db.add_all([g_alpha, g_math, g_animals])
    db.flush()

    q1 = GameQuestion(game_id=g_alpha.id, prompt="Which picture begins with the letter A?", audio_text="A is for Apple", hint="It's a crunchy red fruit!")
    db.add(q1)
    db.flush()
    db.add_all([
        GameOption(question_id=q1.id, label="Apple", emoji="🍎", is_correct=True),
        GameOption(question_id=q1.id, label="Ball", emoji="⚽", is_correct=False),
        GameOption(question_id=q1.id, label="Cat", emoji="🐱", is_correct=False),
    ])

    q2 = GameQuestion(game_id=g_math.id, prompt="What is 7 + 3?", audio_text="Seven plus three", hint="Count 3 steps forward from 7!")
    db.add(q2)
    db.flush()
    db.add_all([
        GameOption(question_id=q2.id, label="9", emoji="9️⃣", is_correct=False),
        GameOption(question_id=q2.id, label="10", emoji="🔟", is_correct=True),
        GameOption(question_id=q2.id, label="11", emoji="1️⃣", is_correct=False),
    ])

    q3 = GameQuestion(game_id=g_animals.id, prompt="Which animal says 'Roar'?", audio_text="Roar like a lion", hint="He has a big golden mane!")
    db.add(q3)
    db.flush()
    db.add_all([
        GameOption(question_id=q3.id, label="Lion", emoji="🦁", is_correct=True),
        GameOption(question_id=q3.id, label="Duck", emoji="🦆", is_correct=False),
        GameOption(question_id=q3.id, label="Frog", emoji="🐸", is_correct=False),
    ])

    # 5. Seed Toys
    seed_toys(db)

    # 6. Seed Daily Parenting Tasks
    db.add_all([
        ParentingTask(title="Read a story together before bed", description="Spend 10 calm minutes reading aloud.", instructions="Pick a favorite storybook, sit close, and talk about the pictures.", age_min=1, age_max=10, is_compulsory=True, category="Bonding"),
        ParentingTask(title="Provide balanced meals & hydration", description="Offer nutritious meals and water throughout the day.", instructions="Keep mealtimes calm and screen-free.", age_min=1, age_max=10, is_compulsory=True, category="Daily Care"),
        ParentingTask(title="Check home safety & hygiene", description="Ensure play areas are safe and hands are washed.", instructions="Make handwashing fun with a short song.", age_min=1, age_max=10, is_compulsory=True, category="Safety"),
        ParentingTask(title="Try a fun learning game", description="Play a 5-minute interactive game together.", instructions="Celebrate effort and keep it playful!", age_min=1, age_max=10, is_compulsory=False, category="Learning"),
        ParentingTask(title="Outdoor play or fresh air walk", description="Spend 20 minutes moving or exploring outside.", instructions="Notice nature together—clouds, leaves, or birds.", age_min=1, age_max=10, is_compulsory=False, category="Physical"),
    ])

    db.commit()


def seed_toys(db: Session) -> int:
    from app.services.toy_seed_data import TOY_CATEGORIES, TOY_CATALOG

    existing_cats = {c.name: c for c in db.query(ToyCategory).all()}
    for cat_name in TOY_CATEGORIES:
        if cat_name not in existing_cats:
            cat = ToyCategory(name=cat_name)
            db.add(cat)
            db.flush()
            existing_cats[cat_name] = cat

    existing_names = {t.name for t in db.query(Toy.name).all()}
    added = 0
    for (
        cat_name,
        name,
        age_min,
        age_max,
        skill_supported,
        environment,
        price_range,
        why_useful,
        safety_info,
        parent_instructions,
        emoji_icon,
        is_sensory,
    ) in TOY_CATALOG:
        if name not in existing_names:
            db.add(
                Toy(
                    category_id=existing_cats[cat_name].id,
                    name=name,
                    age_min=age_min,
                    age_max=age_max,
                    skill_supported=skill_supported,
                    environment=environment,
                    price_range=price_range,
                    why_useful=why_useful,
                    safety_info=safety_info,
                    parent_instructions=parent_instructions,
                    emoji_icon=emoji_icon,
                    is_sensory=is_sensory,
                )
            )
            added += 1
    db.commit()
    return added
