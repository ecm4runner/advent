"""Builds data/crosswords.json: an Easy and a Hard Christmas crossword per day (Dec 6-25).
Easy word lists are below; Hard lists are in tools/hard_sets.py.
Edit (ANSWER, clue) pairs and re-run from the site folder: python3 tools/make_crosswords.py"""
import json, random, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from hard_sets import HARD

SETS = {
6:("Santa and Friends",[("SANTA","Jolly man in a red suit"),("SLEIGH","Santa rides this through the sky"),("REINDEER","Animals that pull the sleigh"),("ELF","One of Santa's little helpers"),("CHIMNEY","Santa slides down this"),("BEARD","Santa's is long and white"),("SACK","Santa carries the toys in this"),("COOKIES","Treat left out for Santa"),("MILK","Drink left next to the cookies"),("WORKSHOP","Where the elves make toys"),("LIST","Santa writes names on this"),("HOHOHO","Santa's famous laugh")]),
7:("Wrapping Gifts",[("PRESENT","Another word for a gift"),("RIBBON","Long, shiny strip tied around a gift"),("BOW","Fancy loop stuck on top of a present"),("WRAP","Cover a gift in paper"),("TAPE","Sticky roll that holds the paper"),("TAG","Little label that says who it's for"),("BOX","Cardboard container for a gift"),("PAPER","Colorful sheets for wrapping"),("SURPRISE","A gift you didn't expect"),("SHAKE","What you do to guess what's inside"),("SCISSORS","Tool for cutting paper"),("GIVE","The opposite of receive")]),
8:("Letters to Santa",[("LETTER","Note you mail to Santa"),("STAMP","Stick this on the envelope"),("ENVELOPE","Paper pocket for a letter"),("MAILBOX","Where you drop your letter"),("CARD","Holiday greeting you send to friends"),("ADDRESS","Where the letter should go"),("WISH","Something you hope for"),("SEND","Mail it off"),("WRITE","Put words on paper"),("PENCIL","Writing tool with an eraser"),("POST","Office that delivers mail"),("DEAR","First word of many letters")]),
9:("Toy Box",[("ROBOT","Toy that beeps and walks"),("TEDDY","Kind of bear you hug"),("TRAIN","Toy that chugs along a track"),("BLOCKS","Stack these to build a tower"),("DOLL","Toy you dress and play pretend with"),("YOYO","Toy that goes up and down on a string"),("KITE","Toy that flies on windy days"),("PUZZLE","Toy made of pieces that fit together"),("DRUM","Toy you bang to keep the beat"),("BALL","Round toy you throw or kick"),("BIKE","Two wheels and pedals"),("GAME","Something you play with your family")]),
10:("Sweet Treats",[("COCOA","Hot chocolate drink"),("FUDGE","Rich chocolate candy cut in squares"),("COOKIE","Baked treat, sometimes with chips"),("PIE","Dessert with a crust"),("EGGNOG","Creamy holiday drink"),("CIDER","Warm drink made from apples"),("TOFFEE","Crunchy buttery candy"),("MINT","Cool flavor in a candy cane"),("SPRINKLES","Tiny colorful toppings"),("CANDY","Sweet treat in a stocking"),("CAKE","Dessert with frosting"),("SYRUP","Sweet sauce for pancakes")]),
11:("Snow Day",[("SLED","Ride this down a snowy hill"),("SNOWMAN","Frosty friend with a carrot nose"),("SNOWBALL","Round ball you throw in winter"),("SKATE","Glide across the ice"),("SKI","Long board for snowy slopes"),("IGLOO","House made of snow blocks"),("MITTENS","Warm hand covers with no fingers"),("HILL","Slope for sledding"),("CARROT","A snowman's nose"),("SCARF","Wrap this around your neck"),("BOOTS","Wear these to stomp in snow"),("ANGEL","Snow ___ (lie down and flap!)")]),
12:("Winter Weather",[("SNOW","White flakes falling from the sky"),("ICE","Frozen water"),("FROST","Icy coating on the window"),("ICICLE","Pointy ice hanging from the roof"),("COLD","Opposite of hot"),("WIND","Moving air that whooshes"),("FLAKE","One piece of snow"),("BLIZZARD","Very big snowstorm"),("CHILLY","A little bit cold"),("SLEET","Icy rain"),("WINTER","Season after fall"),("FREEZE","Turn into ice")]),
13:("Trim the Tree",[("TREE","Decorate it in the living room"),("STAR","Shines on the very top"),("LIGHTS","Twinkly strings that glow"),("ORNAMENT","Shiny ball hung on a branch"),("TINSEL","Sparkly silver strands"),("GARLAND","Long rope of decorations"),("PINE","Evergreen tree that smells nice"),("NEEDLES","A pine tree's skinny leaves"),("ANGEL","Winged tree topper"),("BULB","One little light"),("BRANCH","Arm of a tree"),("SKIRT","Tree ___ (cloth around the bottom)")]),
14:("Santa's Workshop",[("HAMMER","Tool for banging in nails"),("PAINT","Colorful liquid for toys"),("GLUE","Sticky stuff that holds things together"),("TOOLS","Hammers, saws and wrenches"),("BUILD","Make something"),("BENCH","Elves work at this table"),("WOOD","Material from trees"),("NAILS","Little metal pins"),("SAW","Tool that cuts wood"),("ELVES","Santa's helpers (plural)"),("WHEEL","Round part of a toy car"),("WRENCH","Tool for turning bolts")]),
15:("Night Before Christmas",[("PAJAMAS","Clothes you sleep in"),("BED","Where you sleep"),("PILLOW","Soft place to rest your head"),("DREAM","Pictures in your head while you sleep"),("NIGHT","Time when it's dark"),("MOON","Glows in the night sky"),("STARS","Twinkle up in the sky"),("SLEEP","Close your eyes and rest"),("BLANKET","Keeps you warm in bed"),("STORY","Read one before bed"),("YAWN","Big sleepy breath"),("QUIET","Shhh!")]),
16:("Bundle Up",[("HAT","Wear it on your head"),("SCARF","Long cozy neck warmer"),("COAT","Warm outer jacket"),("GLOVES","Hand covers with fingers"),("BOOTS","Warm, tall shoes"),("SWEATER","Knit top, sometimes ugly at Christmas"),("EARMUFFS","Fuzzy covers for your ears"),("SOCKS","Wear these inside your shoes"),("JACKET","Short coat"),("MITTEN","One hand warmer"),("ZIPPER","Zip it up!"),("HOOD","Part of a coat for your head")]),
17:("Holiday Baking",[("OVEN","Bake cookies in here"),("FLOUR","White powder in most doughs"),("SUGAR","Makes things sweet"),("BUTTER","Soft yellow baking ingredient"),("EGG","Crack this into the bowl"),("BOWL","Mix ingredients in this"),("WHISK","Wire tool for mixing"),("DOUGH","Mix you roll out for cookies"),("ICING","Sweet frosting for decorating"),("SPOON","Use it to stir"),("GINGER","Spice in gingerbread"),("APRON","Wear it to keep clean")]),
18:("Jingle and Sing",[("BELLS","They jingle all the way"),("SING","Use your voice to make music"),("CAROL","Christmas song"),("CHOIR","Group of singers"),("DRUM","Instrument you tap"),("PIANO","Instrument with black and white keys"),("SONG","Music with words"),("JINGLE","Sound a bell makes"),("MUSIC","Sounds that make a tune"),("HUM","Sing with your lips closed"),("NOTE","One musical sound"),("FLUTE","Instrument you blow across")]),
19:("Holiday Spirit",[("JOY","Great happiness"),("PEACE","Calm and quiet, no fighting"),("LOVE","Big warm feeling for family"),("CHEER","Happy, cheerful feeling"),("MERRY","___ Christmas!"),("JOLLY","Happy and cheerful, like Santa"),("FAMILY","People you share Christmas with"),("FESTIVE","Ready to celebrate"),("HOPE","Wish for something good"),("SHARE","Give some to others"),("KIND","Nice and caring"),("WISH","Hope for something")]),
20:("Animals of the Snow",[("PENGUIN","Tuxedo bird of the South Pole"),("BEAR","Polar ___"),("OWL","Snowy ___"),("SEAL","Ocean animal that barks"),("WALRUS","Animal with long tusks"),("FOX","Arctic ___ with a white coat"),("MOOSE","Big animal with huge antlers"),("HARE","Snowshoe ___ (a big rabbit)"),("WOLF","Animal that howls at the moon"),("ORCA","Black-and-white whale"),("NARWHAL","Whale with a long tusk"),("PUFFIN","Seabird with a colorful beak")]),
21:("Home for the Holidays",[("FIREPLACE","Cozy spot where stockings hang"),("STOCKING","Hang it up for Santa to fill"),("WREATH","Ring of greenery on the door"),("MANTEL","Shelf above the fireplace"),("CANDLE","Small light with a flame"),("DOOR","Hang the wreath here"),("WINDOW","Look out to see the snow"),("COUCH","Comfy seat in the living room"),("LOG","Piece of wood for the fire"),("ROOF","Santa lands up here"),("HOME","Where your family lives"),("RUG","Soft mat on the floor")]),
22:("Nice List",[("NICE","The list you want to be on"),("HELP","Lend a hand"),("THANKS","What you say after a gift"),("PLEASE","Magic word when asking"),("HUG","Squeeze with both arms"),("SMILE","Happy face"),("POLITE","Using good manners"),("GENTLE","Soft and careful"),("FRIEND","Someone you like to play with"),("CARE","Look after someone"),("GOOD","Not naughty"),("SHARE","Let others use your toys")]),
23:("Santa's Reindeer",[("DASHER","Reindeer whose name means running fast"),("DANCER","Reindeer named for moving to music"),("PRANCER","Reindeer named for a high, springy step"),("VIXEN","Reindeer whose name means a lady fox"),("COMET","Reindeer named for a space traveler with a tail"),("CUPID","Reindeer with a Valentine's name"),("DONNER","Reindeer whose name means thunder"),("BLITZEN","Reindeer whose name means lightning"),("ANTLERS","Branches on a reindeer's head"),("HOOVES","Reindeer feet"),("FLY","What the reindeer do on Christmas Eve"),("SKY","Where the sleigh flies")]),
24:("Christmas Eve",[("EVE","The night before Christmas"),("MIDNIGHT","12 o'clock at night"),("ROOF","Where the sleigh lands"),("TONIGHT","This very night"),("WAIT","What's hard to do on Christmas Eve"),("EXCITED","How you feel before Christmas"),("PEEK","A quick, sneaky look"),("ASLEEP","Santa only comes when you're this"),("CAROLS","Songs you sing by the tree"),("TRACK","Follow Santa's trip on the map"),("SLEIGH","Santa's ride"),("STOCKINGS","Hung by the chimney with care")]),
25:("Merry Christmas!",[("MORNING","Time to wake up and open gifts"),("OPEN","Unwrap your presents"),("GIFTS","Presents under the tree"),("FAMILY","People you celebrate with"),("FEAST","Big holiday meal"),("TURKEY","Bird for dinner"),("GAMES","Play these together"),("PLAY","Have fun with new toys"),("THANKFUL","Feeling grateful"),("MERRY","Happy and joyful"),("DINNER","Evening meal"),("TOGETHER","With each other")]),
}

def build(words, tries=600, maxsize=11, seed=0):
    rnd = random.Random(seed)
    best = None
    for t in range(tries):
        ws = words[:]
        rnd.shuffle(ws)
        ws.sort(key=lambda w: -len(w[0]) + rnd.random()*3)
        grid = {}; use = {}; placed = []
        def fits(word, r, c, d):
            dr, dc = (0, 1) if d == 'A' else (1, 0)
            br, bc = r - dr, c - dc; ar, ac = r + dr*len(word), c + dc*len(word)
            if (br, bc) in grid or (ar, ac) in grid: return -1
            cross = 0
            for i, ch in enumerate(word):
                p = (r + dr*i, c + dc*i)
                if p in grid:
                    if grid[p] != ch or d in use[p]: return -1
                    cross += 1
                else:
                    n1 = (p[0] + dc, p[1] + dr); n2 = (p[0] - dc, p[1] - dr)
                    if n1 in grid or n2 in grid: return -1
            return cross
        def put(word, r, c, d, clue):
            dr, dc = (0, 1) if d == 'A' else (1, 0)
            for i, ch in enumerate(word):
                p = (r + dr*i, c + dc*i); grid[p] = ch; use.setdefault(p, set()).add(d)
            placed.append((word, r, c, d, clue))
        w0 = ws[0]; put(w0[0], 0, 0, 'A', w0[1])
        rest = ws[1:]
        for _ in range(3):
            left = []
            for word, clue in rest:
                opts = []
                for (pr, pc), ch in list(grid.items()):
                    for i, wc in enumerate(word):
                        if wc != ch: continue
                        for d in 'AD':
                            r, c = (pr, pc - i) if d == 'A' else (pr - i, pc)
                            x = fits(word, r, c, d)
                            if x <= 0: continue
                            rows = [p[0] for p in grid] + [r, r + (len(word)-1 if d == 'D' else 0)]
                            cols = [p[1] for p in grid] + [c, c + (len(word)-1 if d == 'A' else 0)]
                            h, w = max(rows)-min(rows)+1, max(cols)-min(cols)+1
                            if h > maxsize or w > maxsize: continue
                            opts.append((x*3 - (h*w)/20 + rnd.random(), r, c, d))
                if opts:
                    opts.sort(reverse=True); _, r, c, d = opts[0]; put(word, r, c, d, clue)
                else: left.append((word, clue))
            rest = left
        rows = [p[0] for p in grid]; cols = [p[1] for p in grid]
        h, w = max(rows)-min(rows)+1, max(cols)-min(cols)+1
        score = len(placed)*100 - h*w + sum(len(u) == 2 for u in use.values())*3
        if best is None or score > best[0]:
            best = (score, placed, min(rows), min(cols), h, w)
    _, placed, r0, c0, h, w = best
    placed = [(wd, r-r0, c-c0, d, cl) for wd, r, c, d, cl in placed]
    starts = sorted({(r, c) for _, r, c, _, _ in placed})
    num = {p: i+1 for i, p in enumerate(starts)}
    words_out = [{"n": num[(r, c)], "dir": d, "row": r, "col": c, "answer": wd, "clue": cl} for wd, r, c, d, cl in placed]
    words_out.sort(key=lambda x: (x["dir"], x["n"]))
    return {"rows": h, "cols": w, "words": words_out}

def check(p):
    g = {}
    for w in p["words"]:
        for i, ch in enumerate(w["answer"]):
            r, c = (w["row"], w["col"]+i) if w["dir"] == "A" else (w["row"]+i, w["col"])
            assert g.get((r, c), ch) == ch; g[(r, c)] = ch
    runs = set()
    for dr, dc, d in ((0, 1, "A"), (1, 0, "D")):
        for (r, c) in g:
            if (r-dr, c-dc) in g or (r+dr, c+dc) not in g: continue
            s, k = "", 0
            while (r+dr*k, c+dc*k) in g: s += g[(r+dr*k, c+dc*k)]; k += 1
            runs.add((d, r, c, s))
    assert runs == {(w["dir"], w["row"], w["col"], w["answer"]) for w in p["words"]}, "stray letters"

out = []
for day, (title, words) in sorted(SETS.items()):
    easy = build(words, seed=day); hard = build(HARD[day], tries=4000, maxsize=13, seed=day+100)
    check(easy); check(hard)
    out.append({"day": day, "title": title, "easy": easy, "hard": hard})
    print(day, title, f'easy {easy["rows"]}x{easy["cols"]} {len(easy["words"])}/{len(words)}', f'| hard {hard["rows"]}x{hard["cols"]} {len(hard["words"])}/{len(HARD[day])}')
json.dump(out, open("data/crosswords.json", "w"), separators=(",", ":"))
