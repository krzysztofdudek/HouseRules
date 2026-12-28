# Reads the cards and says whose a thing is. Nothing else in this repository reads a card.
# The same rule in words: skills/areas/How whose decides.md. Its examples: Cards/Whose work is this.json.
# It needs letters.awk and json.awk. Every awk that a laptop may bring has to understand it.
#
# The caller sets, before the first card is read:
#   HOME                    the home folder
#   COMPUTER                what the cards call this computer, or nothing when that is not known
#   REAL[folder]            where a folder of a card really lies, when a link leads there
# and before whose() is asked:
#   REPOSITORIES            how many repositories were found, REPOSITORY[n] is the folder of each
#   CLOSED[folder]          1 for a repository that cannot be read
#   ADDRESSES[folder]       how many addresses it has, ADDRESS[folder, n] is each in the form of place(),
#                           ADDRESS_SHOWN[folder, n] the same as a person reads it

# --- reading a card ---------------------------------------------------------------------------------------------------

# Afterwards CARDS counts one more. READABLE[c] says whether card c can be used, MISSPELT[c] names its fields that are
# nearly one of ours, and BROKEN is the last card that cannot be read.
function read_card(path,   c, is_json) {
  c = ++CARDS
  CARD_PATH[c] = CARD_FILE[c] = path
  sub(/.*\//, "", CARD_FILE[c])
  is_json = read_json(text_of(path), c)
  MISSPELT[c] = misspelt_fields(c)
  READABLE[c] = is_json && path ~ /\.json$/ && fits_the_form(c)
  if (!READABLE[c]) {
    BROKEN = c
    return
  }
  prepare(c, "send_to")
  prepare(c, "recognise.repositories")
  prepare(c, "recognise.words")
  prepare(c, "recognise.folders")
  if (VALUE[c, "workspace_folder"] != "") WORKSPACE[c] = folder(VALUE[c, "workspace_folder"])
}

function text_of(path,   line, text, mark) {
  text = ""
  while ((getline line < path) > 0) text = text line "\n"
  close(path)
  mark = "\357\273\277"   # some editors of Windows put it at the start of a file
  if (index(text, mark) == 1) text = substr(text, length(mark) + 1)
  return text
}

# Every field of the form. One that is not here belongs to another tool, and nobody is told. Only when it is nearly one of
# ours, and ours is not on the card, may it be a misspelt one.
function misspelt_fields(c,   i, path, ours, told) {
  told = ""
  for (i = 1; i <= PATHS[c]; i++) {
    path = PATH_AT[c, i]
    if (path == "" || path ~ /^\$/ || path ~ /\./) continue
    ours = nearly_one_of_ours(path)
    if (ours == "" || kind_of(c, ours) != "") continue
    told = told (told == "" ? "" : ", ") "`" path "`, nearly `" ours "`"
  }
  return told
}

# Gives nothing for a field that is ours, or far from each of them.
function nearly_one_of_ours(field,   n, i, ours, off, near) {
  n = split("area name kind here lead recognise agents_on heavy_on rented stays as_you git send_to read_by sources seen_outside workspace_folder", ours, " ")
  near = ""
  for (i = 1; i <= n; i++) {
    off = letters_off(field, ours[i])
    if (off == 0) return ""
    if (off == 1 || (off == 2 && length(ours[i]) > 5)) near = ours[i]
  }
  return near
}

# How many letters have to be added, taken away, changed or turned round to make one word into the other.
function letters_off(one, other,   i, j, a, b, least, D) {
  for (i = 0; i <= length(one); i++) D[i, 0] = i
  for (j = 0; j <= length(other); j++) D[0, j] = j
  for (i = 1; i <= length(one); i++) for (j = 1; j <= length(other); j++) {
    a = substr(one, i, 1)
    b = substr(other, j, 1)
    least = D[i - 1, j - 1] + (a != b)
    if (D[i - 1, j] + 1 < least) least = D[i - 1, j] + 1
    if (D[i, j - 1] + 1 < least) least = D[i, j - 1] + 1
    if (i > 1 && j > 1 && a == substr(other, j - 1, 1) && b == substr(one, i - 1, 1) && D[i - 2, j - 2] + 1 < least) least = D[i - 2, j - 2] + 1
    D[i, j] = least
  }
  return D[length(one), length(other)]
}

# A field of another kind than the form says makes the whole card unreadable. Its meaning is never guessed at.
function fits_the_form(c) {
  if (kind_of(c, "area") != "word" || VALUE[c, "area"] != "1") return 0
  if (kind_of(c, "name") != "text" || is_blank(VALUE[c, "name"])) return 0
  if (!is_one_of(c, "kind", "own|client")) return 0
  if (!is_one_of(c, "here", "works for|holds")) return 0
  if (!is_text(c, "lead") || !is_text(c, "workspace_folder")) return 0
  if (!is_list(c, "agents_on") || !is_list(c, "send_to")) return 0
  if (kind_of(c, "recognise") != "" && kind_of(c, "recognise") != "object") return 0
  if (!is_list(c, "recognise.folders") || !is_list(c, "recognise.repositories")) return 0
  if (!is_list(c, "recognise.words") || !is_list(c, "recognise.computers")) return 0
  return !has_a_strange_word_under_recognise(c)
}

# A misspelt word there would let a thing go that the card means to hold.
function has_a_strange_word_under_recognise(c,   i, path) {
  for (i = 1; i <= PATHS[c]; i++) {
    path = PATH_AT[c, i]
    if (path ~ /^recognise\./ && path !~ /^recognise\.(folders|repositories|words|computers)(\.[0-9]+)?$/) return 1
  }
  return 0
}

function kind_of(c, field) {
  return ((c, field) in KIND) ? KIND[c, field] : ""
}

function is_blank(text) {
  return text !~ /[^ \t\n]/
}

function is_text(c, field) {
  return kind_of(c, field) == "" || kind_of(c, field) == "text"
}

function is_one_of(c, field, words) {
  if (kind_of(c, field) == "") return 1
  return kind_of(c, field) == "text" && index("|" words "|", "|" VALUE[c, field] "|")
}

function is_list(c, field,   i) {
  if (kind_of(c, field) == "") return 1
  if (kind_of(c, field) != "list") return 0
  for (i = 1; i <= COUNT[c, field]; i++) {
    if (kind_of(c, field "." i) != "text" || is_blank(VALUE[c, field "." i])) return 0
  }
  return 1
}

# COMPARED[c, field, n] is the value in the form in which it is compared.
function prepare(c, field,   i, value) {
  for (i = 1; i <= COUNT[c, field]; i++) {
    value = VALUE[c, field "." i]
    if (field == "recognise.words") COMPARED[c, field, i] = fold(value)
    else if (field == "recognise.folders") COMPARED[c, field, i] = folder(value)
    else COMPARED[c, field, i] = place(value)
  }
}

# --- comparing --------------------------------------------------------------------------------------------------------

# In a pattern * stands for anything, and every other character for itself.
function fits(text, pattern,   part, parts, i, found, last) {
  parts = split(pattern, part, "*")
  if (parts < 2) return text == pattern
  if (substr(text, 1, length(part[1])) != part[1]) return 0
  text = substr(text, length(part[1]) + 1)
  for (i = 2; i < parts; i++) {
    if (part[i] == "") continue
    found = index(text, part[i])
    if (!found) return 0
    text = substr(text, found + length(part[i]))
  }
  last = part[parts]
  return length(text) >= length(last) && substr(text, length(text) - length(last) + 1) == last
}

# An address without its way in: no https://, no name to sign in with, no .git at its end.
function clean(address) {
  if (sub(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, "", address)) {
    sub(/^[^\/@]*@/, "", address)
    sub(/^file:/, "", address)
  }
  else {
    sub(/^mailto:/, "", address)
    if (address ~ /^[^\/@:]*@[^\/@:]+:/) {   # git@git.example.org:saltmere/plans
      sub(/^[^@]*@/, "", address)
      sub(/:\/?/, "/", address)
    }
    else if (address ~ /^[^\/@:]+:[^0-9\/]/) sub(/:/, "/", address)   # git.example.org:saltmere/plans, and no port
  }
  sub(/\/+$/, "", address)
  sub(/\.git$/, "", address)
  return address
}

# An address in the form in which it is compared: small letters, no port. Accents stay: they lead to another server.
function place(address) {
  address = clean(address)
  if (match(address, /^[^\/:]+:[0-9]+/)) sub(/:[0-9]+/, "", address)
  return tolower(address)
}

# git and a browser take such an address elsewhere than it reads.
function is_bent(address) {
  return index(address, "..") || index(address, "\\") || tolower(address) ~ /%2e/
}

function server_of(address) {
  sub(/\/.*/, "", address)
  return address
}

# A folder of a card in the form in which it is compared.
function folder(written) {
  sub(/\/\*\*$/, "", written)
  if (length(written) > 1) sub(/\/+$/, "", written)
  if (written in REAL) written = REAL[written]
  else if (index(written "/", "~/") == 1) written = HOME substr(written, 2)
  return fold(written)
}

function lies_under(path, folder_of_card) {
  if (folder_of_card == "") return 0
  return fits(path, folder_of_card) || fits(path, folder_of_card "/*")
}

# Each of these gives the first value on the card that fits, as the card writes it, or nothing.

function named_folder(c, path,   i) {
  for (i = 1; i <= COUNT[c, "recognise.folders"]; i++) {
    if (lies_under(path, COMPARED[c, "recognise.folders", i])) return VALUE[c, "recognise.folders." i]
  }
  return ""
}

function named_word(c, name,   i) {
  for (i = 1; i <= COUNT[c, "recognise.words"]; i++) {
    if (index(name, COMPARED[c, "recognise.words", i])) return VALUE[c, "recognise.words." i]
  }
  return ""
}

function named_computer(c, field,   i) {
  for (i = 1; i <= COUNT[c, field]; i++) if (VALUE[c, field "." i] == COMPUTER) return COMPUTER
  return ""
}

# A * never reaches from the name of a server into the path behind it, so the server has to fit by itself too.
function fits_place(address, pattern) {
  return fits(address, pattern) && fits(server_of(address), server_of(pattern))
}

function named_place(c, field, address,   i, pattern) {
  for (i = 1; i <= COUNT[c, field]; i++) {
    pattern = COMPARED[c, field, i]
    if (fits_place(address, pattern)) return VALUE[c, field "." i]
  }
  return ""
}

# A repository belongs to a card when the card names any address it has. SEEN_ADDRESS is then that address.
function named_repository(c, repository,   i, name) {
  for (i = 1; i <= ADDRESSES[repository]; i++) {
    name = named_place(c, "recognise.repositories", ADDRESS[repository, i])
    if (name == "") continue
    SEEN_ADDRESS = ADDRESS_SHOWN[repository, i]
    return name
  }
  return ""
}

function short(path) {
  return index(path "/", HOME "/") == 1 ? "~" substr(path, length(HOME) + 1) : path
}

function name_of(path) {
  sub(/.*\//, "", path)
  return path
}

# --- the rule ---------------------------------------------------------------------------------------------------------

# Sets AREA, the number of the card or 0, and BY, what decided it. Also what find_repositories_around() sets.
function whose(path,   step, c, i, reason, claims, CLAIMANT) {
  AREA = 0
  BY = CARDS ? "nothing matches" : "no card"
  find_repositories_around(path)
  for (i = 1; i <= AROUND_IT; i++) if (CLOSED[AROUND[i]]) {
    BY = "it lies in a repository that cannot be read, so nobody can say where that came from"
    return
  }
  FOLDED_PATH = fold(path)
  FOLDED_SHORT = fold(short(path))
  # The first step on which a card claims the thing decides. Two cards on one step: nobody knows, or the narrower place
  # of a client.
  for (step = 1; step <= 4; step++) {
    claims = 0
    for (c = 1; c <= CARDS; c++) {
      reason = READABLE[c] ? claim(c, step) : ""
      if (reason == "") continue
      CLAIMANT[++claims] = c
      AREA = c
      BY = reason
    }
    if (claims == 1) return
    if (claims > 1) {
      AREA = step == 2 ? narrower_client(CLAIMANT, claims) : 0
      BY = AREA ? claim(AREA, step) : "two cards"
      return
    }
  }
}

# Of the cards that claim the thing by a folder or a repository: the one client's, when its place lies inside the place of
# each other one. Two clients, the same place, or a card that cannot be read: none.
function narrower_client(CLAIMANT, claims,   i, client, inner) {
  if (BROKEN) return 0
  client = 0
  for (i = 1; i <= claims; i++) {
    if (!is_a_client(CLAIMANT[i])) continue
    if (client) return 0
    client = CLAIMANT[i]
  }
  if (!client) return 0
  inner = depth(client)
  for (i = 1; i <= claims; i++) if (CLAIMANT[i] != client && depth(CLAIMANT[i]) >= inner) return 0
  return client
}

# How deep the innermost place of a card around the thing lies. All of them are folders on the way to it, so the longer
# one lies inside the shorter one. A folder with a * in it has no certain place: a client's never wins by it, and the
# person's own never loses.
function depth(c,   i, place_of_card, deepest) {
  deepest = length(fold(named_repository_around(c)))
  for (i = 1; i <= COUNT[c, "recognise.folders"]; i++) {
    place_of_card = COMPARED[c, "recognise.folders", i]
    if (!lies_under(FOLDED_PATH, place_of_card)) continue
    if (index(place_of_card, "*")) {
      if (!is_a_client(c)) return length(FOLDED_PATH)
      continue
    }
    if (length(place_of_card) > deepest) deepest = length(place_of_card)
  }
  return deepest
}

# A card without a kind is a client's.
function is_a_client(c) {
  return VALUE[c, "kind"] != "own"
}

function claim(c, step) {
  if (step == 1 && lies_under(FOLDED_PATH, WORKSPACE[c])) return "its Workspace"
  if (step == 2 && named_folder(c, FOLDED_PATH) != "") return "folder"
  if (step == 2 && named_repository_around(c) != "") return "repository"
  if (step == 3 && named_word(c, FOLDED_SHORT) != "") return "word"
  # A card that cannot be read is a card too, so CARDS counts it.
  if (step == 4 && CARDS == 1) return "the only card"
  if (step == 4 && named_computer(c, "recognise.computers") != "") return "this computer"
  return ""
}

# Sets AROUND[1] to AROUND[AROUND_IT], every repository the thing lies in, INSIDE, the innermost of them, and CAME_IN, the
# innermost one that has an address: a repository without one came with the repository around it.
function find_repositories_around(path,   i, repository) {
  AROUND_IT = 0
  INSIDE = CAME_IN = ""
  for (i = 1; i <= REPOSITORIES; i++) {
    repository = REPOSITORY[i]
    if (path != repository && index(path, repository "/") != 1) continue
    AROUND[++AROUND_IT] = repository
    if (length(repository) > length(INSIDE)) INSIDE = repository
    if (ADDRESSES[repository] && length(repository) > length(CAME_IN)) CAME_IN = repository
  }
}

# The repository around the thing by which a card claims it, or nothing. The person's own card claims by one further out
# only while nothing between says that the thing may be a client's.
function named_repository_around(c,   inner) {
  inner = innermost_named_repository(c)
  if (inner == "" || inner == INSIDE || is_a_client(c)) return inner
  return length(CAME_IN) > length(inner) || some_client_word_names_it() ? "" : inner
}

# SEEN_ADDRESS is then the address the card names.
function innermost_named_repository(c,   i, inner) {
  inner = ""
  for (i = 1; i <= AROUND_IT; i++) {
    if (length(AROUND[i]) > length(inner) && named_repository(c, AROUND[i]) != "") inner = AROUND[i]
  }
  return inner
}

function some_client_word_names_it(   c) {
  for (c = 1; c <= CARDS; c++) if (READABLE[c] && is_a_client(c) && named_word(c, FOLDED_SHORT) != "") return 1
  return 0
}

# Whether the person's own card names a repository further out that lies at least this deep.
function own_repository_reaches(deep,   c, outer) {
  for (c = 1; c <= CARDS; c++) {
    if (!READABLE[c] || is_a_client(c)) continue
    outer = innermost_named_repository(c)
    if (outer != "" && outer != INSIDE && length(fold(outer)) >= deep) return 1
  }
  return 0
}

function works_here(c) {
  if (VALUE[c, "here"] != "" && VALUE[c, "here"] != "works for") return 0
  return named_computer(c, "agents_on") != ""
}

function this_computer() {
  return COMPUTER == "" ? "this computer, whose name is not known" : COMPUTER
}

function some_card_names(repository,   c) {
  for (c = 1; c <= CARDS; c++) if (READABLE[c] && named_repository(c, repository) != "") return 1
  return 0
}

function came_from(repository, address,   i) {
  for (i = 1; i <= ADDRESSES[repository]; i++) if (ADDRESS[repository, i] == address) return 1
  return 0
}

# Why this one thing asks before it goes to a place, or nothing. `written` is the place as somebody wrote it,
# `address` the same in the form of place(), `given` the name the thing was called by, which may be the name of a link.
# Afterwards AREA_OF_IT is the area of the thing, also when the answer is that of its repository.
function why_it_asks(path, written, address, given,   goes_home, known, name, reason, area) {
  whose(path)
  AREA_OF_IT = area = AREA
  if (BROKEN) return "a card on this computer cannot be read"
  if (!is_one_plain_address(written)) return "that is not one plain address"
  if (!AREA) return "nobody knows whose it is (" BY ")"
  if (!works_here(AREA)) return "agents do not work for " VALUE[AREA, "name"] " on " this_computer()

  goes_home = came_from(INSIDE, address)
  if (BY == "its Workspace") {
    if (goes_home && fold(INSIDE) == WORKSPACE[AREA]) return ""
    return "what lies in a Workspace goes without a question only to its own copy"
  }
  if (BY != "folder" && BY != "repository") return "no card names its folder or its repository"

  # git sends a repository home as a whole, so the answer for one file in it is the answer for the repository.
  if (goes_home && path != INSIDE) {
    reason = why_it_asks(INSIDE, written, address, "")
    AREA_OF_IT = area
    return reason == "" ? "" : "the repository goes there as a whole, and " reason
  }

  known = named_repository(AREA, INSIDE) != ""
  if (CAME_IN != "" && !some_card_names(CAME_IN)) return "no card names the repository " ADDRESS_SHOWN[CAME_IN, 1]
  # That a card names a repository around its own says whose it is. It opens nothing.
  if (BY == "repository" && !known) return "the card names a repository around it, and not its own"
  # A client's place that wins only because such a claim does not count opens nothing either.
  if (is_a_client(AREA) && !known && own_repository_reaches(depth(AREA))) return "another card names a repository around it"
  # Back to where it came from it may go only when the card names that very address: a repository may have a second one.
  if (named_place(AREA, "recognise.repositories", address) == "") goes_home = 0
  if (!goes_home && named_place(AREA, "send_to", address) == "") return "the card does not name " address
  if (known) return ""

  name = name_of(path)
  reason = word_of_another_area(name)
  if (reason == "" && given != "" && given != name) reason = word_of_another_area(given)
  return reason
}

# Two places in one text, or a line break in it, would let a thing go to a place that nobody allowed.
function is_one_plain_address(written) {
  return !is_bent(written) && written !~ /[ \t\r\n,;?#<>"|]|@[^\/]*@/
}

function word_of_another_area(name,   c) {
  for (c = 1; c <= CARDS; c++) {
    if (!READABLE[c] || c == AREA) continue
    if (named_word(c, fold(name)) != "") return "the name \"" name "\" holds a word of another area"
  }
  return ""
}
