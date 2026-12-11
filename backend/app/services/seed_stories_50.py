from sqlalchemy.orm import Session
from app.models.story import Story, StoryCategory, StoryPage

FIFTY_STORIES = [
    ("The Kind Little Bunny", "🐰", 2, 6, "Kindness", "Pip the bunny helps Squirrel gather fallen acorns."),
    ("The Starlight Blanket", "🌟", 1, 5, "Bedtime", "A silver cloud tucks the forest animals in for sleep."),
    ("Beware the Friendly Dragon", "🐉", 4, 8, "Courage", "A misunderstood dragon just wanted to share warm tea."),
    ("Bubbling with Happiness", "🫖", 3, 7, "Gratitude", "A cheerful kettle teaches the village to share joy."),
    ("Carmen, The Little Farmer", "🌱", 4, 9, "Patience", "Carmen learns how seeds grow with water and care."),
    ("Chako Chaki the Sparrow", "🐦", 2, 6, "Friendship", "Two little sparrows build a cozy nest together."),
    ("The Whispering Willow", "🌳", 5, 9, "Listening", "A wise tree listens to the forest animals' worries."),
    ("Leo's Lost Roar", "🦁", 2, 6, "Confidence", "A shy lion cub finds his voice by helping a friend."),
    ("The Rainbow Painter", "🎨", 3, 7, "Creativity", "Maya paints the sky after a gentle spring rain."),
    ("Milo's Moonlit Boat", "⛵", 2, 6, "Imagination", "Milo sails across a dreamy river of stars."),
    ("The Sharing Tree", "🍎", 2, 6, "Sharing", "Animals learn that apples taste sweeter when shared."),
    ("Pippa's Red Boots", "🥾", 3, 7, "Curiosity", "Pippa splashes through puddles discovering tiny bugs."),
    ("The Sleepy Little Owl", "🦉", 1, 5, "Bedtime", "Ollie learns why nighttime is peaceful and safe."),
    ("Bramble Bear's Honey", "🐻", 3, 7, "Honesty", "Bramble admits a mistake and makes a new friend."),
    ("The Dancing Firefly", "✨", 2, 6, "Hope", "A tiny firefly lights the way home for lost beetles."),
    ("Toby's Tall Tower", "🧱", 2, 5, "Perseverance", "Toby rebuilds his block tower after it tumbles."),
    ("The Gentle Giant's Garden", "🌻", 4, 8, "Kindness", "A big giant grows flowers for the whole town."),
    ("Sunny the Little Sunflower", "🌞", 2, 6, "Growth", "Sunny stretches toward the morning light each day."),
    ("The Clever Little Fox", "🦊", 5, 9, "Problem Solving", "Foxy solves a riddle to cross the wooden bridge."),
    ("Bella's Butterfly Wings", "🦋", 3, 7, "Patience", "Bella waits calmly to see a caterpillar transform."),
    ("The Musical Frog", "🐸", 2, 6, "Joy", "Freddie's croaks turn into a pond-side symphony."),
    ("Nora's Paper Airplane", "✈️", 4, 8, "Imagination", "A paper plane carries kind notes across the yard."),
    ("The Little Red Train", "🚂", 2, 6, "Teamwork", "Train cars work together to climb the big hill."),
    ("Sammy's Lost Sock", "🧦", 2, 5, "Tidiness", "Sammy turns cleaning up into a fun treasure hunt."),
    ("The Brave Little Turtle", "🐢", 3, 7, "Courage", "Timmy takes slow, steady steps to reach the pond."),
    ("Cloudy the Curious Pup", "🐶", 2, 6, "Curiosity", "Cloudy sniffs out why the flowers smell so sweet."),
    ("The Magic Paintbrush", "🖌️", 5, 9, "Generosity", "A young artist paints food for hungry neighbors."),
    ("Luna's Lullaby", "🌙", 1, 4, "Bedtime", "The moon hums a soft song to sleepy kittens."),
    ("The Helpful Hedgehog", "🦔", 3, 7, "Kindness", "Hedgie carries berries to his elderly neighbor."),
    ("Oliver's Big Question", "❓", 4, 8, "Curiosity", "Oliver asks why the sky is blue and learns science."),
    ("The Golden Acorn", "🌰", 5, 9, "Wisdom", "Two squirrels learn that friendship is the real treasure."),
    ("Daisy's Rainy Day", "☔", 2, 6, "Optimism", "Daisy finds joy in indoor fort-building."),
    ("The Singing Whale", "🐋", 4, 8, "Empathy", "A gentle whale's song calms the stormy sea."),
    ("Max's First Bike Ride", "🚲", 4, 8, "Confidence", "Max wobbles, tries again, and finally glides!"),
    ("The Cozy Teapot", "🍵", 3, 7, "Warmth", "A teapot warms up cold travelers on a snowy night."),
    ("Penny's Pocket Pebbles", "🪨", 3, 6, "Mindfulness", "Penny collects smooth stones to stay calm."),
    ("The Little Ant's Big Lift", "🐜", 3, 7, "Teamwork", "Tiny ants move a giant crumb together."),
    ("Zara's Starry Telescope", "🔭", 6, 10, "Wonder", "Zara spots constellations from her backyard."),
    ("The Polite Penguin", "🐧", 2, 5, "Manners", "Pingu says please and thank you on the ice."),
    ("The Lost Feather", "🪶", 4, 8, "Honesty", "A bird returns a shiny feather to its rightful owner."),
    ("Kiko's Kite", "🪁", 4, 8, "Patience", "Kiko waits for the right breeze to fly his kite."),
    ("The Warm Scarf", "🧣", 2, 6, "Sharing", "Forest friends share one long scarf in winter."),
    ("Ruby's Reading Corner", "📚", 5, 9, "Learning", "Ruby discovers whole worlds inside library books."),
    ("The Laughing Brook", "💧", 3, 7, "Nature", "A little stream travels from the mountain to the sea."),
    ("Benny's Big Drum", "🥁", 2, 5, "Rhythm", "Benny learns when to play loud and when to play soft."),
    ("The Nighttime Train", "🌌", 1, 5, "Bedtime", "A quiet train carries dreams to every pillow."),
    ("Maya's Missing Smile", "😊", 3, 7, "Emotions", "Maya learns it's okay to feel sad before smiling again."),
    ("The Tiny Seed's Journey", "🌾", 4, 8, "Resilience", "A seed braves wind and rain to become a tall oak."),
    ("Echo the Mountain Goat", "🐐", 5, 9, "Courage", "Echo climbs carefully, one steady hoof at a time."),
    ("Goodnight, Little World", "🌍", 1, 4, "Bedtime", "Saying goodnight to the sun, trees, and cozy bed."),
]


def ensure_fifty_stories(db: Session) -> None:
    existing_titles = {s.title for s in db.query(Story.title).all()}
    if len(existing_titles) >= 50:
        return

    cat_map = {c.name: c.id for c in db.query(StoryCategory).all()}
    default_cat_id = next(iter(cat_map.values()), None)

    for idx, (title, emoji, age_min, age_max, theme, summary) in enumerate(FIFTY_STORIES):
        if title in existing_titles:
            continue
        story = Story(
            category_id=default_cat_id,
            title=title,
            age_min=age_min,
            age_max=age_max,
            reading_time_minutes=3 + (idx % 4),
            cover_emoji=emoji,
            preview_text=summary,
            moral_lesson=f"This story gently teaches {theme.lower()} for ages {age_min}–{age_max}.",
            reflection_question=f"What was your favorite part of '{title}'?",
            parent_conversation_prompt=f"Talk with your child about how {theme.lower()} shows up in their day.",
            is_featured=(idx < 3),
        )
        db.add(story)
        db.flush()
        db.add_all([
            StoryPage(story_id=story.id, page_number=1, content=f"{summary} It was a bright, peaceful day."),
            StoryPage(story_id=story.id, page_number=2, content=f"Along the way, they practiced {theme.lower()} and discovered how good it feels to care."),
            StoryPage(story_id=story.id, page_number=3, content="As evening arrived, everyone felt safe, loved, and ready for a peaceful rest. The end."),
        ])
    db.commit()
