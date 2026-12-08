North Pole Advent Village
=========================

A Christmas advent activity calendar: a North Pole village with 25 buildings,
one opening each day from December 1st to Christmas Day.

Run it locally:   python -m http.server 8000   (from this folder), then open http://localhost:8000
(Double-clicking index.html won't load the data files; browsers block that.)
To put it online: upload the whole folder (everything except tools/) to any static web host.
No server code, database or build step is needed.


THE CALENDAR
------------
Header: counts down to Santa's arrival at midnight Christmas Eve. From 6 PM on Dec 24 it
reads "Santa's on his way!" and the NORAD / Google tracker buttons glow; at midnight it
changes to "Santa has arrived! Merry Christmas!"

Opening times:
  Before Dec 1      everything locked ("no peeking")
  Dec 1 - Dec 25    one new building each day (a gold "Today!" star marks it)
  Dec 26 - Jan 6    every building stays open to replay
  Jan 7 onward      closed until next December; countdown switches to next Christmas

Making an elf comes first: until a visitor makes and names their elf, a welcome card asks
them to, and the doors stay shut (works the same whether they first visit on Dec 1 or Dec 15).
The green "My elf" button (bottom left) reopens the Elf Wardrobe any time; new clothes arrive daily.
Your elf walks around the village to each building you click.
After today's door is opened, the message under the countdown says which building opens tomorrow.
Your snowman (built on Day 12) stands on the Snowman Factory roof.

Day  Building                Activity                   Notes
---  ----------------------  -------------------------  ----------------------------------------
 1   Snowflake Studio        Snowflake Cutting          fold, cut and unfold paper snowflakes; saved ones
                                                        fall over the village; print
 2   Cookie Bakery           Recipe Box                 a new recipe each day (data/recipes.json)
 3   Toy Workshop            Coloring Book              tap-to-fill + brush; a new page each day; print colored or blank
 4   Reindeer Barn           Memory Match               Easy/Medium/Hard, 1 or 2 players
 5   Candy Cane Shop         Candy Catch                catching game
 6   Elf School              Daily Crossword            Easy/Hard, new puzzle daily; Hard has limited reveals
 7   Gift Wrapping           Present Stacking           stacking game
 8   Post Office             Daily Word Search          Easy/Hard (Hard adds diagonal and backwards words)
 9   Toy Testing Lab         Slide-Tile Puzzle          3x3 / 4x4 picture of the day's building
10   Hot Cocoa Cafe          Christmas Trivia           with hint button
11   Sledding Hill Lodge     Sledding                   your elf's colors on the sled
12   Snowman Factory         Build-a-Snowman            name it; it appears on the factory roof
13   Ornament Shop           Ornament Match-3
14   Toy Train Station       Toy Train                  snake-style game with D-pad
15   Elf Bunkhouse           Jigsaw Puzzle              Easy 12 / Hard 24 pieces, with your elf and snowman
16   Stocking Factory        Word Guess                 your snowman melts with wrong guesses
17   Gingerbread House       Gingerbread Decorating     three houses, stickers and icing pen
18   Music Hall              Carol Memory               Easy/Hard Simon-style + Free play with 11 bells
                                                        and a Songbook (a new carol each day Dec 18-25,
                                                        Listen and Play-along modes)
19   Story Library           Story Maker                fill-in-the-blank silly stories, a new one each day;
                                                        Day 25 story is a letter from Santa using your name,
                                                        your elf's name and your snowman's name
20   Lookout Tower           Snowball Fight             hit elves, not reindeer; block incoming snowballs
21   Bell Tower              Light the Tower            wiring puzzle, endless levels, Easy 5x5 / Hard 7x7
22   Naughty & Nice Office   Santa Bowling              5 frames, real scoring; Easy bumpers / Hard gutters
23   Flight School           Reindeer Flying            hold to fly through hoops; your elf rides along
24   Sleigh Hangar           Pack the Sleigh            falling-present puzzle (Tetris-style)
25   Santa's House           The Big Finale             letter from Santa + "Your Advent" scrapbook of
                                                        your elf, snowman, stats and best scores

Santa's letter is addressed to the name typed into the Day 25 story; if there isn't one,
it uses your elf's name; if neither exists, "Friend".

Everything a family does (elf, snowman, colored pages, best scores, stories) is saved in
that browser on that device only. Nothing is sent anywhere.


FILES
-----
  index.html               the village page
  og-image.png             preview picture for shared links
  css/site.css             village + shared shop styles
  css/shops/*.css          one stylesheet per shop
  js/contact.js            Parents & Teachers message form (Web3Forms)
  js/village.js            scene, countdown, doors, walking elf, shared helpers, shop loader
                           (the SHOPS list near the top = which day opens which shop)
  js/elf.js                elf drawing + saved elf (shared by several shops)
  js/snowman-art.js        snowman drawing + saved snowman (shared by several shops)
  js/shops/*.js            one script per shop/game, loaded only when opened

Data files you can edit by hand (keep the same format):
  data/recipes.json        Recipe Box, one recipe per day
  data/carols.json         Music Hall songbook. Notes are NOTE:beats, e.g. "E5:1 G5:.5".
                           Only these notes exist: G4 A4 B4 C5 D5 E5 F5 G5 A5 B5 C6
  data/stories.json        Story Maker stories (generated by tools/make_stories.py;
                           edit that script and re-run it, it checks every blank is used)
  data/trivia.json         Christmas Trivia questions (generated by tools/make_trivia.py)
  data/wordguess.json      Word Guess word list
  data/wordsearch.json     Word Search word lists (grids are generated in the browser)
  data/crosswords.json     Daily Crossword, Easy + Hard
                           (generated by tools/make_crosswords.py + tools/hard_sets.py)
  data/coloring-pages.json Coloring Book pages (generated by tools/make_coloring.py)

  tools/                   Python build scripts for the data files; not needed on the web host


GOING LIVE / THE LIVE SITE
--------------------------
  Live at: https://ecm4runner.github.io/advent/   (GitHub repo: ecm4runner/advent, Pages from main / root)
  To update: in the repo, Add file > Upload files, drop in the changed files (same names, same
  folders), Commit. The site updates in a minute or two.
  VERSION number: index.html has NPAV_V="..." near the top. When it changes, every browser
  fetches the new css/js right away instead of using an old saved copy. Claude bumps it in each
  update; if you edit files yourself, change it to anything new (e.g. 20261205a).

  - Builder preview footer: removes itself automatically on github.io, so the same index.html
    works for testing on your computer and on the live site. (Commenting it out also works.)
    To use it on the live site (e.g. on the iPad): https://ecm4runner.github.io/advent/?preview
  - Visitor counter: GoatCounter (no cookies, no personal data). Dashboard at
    https://ecm4runner.goatcounter.com . Only counts visits on the live site, not testing.
    The "visits to the village" line under the village needs this GoatCounter setting ON:
    Settings > "Allow adding visitor counts on your website".
    Don't count your own devices: open https://ecm4runner.github.io/advent/?nocount once on each
    device (shows a green confirmation). Undo with ?countme
  - Contact form (Parents & Teachers tab): js/contact.js sends messages to your email via
    Web3Forms. Paste your access key into ACCESS_KEY at the top of js/contact.js.
    Until then the form politely says it isn't connected yet.
  - Returning visitors: each browser privately keeps a list of the days it visited (localStorage
    key npav-days). On the first visit of a new day it sends GoatCounter an event named
    return-visit-2, return-visit-3 ... return-visit-10plus = how many DIFFERENT days that device
    has visited (not the December date). Its normal visit is still counted as usual. Find them in the dashboard's Pages
    list. The public counter line under the village reads only the /advent page, so these events
    don't add to it.
  - Link previews: og-image.png is the picture shown when the link is shared in texts,
    Facebook, etc. (the og: tags in index.html point to it).

STILL TO DO
-----------
  - Sound effects for the games (with a shared mute button).
