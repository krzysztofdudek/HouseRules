# Answers what programs/whose asks. The rule itself is in cards.awk.
#
# With ASK=folders it prints every folder that the cards name, one a line, and is done.
# Otherwise it reads what programs/whose found, one thing a line, with tabs between the words:
#   folder <as on the card> <where it lies>     a folder of a card that is there
#   to <address>                                the place, when the ssh settings name another server than was written
#   cards                                       now read the cards: what stands above this line is needed for them
#   repository <folder>, then at <address>      a repository, and each address it has
#   closed <folder>                             a repository that cannot be read
#   link <file> <name of the link>              a link in the folder that leads out of it to a file
#   also <folder>                               the same, to a folder
#   unsure                                      something in the folder cannot be opened
#   thing <path>                                what was asked about
#   <path>                                      everything in it, one a line, when it is to go somewhere

BEGIN {
  FS = "\t"
  HOME = ENVIRON["HERE"]
  COMPUTER = ENVIRON["COMPUTER"]
  if (ENVIRON["ASK"] == "folders") {
    read_all_cards()
    print_folders_of_cards()
    IS_DONE = 1
    exit
  }
}

# Below "thing" every line is a path. The first one that may not go there settles the answer.
THING != "" {
  if (WHY_NOT != "") exit
  if (substr($0, 1, 1) == "/") look($0, "")
  else WHY_NOT = "a name in it has a line break"
  next
}

$1 == "folder" {
  REAL[$2] = $3
  FOLDER_OF_CARD[++FOLDERS] = $3
  next
}

$1 == "to" {
  OTHER_SERVER = $2
  next
}

$1 == "cards" {
  read_all_cards()
  WRITTEN = OTHER_SERVER != "" ? OTHER_SERVER : ENVIRON["TO"]
  TO = place(WRITTEN)
  next
}

$1 == "repository" || $1 == "closed" {
  REPOSITORY[++REPOSITORIES] = behind_the_first_word()
  if ($1 == "closed") CLOSED[REPOSITORY[REPOSITORIES]] = 1
  next
}

$1 == "at" {
  add_address(REPOSITORY[REPOSITORIES], $2)
  next
}

$1 == "link" && NF > 3 {
  UNSURE = 1
  next
}

$1 == "link" {
  LINK[++LINKS] = $2
  NAME_OF_LINK[LINKS] = $3
  next
}

# What lies behind a linked folder is listed below "thing" when there is a place. Without one only the folder is named.
$1 == "also" {
  if (TO == "") LINK[++LINKS] = behind_the_first_word()
  next
}

$1 == "unsure" {
  UNSURE = 1
  next
}

$1 == "thing" {
  THING = behind_the_first_word()
  whose(THING)
  THINGS_AREA = AREA
  THINGS_REASON = BY
  GOES_HOME = TO != "" && came_from(INSIDE, TO)
  for (c = 1; c <= CARDS; c++) if (READABLE[c]) CLAIMS_IT[c] = claims_in_words(c)
  if (TO == "") exit

  look(THING, ENVIRON["GIVEN"])
  if (WHY_NOT != "") exit
  # What a repository sends home goes through git, so nothing that lies beside it leaves.
  if (GOES_HOME) exit
  if (UNSURE) {
    WHY_NOT = "not everything in it can be opened"
    exit
  }
  for (i = 1; i <= LINKS; i++) look(LINK[i], NAME_OF_LINK[i])
  if (WHY_NOT != "") exit
}

END {
  if (IS_DONE) exit
  AREA = THINGS_AREA
  BY = THINGS_REASON
  if (ENVIRON["FACTS"]) print_facts()
  else print_answer()
}

# A name may hold a tab.
function behind_the_first_word() {
  return substr($0, length($1) + 2)
}

function read_all_cards(   i) {
  letters()
  for (i = 2; i < ARGC; i++) {
    read_card(ARGV[i])
    ARGV[i] = ""   # awk would read the card once more as its own input
  }
}

function print_folders_of_cards(   c, i) {
  for (c = 1; c <= CARDS; c++) {
    if (!READABLE[c]) continue
    if (VALUE[c, "workspace_folder"] != "") print VALUE[c, "workspace_folder"]
    for (i = 1; i <= COUNT[c, "recognise.folders"]; i++) print VALUE[c, "recognise.folders." i]
  }
}

# An address that leads elsewhere than it reads fits no card.
function add_address(repository, address,   n) {
  n = ++ADDRESSES[repository]
  ADDRESS[repository, n] = is_bent(address) ? "?" : place(address)
  ADDRESS_SHOWN[repository, n] = clean(address)
}

function look(path, given,   reason) {
  if (WHY_NOT != "") return
  reason = why_it_asks(path, WRITTEN, TO, given)
  # A folder may hold what a client's card names, and both cards may name the place. It is still no work of one area.
  if (reason == "" && AREA_OF_IT != THINGS_AREA) reason = "it belongs to " VALUE[AREA_OF_IT, "name"]
  if (reason == "") return
  WHY_NOT = reason
  WHERE = path
  IS_A_CLIENTS = AREA_OF_IT && is_a_client(AREA_OF_IT)
}

# --- the answer for a program -----------------------------------------------------------------------------------------

function print_facts(   c) {
  if (AREA) print "whose\t" VALUE[AREA, "name"] "\t" BY "\t" CARD_FILE[AREA] "\t" VALUE[AREA, "workspace_folder"] "\t" VALUE[AREA, "lead"]
  else print "whose\tnobody knows\t" BY "\t\t\t"
  if (TO != "") print "leaves\t" (WHY_NOT == "" ? "yes" : "no") "\t" WHY_NOT
  if (AREA) print "works here\t" (works_here(AREA) ? "yes" : "no")
  for (c = 1; c <= CARDS; c++) {
    if (READABLE[c] && MISSPELT[c] != "") print "misspelt\t" short(CARD_PATH[c]) "\t" MISSPELT[c]
  }
  for (c = 1; c <= CARDS; c++) {
    if (READABLE[c]) print "card\t" VALUE[c, "name"] "\t" CARD_FILE[c] "\t" VALUE[c, "workspace_folder"]
    else if (index(CARD_PATH[c], "/dev/null/") == 1) print "differs\t" CARD_FILE[c]   # programs/whose found two of them
    else print "broken\t" short(CARD_PATH[c])
  }
  if (ENVIRON["QUICK"]) print_repository()
  else if (TO == "") name_others()
}

# For the rules of a project: the innermost repository around the folder, with its addresses in the form of place().
function print_repository(   i) {
  if (INSIDE == "") return
  if (CLOSED[INSIDE]) {
    print "closed\t" INSIDE
    return
  }
  print "repository\t" INSIDE
  for (i = 1; i <= ADDRESSES[INSIDE]; i++) print "address\t" ADDRESS[INSIDE, i]
}

# --- the answer for an agent ------------------------------------------------------------------------------------------

function print_answer(   broken) {
  if (ENVIRON["LED"]) print "It leads to " short(THING) "."
  if (!CARDS) {
    print_no_card()
    return
  }
  broken = BROKEN ? " The card " CARD_FILE[BROKEN] " cannot be read, and it may be theirs." : ""
  if (!AREA) {
    print_nobody_knows(broken)
    return
  }
  print VALUE[AREA, "name"] ": " reason_in_words() "." broken
  if (VALUE[AREA, "here"] == "holds") print "This computer only keeps its things. No agent works on it here."
  else if (!works_here(AREA)) print "The card does not say that agents may work on it on " this_computer() ". Change nothing, send nothing, and ask first."
  else {
    if (TO == "") print_only_whose()
    else print_whether_it_may_go()
    if (CARDS > 1) print "Nothing of another area goes into it. A copy of somebody else's text stays theirs: ask with the file it came from."
  }
}

function print_no_card(   i, came) {
  print "There is no card on this computer. Do what the person asks for here, and ask before anything leaves."
  if (TO != "") print "To " place_shown() ": ask first."
  for (i = 1; i <= REPOSITORIES && i <= 10; i++) {
    if (!CLOSED[REPOSITORY[i]] && !ADDRESSES[REPOSITORY[i]]) continue
    came = 1
    if (CLOSED[REPOSITORY[i]]) print short(REPOSITORY[i]) " is a repository that cannot be read, so nobody can say where it came from."
    else print short(REPOSITORY[i]) " came from " addresses_shown(REPOSITORY[i]) "."
  }
  if (came) print "When that is somebody else's, write that into the topic's status file."
}

function addresses_shown(repository,   i, shown) {
  shown = ADDRESS_SHOWN[repository, 1]
  for (i = 2; i <= ADDRESSES[repository]; i++) shown = shown ", " ADDRESS_SHOWN[repository, i]
  return shown
}

function print_nobody_knows(broken,   c) {
  print "Nobody knows whose this is: " BY "." broken
  if (BY == "two cards") {
    for (c = 1; c <= CARDS; c++) if (CLAIMS_IT[c] != "") print "- " VALUE[c, "name"] ": " CLAIMS_IT[c]
  }
  if (TO != "") print "To " place_shown() ": ask first."
  print "Leave it as it is, change nothing in it, and ask the person."
}

function print_only_whose(   word) {
  print "This says only whose it is. Before it goes anywhere, also on the person's word, ask again with the place."
  word = word_of_another_area(name_of(THING))
  if (word != "") print "But " word "."
  name_others()
  if (OTHERS > 10) print "And " (OTHERS - 10) " more like these. Ask about each thing in it before you change it."
  if (UNSURE) print "Not everything in it can be opened."
}

function print_whether_it_may_go() {
  if (WHY_NOT == "" && BY == "its Workspace") print "It may go to " place_shown() " without a question."
  else if (WHY_NOT == "" && GOES_HOME) print "It may go to " place_shown() " without a question. What the rules of the repository let out by themselves, such as commits, goes. The person sees any other text first, word for word."
  else if (WHY_NOT == "") print "It may go to " place_shown() " without a question about the place. The person sees the text first, word for word."
  else {
    if (WHERE == THING || WHERE == "") print "To " place_shown() ": ask first, because " WHY_NOT "."
    else print "To " place_shown() ": ask first. " short(WHERE) " is in it, and " WHY_NOT "."
    print_how_to_ask()
  }
}

function print_how_to_ask() {
  if (BROKEN) print "Offer to mend the card (skill `areas`)."
  else if (AREA && BY == "its Workspace") print "Show the person what would go, say who can read it there, and ask."
  else if (IS_A_CLIENTS || is_a_client(AREA)) print "Show the person what would go, say who can read it there, and ask: this once, or not."
  else print "Show the person what would go, say who can read it there, and ask: this once, from now on, or not. \"From now on\" goes onto the card (skill `areas`)."
}

function place_shown() {
  return clean(WRITTEN)
}

function reason_in_words() {
  if (CLAIMS_IT[AREA] != "") return CLAIMS_IT[AREA]
  return BY == "the only card" ? "there is no other card" : "the card names this computer"
}

# Everything by which a card claims the thing, also what decided nothing.
function claims_in_words(c,   words, name) {
  words = ""
  if (lies_under(fold(THING), WORKSPACE[c])) words = also(words, "it lies in its Workspace")
  name = named_folder(c, fold(THING))
  if (name != "") words = also(words, "the card names the folder " name)
  if (named_repository_around(c) != "") words = also(words, "the card names the repository " SEEN_ADDRESS)
  name = named_word(c, fold(short(THING)))
  if (name != "") words = also(words, "the name holds \"" name "\"")
  return words
}

function also(words, more) {
  return words == "" ? more : words " and " more
}

# --- what in a folder belongs to somebody else ------------------------------------------------------------------------

function name_others(   i) {
  for (i = 1; i <= REPOSITORIES; i++) if (index(REPOSITORY[i], THING "/") == 1) name_other(REPOSITORY[i])
  for (i = 1; i <= LINKS; i++) name_other(LINK[i])
  for (i = 1; i <= FOLDERS; i++) if (index(FOLDER_OF_CARD[i], THING "/") == 1) name_other(FOLDER_OF_CARD[i])
}

function name_other(path,   whom) {
  whose(path)
  if (AREA == THINGS_AREA || (path in NAMED)) return
  NAMED[path] = 1
  OTHERS++
  if (ENVIRON["FACTS"]) print "other\t" path "\t" (AREA ? VALUE[AREA, "name"] : "nobody knows")
  else if (OTHERS <= 10) {
    whom = AREA ? VALUE[AREA, "name"] : "nobody knows whose, " BY
    print "But not everything in it: " short(path) ", " whom ". Ask about it before you change it."
  }
}
