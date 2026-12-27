// Puzzles written by hand for Fours, Word Trails and Quick Cross. make-handmade.mjs checks them and writes web/puzhand.js.
// Only add to the ends of these lists: the day number picks the entry.

// Fours: four groups, easiest first. Title: words.
export const fours=`
Bread: RYE, PITA, NAAN, BAGEL | They have keys: PIANO, LAPTOP, MAP, JANITOR | Say softly: WHISPER, MURMUR, MUMBLE, BREATHE | ___ roll: EGG, DRUM, BARREL, EYE
Planets: MERCURY, SATURN, MARS, VENUS | In a golf bag: WEDGE, DRIVER, PUTTER, TEE | Metals: IRON, GOLD, TIN, COPPER | Silver ___: WARE, LINING, SPOON, SCREEN
In a castle: MOAT, TOWER, KEEP, THRONE | Card games: BRIDGE, RUMMY, HEARTS, SNAP | Break suddenly: CRACK, POP, BURST, SPLIT | At the dentist: CROWN, FILLING, BRACES, ROOT
Pasta: PENNE, ORZO, RIGATONI, LINGUINE | Hit: BEAT, STRIKE, PUNCH, SLAP | Weights: POUND, OUNCE, TON, GRAM | Bowling alley sights: PIN, LANE, SPARE, SHOES
In the military: ARMY, NAVY, MARINES, GUARD | Makeup: BLUSH, LINER, GLOSS, PRIMER | Kinds of blue: ROYAL, BABY, POWDER, MIDNIGHT | ___ diving: SKY, SCUBA, CLIFF, DEEP
Pancake toppings: SYRUP, BUTTER, BERRIES, HONEY | Left by a fire: SMOKE, EMBERS, SOOT, COALS | Trees: ASH, ELM, MAPLE, WILLOW | Parts of a hand: PALM, KNUCKLE, THUMB, NAIL
Dips: HUMMUS, GUACAMOLE, RANCH, QUESO | Places to live: COTTAGE, CABIN, BUNGALOW, CONDO | Playground fun: SLIDE, SEESAW, SANDBOX, MONKEY BARS | Dances: SALSA, TANGO, WALTZ, SWING
Rodents: RAT, HAMSTER, SQUIRREL, GERBIL | Computer gear: MOUSE, MONITOR, KEYBOARD, PRINTER | Keep an eye on: OBSERVE, TRACK, SURVEY, FOLLOW | Musical ___: CHAIRS, NOTE, SCORE, THEATRE
Bodies of water: LAKE, POND, RIVER, OCEAN | Hot drinks: COFFEE, COCOA, CHAI, CIDER | Insects: ANT, WASP, MOTH, BEETLE | They sound like letters: TEA, SEA, BEE, PEA
For making desserts: DOUGH, FROSTING, CRUST, GLAZE | They hold drinks: JUG, FLASK, CARAFE, THERMOS | Baseball players: PITCHER, CATCHER, BATTER, SHORTSTOP | ___ glass: STAINED, LOOKING, HOUR, MAGNIFYING
Boats: CANOE, FERRY, KAYAK, YACHT | Times of day: DAWN, DUSK, MORNING, NIGHT | Woodworking tools: HAMMER, SAW, PLANE, CHISEL | Same backwards: LEVEL, RADAR, CIVIC, NOON
Birds: ROBIN, FINCH, HERON, RAVEN | Chess pieces: KING, QUEEN, ROOK, PAWN | One or two of something: TWIN, DOUBLE, SINGLE, PAIR | ___ shop: COFFEE, BARBER, THRIFT, GIFT
Fruit: APPLE, BANANA, MANGO, KIWI | Phone sounds: RING, BUZZ, CHIRP, DING | Birds that can't fly: EMU, OSTRICH, PENGUIN, RHEA | Things you peel: EGG, POTATO, STICKER, ONION
Money: PESO, EURO, YEN, RUPEE | To do with bees: HONEY, SWARM, STING, WAX | Skin trouble: RASH, HIVES, BLISTER, SUNBURN | Strong wish: ITCH, URGE, CRAVING, HUNGER
It falls from the sky: RAIN, SNOW, HAIL, SLEET | At the beach: SAND, SHELL, TOWEL, UMBRELLA | Ways to say hello: WAVE, NOD, HUG, HANDSHAKE | Heroes without the man: BAT, SPIDER, IRON, SUPER
Cheese: BRIE, CHEDDAR, GOUDA, FETA | Fish: BASS, TROUT, COD, HALIBUT | Instruments: CELLO, FLUTE, HARP, OBOE | Greek letters: ALPHA, BETA, DELTA, OMEGA
Robin Hood's world: ARROW, FOREST, SHERIFF, BOW | On an elephant: TUSKS, EARS, TAIL, HIDE | Parts of a car: HOOD, TRUNK, BUMPER, TIRE | Wear out: DRAIN, EXHAUST, FATIGUE, SAP
Hair colours: BLOND, BRUNETTE, GRAY, AUBURN | Lucky things: HORSESHOE, PENNY, WISHBONE, RABBIT'S FOOT | Spices: CUMIN, PAPRIKA, GINGER, CLOVE | Garlic ___: BREAD, BUTTER, SALT, POWDER
Parts of a school day: RECESS, LUNCH, HOMEROOM, ASSEMBLY | Go fast: SPRINT, JOG, BOLT, RACE | Just a little: PINCH, HINT, TOUCH, DROP | Punctuation: COMMA, COLON, DASH, PERIOD
Coffee orders: LATTE, MOCHA, AMERICANO, ESPRESSO | Icy things: GLACIER, POPSICLE, TUNDRA, RINK | Bears: POLAR, BLACK, BROWN, PANDA | Karate belts: WHITE, YELLOW, GREEN, ORANGE
Parts of a leg: SHIN, THIGH, KNEE, ANKLE | Scout things: BADGE, TROOP, CAMPFIRE, COOKIES | Young animals: CUB, CALF, FOAL, KID | Joke with: TEASE, JEST, JOSH, RIB
Hats: BERET, FEDORA, BOWLER, BEANIE | Told to a dog: SIT, STAY, HEEL, FETCH | Parts of a shoe: SOLE, TONGUE, LACE, TOE | Flat fish: FLOUNDER, HALIBUT, TURBOT, PLAICE
Gems: RUBY, EMERALD, SAPPHIRE, OPAL | Shapes: SQUARE, CIRCLE, OVAL, DIAMOND | Group of friends: CREW, GANG, CLIQUE, POSSE | Dance ___: FLOOR, PARTY, MOVE, CLASS
At a wedding: VOWS, CAKE, BOUQUET, VEIL | Breakfast: WAFFLE, OMELET, CEREAL, TOAST | Not be sure: WAVER, DITHER, HESITATE, SEESAW | Said with a raised glass: CHEERS, SALUD, SKOL, PROST
Bones: SKULL, RIB, FEMUR, PELVIS | Outerwear: PARKA, PONCHO, COAT, BLAZER | Parts of a book: SPINE, COVER, PAGE, JACKET | Keep hidden: MASK, CONCEAL, BURY, CLOAK
Flowers: ROSE, DAISY, IRIS, TULIP | Parts of an eye: PUPIL, LENS, CORNEA, RETINA | Went up: CLIMBED, SOARED, ASCENDED, MOUNTED | People at school: SCHOLAR, FRESHMAN, SENIOR, GRADUATE
Fast food: BURGER, FRIES, NUGGETS, SHAKE | For wrapping a gift: RIBBON, PAPER, TAPE, TAG | Archery: BOW, ARROW, TARGET, STRING | Tremble: QUIVER, SHIVER, QUAKE, SHUDDER
Facial hair: MUSTACHE, SOUL PATCH, SIDEBURNS, STUBBLE | Throw around: SPRINKLE, STREW, DUST, LITTER | Beliefs: CREED, FAITH, DOCTRINE, TENET | Hiding an animal: COWARD, SCATTER, DOGMA, BEARD`;

// Word Trails: clue; the word or phrase that crosses the board; words to choose from.
export const trails=`
Morning rush; BREAKFAST; pancake waffle bacon omelet cereal toast muffin bagel yogurt eggs
Under the big top; CIRCUS; acrobat clown juggler trapeze lion popcorn ringmaster stilts tent elephant
Look up; NIGHTSKY; moon star comet planet meteor galaxy nebula eclipse orbit satellite
In the toolbox; HARDWARE; hammer wrench pliers screwdriver level drill nails clamp chisel sander
Green thumb; GARDENING; shovel rake seeds hose mulch gloves trowel compost soil bulb
Strings attached; INSTRUMENT; violin cello harp guitar banjo ukulele mandolin lute viola sitar
Deep blue; SEACREATURE; whale shark dolphin octopus squid lobster jellyfish seal crab clam
Slice of heaven; TOPPINGS; mushroom onion olive pepper sausage bacon basil cheese tomato spinach
Let it snow; WINTERTIME; sled mitten scarf igloo icicle snowman skate boots frost
Check, please; RESTAURANT; waiter menu dessert napkin table chef appetizer fork bill
Feeling it; EMOTIONS; happy anger envy sadness fear pride shame delight guilt love
Fit for a king; ROYALTY; crown throne castle queen prince duke scepter knight palace jewel
Out of office; VACATION; beach hotel suitcase passport flight island cruise camera resort
Purr-fect; HOUSECAT; whiskers paws tail kitten claws collar yarn meow litter naps scratch
Batter up; BASEBALL; pitcher glove inning umpire strike homer diamond catcher mitt
Pitch perfect; CAMPGROUND; tent lantern fire cooler canoe trail backpack bear hammock
Sweet tooth; CANDYSHOP; lollipop caramel fudge taffy gummy licorice toffee mint truffle nougat
Bring an umbrella; WEATHER; rain thunder storm cloud drizzle wind flood puddle hail sunny
Early to rise; BARNYARD; chicken horse tractor goat rooster sheep cattle fence silo turkey
Class is in session; SCHOOL; teacher pencil eraser notebook ruler recess desk chalk math crayon
Open wide; DENTIST; molar cavity floss brush braces crown gums filling enamel canine
All aboard; RAILROAD; conductor ticket engine caboose track whistle station platform tunnel
Sew what?; TAILOR; needle thread button zipper fabric scissors pocket seam thimble stitch
Spooky season; HALLOWEEN; ghost witch pumpkin costume candy vampire zombie bats mask skeleton
Say it with these; BOUQUET; rose tulip daisy orchid lily violet carnation peony iris poppy
Take a hike; MOUNTAIN; summit trail boulder valley peak ridge cliff glacier canyon slope
Strike a pose; YOGACLASS; cobra plank warrior bridge tree breathe lotus balance triangle
Coming soon; MOVIENIGHT; popcorn screen ticket actor director trailer seats credits sequel drama`;

// Quick Cross: rows (# is a black square), then clues across, then clues down, in number order.
export const cross=`
#talc rawer usage straw heel#; Soft powder / Less cooked / How words are normally spoken / Sip through this / Back of the foot; Hurry / What the tongue senses / In the know / Allowed by law / Ship's workers
meat# inlet stone sends #rest; Butcher's product / Narrow bay / Small rock / Mails off / Take a break; Long to see / Come in / By yourself / Usually does, with "to" / Exam
#amp# store alter water #son#; Guitar player's speaker / Shop / Change / It comes from a tap / One of the kids; Noticed / Book of maps / Words to live by / Fuss over feathers / Make a mistake
##old #plea today open# per##; Not new / Desperate request / 24 hours, starting now / Not closed / For each; Spinning toy / Head of the Catholic Church / Not as young / Tilt / Monday or Friday
web## ever# delay #note ##wet; Spider's work / At any time / Hold up / Short message / Soaked; Tie the knot / 2, 4 or 6 / Under / Speed or price / So far
#atom prove likes users sent#; Tiny bit of matter / Show to be true / Taps the heart on a post / People with accounts / Mailed; + / Get up / Board game piece / Out in the open / Untidy state
stem# woman apple bites #cyst; Flower's stalk / Adult female / Teacher's gift, in stories / Mosquito marks / Fluid-filled lump; Cotton cleaning stick / Subject / With nothing inside / Not females / Bird's home
##dye #sway there wild# opt##; Colour for hair or cloth / Move from side to side / Not here / Untamed / Choose; Half of four / Big boat / Lived / Grass behind the house / It sees
ins## lope# knelt #ease ##ken; Outs' opposites / Run with long steps / Got down on one knee / Comfort / Range of knowledge; Of that ___ (that type) / Not any / Talk / Otherwise / Twice five
#fibs moral erase acted need#; Little lies / Lesson at the end of a fable / Rub out / Was in a play / Must have; Unkind / Make someone do something / Furious / Having a base / Snow day ride
raft# igloo crowd hewed #ends; Simple flat boat / House made of snow / Big group of people / Cut with an axe / Finishes; Like a millionaire / Say yes / Traveled by plane / Pulled, like a broken car / Chances
##its #tree shone pint# any##; Belonging to it / It has a trunk but no suitcase / Gave off light / Half a quart / No matter which; Place for a massage / Not thick / Fire station burning down, for example / Camper's shelter / Look at
low## egos# groan #edge ##sat; Not high / Big heads have big ones / Response to a bad pun / Border / Took a chair; Knee's place / Fairy tale giant / Forest / Long story of heroes / Tennis court divider
#drag frame liven event weld#; Pull along the ground / Picture's border / Perk (up) / Party or concert / Join metal with heat; Went by air / Steer the car / Tangle or untangle / Change a law / Polite man, for short
fans# atoms strip title #chew; They cheer for a team / Molecules are made of them / Comic in the newspaper / Name of a book / Use your teeth; Lightning-quick / Room under the roof / Up, on most maps / Grin / Shoot out, like lava
#sup# solid after party #say#; "What's up?", briefly / Not liquid or gas / Later than / Birthday bash / Speak; Maple syrup source / Couches / Extremely / Religious devotion / Like a desert
##pal #sire hoped idea# mad##; Buddy / Father of a horse / Wished / Light bulb moment / Angry; That guy / Fizzy drink / Played a flute, old style / Length times width / Light that saves energy
lot## ones# buses #step ##sky; Parking place / Small bills / City transport / One stair / Where clouds are; High tennis shot / Burden / Exams / Look for / Secret agent
#rent patio other piece sore#; Tenant's payment / Place for a barbecue / Not this one / Part of a jigsaw / Achy; Fathers / 3:1, for example / Old-time knockout gas / Sibling's daughter / Ripped
#tar# lunar angle yield #cry#; Sticky road stuff / Of the moon / Corner's measurement / Give way in traffic / Weep; Put down / Roman's garment / Rage / Protest gathering / Stop sign colour
##caw #robe cable acre# tea##; Crow's call / Bathroom wear / Old way to get TV / Piece of farmland / Drink with a bag; Meowing pet / Run to win / Hooded snake / Having the skill / Tiny
chi## aids# pleas #lake ##let; Life energy, in tai chi / Helps / Guilty and not guilty, in court / Superior or Ontario / Allow; Baseball player's hat / Smaller than a mountain / Perfect / Japanese rice wine / Tennis match part
#grub plane raise order west#; Food, casually / It has wings and a pilot / A bump in pay / "Fries and a shake, please" / Sunset direction; Front of a ship / Very bright light / Pantry visits at midnight / Not yet hardened, like jelly / Pub drink
#she# piano ogled theme #try#; That girl / It has 88 keys / Stared at rudely / Party's idea, like pirates / Give it a go; Cooking vessel / One of five senses / More hearty / Foe / Poem of praise
##the #wren ahead road# eat##; Most common English word / Tiny songbird / In front / Way for cars / Have a meal; "You ___ here" (map label) / "Slow down, horse!" / Halloween choice, or trick / Skull's place / The last part
for## away# repel #site ##die; Not against / Not at home / Keep off, like bug spray / Place on the web / One of a pair in many board games; Distant / Has a debt / Very fast / Abominable snowman / Side sheltered from the wind
#gist vista arson stunk they#; Main point / Beautiful view / Crime with fire / Smelled bad / Those people; Huge / Distance around / Magazine copy / Full of rocks / It holds fish or fuel
team# orbit aroma devil #deck; Group in matching shirts / Path around the sun / Nice smell / One with horns and a pitchfork / 52 cards; Warty hopper / Made a mistake / Over / Copy someone's voice / Speak`;
