// Proves that the tests bite. Each fault is one small change in a program, the kind somebody makes in a hurry, and the
// test that is named has to go red. Whoever changes a program plants one here.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { describe, test } from 'node:test';
import { PLUGIN } from './home.mjs';

const CARDS = 'programs/cards.awk';
const READER = 'programs/json.awk';
const ANSWER = 'programs/whose.awk';
const WHOSE = 'programs/whose';
const LIST = 'programs/list';
const TOPICS = 'programs/list.awk';
const START = 'programs/start';
const SAVE = 'Workspace/.githooks/save';
const COMMIT = 'Workspace/.githooks/pre-commit';
const PUSH = '.githooks/pre-push';

/** The test that has to go red: the file, and the name of the scene, or the whole file for the questions. */
const FAULTS = {
  'questions.test.mjs': [
    {
      what: 'a place that only begins alike',
      in: CARDS,
      from: 'if (parts < 2) return text == pattern',
      to: 'if (parts < 2) return index(text, pattern) == 1',
    },
    {
      what: 'a folder that only begins alike',
      in: CARDS,
      from: 'fits(path, folder_of_card "/*")',
      to: 'fits(path, folder_of_card "*")',
    },
    {
      what: 'a computer that only holds the things works on them',
      in: CARDS,
      from: '  if (VALUE[c, "here"] != "" && VALUE[c, "here"] != "works for") return 0\n',
      to: '',
    },
    {
      what: 'a repository goes home to an address that no card names',
      in: CARDS,
      from: '  if (named_place(AREA, "recognise.repositories", address) == "") goes_home = 0\n',
      to: '',
    },
    {
      what: 'a repository that no card names may go to an open place',
      in: CARDS,
      from: 'if (CAME_IN != "" && !some_card_names(CAME_IN))',
      to: 'if (0)',
    },
    {
      what: 'only the name of the file is read for a word',
      in: CARDS,
      from: 'FOLDED_SHORT = fold(short(path))',
      to: 'FOLDED_SHORT = fold(name_of(path))',
    },
    {
      what: 'the whole path is read for a word of another area',
      in: CARDS,
      from: '  name = name_of(path)\n',
      to: '  name = path\n',
    },
    {
      what: 'the name of a link does not count',
      in: CARDS,
      from: 'if (reason == "" && given != "" && given != name)',
      to: 'if (0)',
    },
    {
      what: 'a Workspace does not come first',
      in: CARDS,
      from: 'if (step == 1 && lies_under',
      to: 'if (step == 2 && lies_under',
    },
    {
      what: 'the outer of two repositories counts',
      in: CARDS,
      from: 'if (length(repository) > length(INSIDE)) INSIDE',
      to: 'if (INSIDE == "" || length(repository) < length(INSIDE)) INSIDE',
    },
    {
      what: 'a repository without an address steps out of the one around it',
      in: CARDS,
      from: 'if (step == 2 && named_repository_around(c) != "")',
      to: 'if (step == 2 && named_repository(c, INSIDE) != "")',
    },
    {
      what: 'only the innermost repository around a thing is looked at',
      in: WHOSE,
      from: 'if [ -e "$up/.git" ]; then printf \'%s\\n\' "$up"; fi',
      to: 'if [ -e "$up/.git" ]; then printf \'%s\\n\' "$up"; return; fi',
    },
    {
      what: 'a repository without an address may go, although nobody named the one around it',
      in: CARDS,
      from: 'if (CAME_IN != "" && !some_card_names(CAME_IN)) return "no card names the repository " ADDRESS_SHOWN[CAME_IN, 1]',
      to: 'if (ADDRESSES[INSIDE] && !some_card_names(INSIDE)) return "no card names the repository"',
    },
    {
      what: 'the client\'s word is not looked at before an outer repository of her own counts',
      in: CARDS,
      from: ' || some_client_word_names_it() ? "" : inner',
      to: ' ? "" : inner',
    },
    {
      what: 'the name of a repository around its own opens the way out',
      in: CARDS,
      from: 'if (BY == "repository" && !known) return',
      to: 'if (0) return',
    },
    {
      what: 'a folder that cannot be opened is passed over',
      in: ANSWER,
      from: '  if (UNSURE) {\n    WHY_NOT',
      to: '  if (0) {\n    WHY_NOT',
    },
    {
      what: 'a place with a line break',
      in: CARDS,
      from: '[ \\t\\r\\n,;?#<>"|]',
      to: '[ \\t\\r,;?#<>"|]',
    },
    {
      what: 'two places in one',
      in: CARDS,
      from: '[ \\t\\r\\n,;?#<>"|]|@[^\\/]*@',
      to: '[\\n?#<>"|]',
    },
    {
      what: 'a place with dots in it',
      in: CARDS,
      from: 'index(address, "..") || ',
      to: '',
    },
    {
      what: 'the same dots, written as numbers',
      in: CARDS,
      from: ' || tolower(address) ~ /%2e/',
      to: '',
    },
    {
      what: 'a repository with dots in its address',
      in: ANSWER,
      from: 'is_bent(address) ? "?" : place(address)',
      to: 'place(address)',
    },
    {
      what: 'a star that reaches over the slash',
      in: CARDS,
      from: ' && fits(server_of(address), server_of(pattern))',
      to: '',
    },
    {
      what: 'accents do not matter in an address',
      in: CARDS,
      from: '  return tolower(address)\n',
      to: '  return fold(address)\n',
    },
    {
      what: 'a port in an address matters',
      in: CARDS,
      from: '  if (match(address, /^[^\\/:]+:[0-9]+/)) sub(/:[0-9]+/, "", address)\n',
      to: '',
    },
    {
      what: 'a computer counts before a word',
      in: CARDS,
      from: 'if (step == 3 && named_word',
      to: 'if (step == 4 && named_word',
    },
    {
      what: 'two cards claim a repository',
      in: CARDS,
      from: 'if (claims > 1)',
      to: 'if (claims > 1 && BY != "repository")',
    },
    {
      what: 'the narrower place wins on the person\'s own card too',
      in: CARDS,
      from: '    if (!is_a_client(CLAIMANT[i])) continue\n    if (client) return 0\n    client = CLAIMANT[i]\n',
      to: '    if (!client || depth(CLAIMANT[i]) > depth(client)) client = CLAIMANT[i]\n',
    },
    {
      what: 'two cards claim a word',
      in: CARDS,
      from: 'if (claims > 1)',
      to: 'if (claims > 1 && step != 3)',
    },
    {
      what: 'two cards claim a computer',
      in: CARDS,
      from: 'if (claims > 1)',
      to: 'if (claims > 1 && step != 4)',
    },
    {
      what: 'a word holds back a file of a named repository',
      in: CARDS,
      from: '  if (known) return ""\n',
      to: '',
    },
    {
      what: 'a broken card does not count inside a repository',
      in: CARDS,
      from: 'if (BROKEN) return "a card',
      to: 'if (BROKEN && INSIDE == "") return "a card',
    },
    {
      what: 'a misspelt word under recognise',
      in: CARDS,
      from: 'return !has_a_strange_word_under_recognise(c)',
      to: 'return 1',
    },
    {
      what: 'only the first address of a repository is read',
      in: CARDS,
      from: 'for (i = 1; i <= ADDRESSES[repository]; i++) {',
      to: 'for (i = 1; i <= 1; i++) {',
    },
    {
      what: 'a client who went may be worked for',
      in: CARDS,
      from: 'if (!works_here(AREA)) return',
      to: 'if (0) return',
    },
    {
      what: 'what in a folder is somebody else\'s is not named',
      in: ANSWER,
      from: 'if (AREA == THINGS_AREA || (path in NAMED)) return',
      to: 'return',
    },
    {
      what: 'a link is not followed',
      in: WHOSE,
      from: 'while [ -L "$path" ]; do',
      to: 'while false; do',
    },
    {
      what: 'a shortcut of ssh is not asked',
      in: WHOSE,
      from: 'real_server=$(ssh -G',
      to: 'real_server=$(: -G',
    },
    {
      what: 'repositories in a folder are not looked at',
      in: WHOSE,
      from: '*/.git) tell_repository "${found%/.git}" ;;',
      to: '*/.git) ;;',
    },
  ],
  'whose.test.mjs': [
    {
      what: 'a client\'s thing is offered to go to a place for good',
      scene: 'a client\'s thing to a new place: only this once is offered',
      in: CARDS,
      from: 'return VALUE[c, "kind"] != "own"',
      to: 'return VALUE[c, "kind"] == "client"',
    },
    {
      what: 'nobody hears that the work of two areas does not mix',
      scene: 'a copy of the museum\'s plan cannot be seen, so with two cards every answer tells not to mix',
      in: ANSWER,
      from: 'if (CARDS > 1) print',
      to: 'if (CARDS > 9) print',
    },
    {
      what: 'without a card nothing may be changed',
      scene: 'the agent does what it is asked for',
      in: ANSWER,
      from: '  if (!CARDS) {\n    print_no_card()',
      to: '  if (0) {\n    print_no_card()',
    },
    {
      what: 'without a card a place is not asked about',
      scene: 'nothing leaves without a question',
      in: ANSWER,
      from: 'ask before anything leaves."\n  if (TO != "")',
      to: 'ask before anything leaves."\n  if (0)',
    },
    {
      what: 'without a card nobody hears that a page came from somebody',
      scene: 'a page out of somebody\'s repository: it says where that came from',
      in: ANSWER,
      from: 'i <= REPOSITORIES && i <= 10',
      to: 'i < 0',
    },
    {
      what: 'a card that cannot be read counts as no card',
      scene: 'one card, and it cannot be read: hands off, as with any card',
      in: ANSWER,
      from: '  if (!CARDS) {\n    print_no_card()',
      to: '  if (CARDS == (BROKEN ? 1 : 0)) {\n    print_no_card()',
    },
    {
      what: 'any thing that no card claims may be changed',
      scene: 'two cards, and none names it: hands off',
      in: ANSWER,
      from: '  if (!CARDS) {\n    print_no_card()',
      to: '  if (!AREA) {\n    print_no_card()',
    },
    {
      what: 'a folder of cards that leads nowhere counts as no card',
      scene: 'the folder of the cards leads nowhere: there may be a card, so hands off',
      in: WHOSE,
      from: 'while [ ! -e "$up" ] && [ ! -L "$up" ]; do',
      to: 'while [ ! -e "$up" ]; do',
    },
    {
      what: 'a folder of cards that cannot be opened counts as no card',
      scene: 'the folder of the cards cannot be opened: hands off',
      in: WHOSE,
      from: '  [ -d "$up" ] && [ -x "$up" ] || return 0\n  [ "$up" = "$1" ] && [ ! -r "$1" ]\n',
      to: '  [ ! -d "$up" ]\n',
    },
    {
      what: 'a card that stands only in the old folder is not read while the new one holds another',
      scene: "the museum's card stands only in the old folder, and the new one holds hers: its work is still the museum's",
      in: WHOSE,
      from: 'elif is_a_card "$areas/$file"; then',
      to: 'elif [ $# -gt 0 ]; then',
    },
    {
      what: 'of two cards that differ the new one counts',
      scene: "the museum's card differs in the two folders: it cannot be read, nothing leaves, and the list names both files",
      in: WHOSE,
      from: '&& ! cmp -s "$card" "$old_areas/$file"; then',
      to: '&& false; then',
    },
    {
      what: 'the same card in both folders counts twice',
      scene: 'the same card in both folders is one card, and nobody hears of it',
      in: WHOSE,
      from: 'elif is_a_card "$areas/$file"; then',
      to: 'elif false; then',
    },
    {
      what: 'of two names of the computer the last one counts',
      scene: 'the two folders give the computer two names: no card fits it',
      in: WHOSE,
      from: 'then name=; found=two; else',
      to: 'then found=two; else',
    },
    {
      what: 'a card saved under another name is passed over',
      scene: 'a card saved as Museum.json.txt counts as one that cannot be read',
      in: WHOSE,
      from: '"$folder"/*.[Jj][Ss][Oo][Nn]*',
      to: '"$folder"/*.json',
    },
    {
      what: 'a card that is a link to nowhere is passed over',
      scene: 'a card that is a link to nowhere counts as one that cannot be read',
      in: WHOSE,
      from: '  [ -f "$1" ] || [ -L "$1" ]\n',
      to: '  [ -f "$1" ]\n',
    },
    {
      what: 'the line end of Windows in the name of the computer',
      scene: 'the name of the computer was written on Windows: its line end does not count',
      in: WHOSE,
      from: ' | tr -d \'\\r\')',
      to: ')',
    },
    {
      what: 'nobody looks into a whole home folder',
      scene: 'a card names the whole home folder: a repository of the museum in it still asks first',
      in: WHOSE,
      from: '  [ -n "$to" ] && return 0\n',
      to: '',
    },
    {
      what: 'a repository in a folder with a tab in its name is not seen',
      scene: "a repository of the museum in a folder with a tab in its name is still the museum's",
      in: ANSWER,
      from: '  return substr($0, length($1) + 2)',
      to: '  return $2',
    },
    {
      what: 'a mail to somebody is taken for something that goes home',
      scene: 'Tomas is on the card: a mail to him may go',
      in: ANSWER,
      from: 'else if (WHY_NOT == "" && GOES_HOME) print',
      to: 'else if (WHY_NOT == "") print',
    },
    {
      what: 'a card that cannot be read is to be opened further',
      scene: "the museum's card, it has the number 2: nothing leaves",
      in: ANSWER,
      from: '  if (BROKEN) print "Offer',
      to: '  if (0) print "Offer',
    },
    {
      what: 'a third word is passed over',
      scene: 'a name with spaces and no quotes: told, and not answered for half of it',
      in: WHOSE,
      from: 'if [ $# -gt 2 ]; then',
      to: 'if false; then',
    },
    {
      what: 'agents_on may be one text',
      scene: "the museum's card, it says in one text where agents work, and not in a list: nothing leaves",
      in: CARDS,
      from: '!is_list(c, "agents_on") || ',
      to: '',
    },
    {
      what: 'what stands behind the end of a card is passed over',
      scene: "the museum's card, something stands behind its end: nothing leaves",
      in: READER,
      from: 'return !WRONG && AT > length(JSON)',
      to: 'return !WRONG',
    },
  ],
  'list.test.mjs': [
    {
      what: 'a card without a Workspace, and nothing is said about it',
      scene: 'the card names no Workspace: no save is offered',
      in: LIST,
      from: '[ -z "$card" ] || echo "The card of $area',
      to: '[ -n "$card" ] || echo "The card of $area',
    },
    {
      what: 'a field of another tool is taken for a misspelt one',
      scene: 'the fields of other tools: not a word about them, also when they look like ours',
      in: CARDS,
      from: '(off == 2 && length(ours[i]) > 5)',
      to: 'off == 2',
    },
    {
      what: 'a field like one of ours is told although ours is on the card',
      scene: 'the fields of other tools: not a word about them, also when they look like ours',
      in: CARDS,
      from: 'if (ours == "" || kind_of(c, ours) != "") continue',
      to: 'if (ours == "") continue',
    },
    {
      what: 'two letters turned round are not a misspelt field',
      scene: 'a misspelt field at the top is named',
      in: CARDS,
      from: 'if (i > 1 && j > 1 && a ==',
      to: 'if (0 && a ==',
    },
    {
      what: 'a long line in the list',
      scene: 'long lines are cut, and the two commands stand before the topics',
      in: TOPICS,
      from: 'shortened(NEXT_STEP)',
      to: 'NEXT_STEP',
    },
    {
      what: 'a newer Workspace is told to be older',
      scene: 'a newer one than the plugin\'s is not',
      in: LIST,
      from: '[ "$number_here" -lt "${number_in_plugin:-0}" ]',
      to: '[ "$number_here" != "$number_in_plugin" ]',
    },
    {
      what: 'without a card the list ends with an error',
      scene: 'the first day, nothing is there yet: the list still ends well, or an agent program would throw it away',
      in: LIST,
      from: '  say_no_card\n  exit 0',
      to: '  say_no_card\n  exit 1',
    },
    {
      what: 'topics that wait take no room from the others',
      scene: 'two topics wait and six are in work: those that wait come first, and five are named in all',
      in: LIST,
      from: '    room=$((room - $(count_lines "$waits")))\n',
      to: '',
    },
    {
      what: 'nobody hears that topics were left out',
      scene: 'seven topics wait: five are named, and none in work',
      in: LIST,
      from: '  [ "$1" -eq 0 ] || more=',
      to: '  [ "$1" -eq 0 ] || : ',
    },
    {
      what: 'the start does not say that agents may not work here',
      scene: 'the card does not let agents work here: said before the first change',
      in: LIST,
      from: '[ "$works_here" = no ]',
      to: 'false',
    },
    {
      what: 'a line is cut inside a letter',
      scene: 'a long line without spaces, in Japanese: it is not cut inside a letter',
      in: TOPICS,
      from: '  sub(/[\\300-\\377][\\200-\\277]*$/, "", text)',
      to: '  ',
    },
    {
      what: 'the oldest topic comes first',
      scene: 'the topic that was worked on last comes first',
      in: LIST,
      from: 'rows=$(rows_of_the_workspace | sort -r)',
      to: 'rows=$(rows_of_the_workspace | sort)',
    },
  ],
  'doors.test.mjs': [
    {
      what: 'a word that only bash knows, in a program that sh runs',
      scene: 'a new conversation gets the whole text, letter by letter, and under it the list',
      needs: '/usr/bin/dash',
      in: START,
      from: '  sh "$programs/list"',
      to: '  [[ -n $programs ]] && sh "$programs/list"',
    },
    {
      what: 'a quotation mark ends the text for Copilot',
      scene: 'a new conversation gets the whole text, letter by letter, and under it the list',
      in: START,
      from: String.raw`; s/\"/\\\\\"/g`,
      to: '',
    },
    {
      what: 'Codex is not told of its hook file',
      scene: 'each description names its hook file',
      in: 'plugin.json',
      from: '"hooks": "./hooks/codex.json",',
      to: '',
    },
    {
      what: 'one program is taken for another',
      scene: 'a new conversation gets the whole text, letter by letter, and under it the list',
      in: 'hooks/codex.json',
      from: 'start\\" codex',
      to: 'start\\" copilot',
    },
  ],
  'before a push.test.mjs': [
    {
      what: 'a name is found and it goes all the same',
      scene: 'a private name in a file, as it stands on the list: refused, and the name is not shown',
      in: PUSH,
      from: '  refused=1\n  while read -r line',
      to: '  while read -r line',
    },
    {
      what: 'the words of the old list are passed over',
      scene: 'both places hold a list: the words of both count, also when the first ends without a line end',
      in: PUSH,
      from: '"$new_list" "$old_list" >',
      to: '"$new_list" >',
    },
    {
      what: 'a name inside a longer word',
      scene: 'a private name in a file, inside a word with capitals: refused, and the name is not shown',
      in: PUSH,
      from: 'taken_apart = apart($0)',
      to: 'taken_apart = ""',
    },
    {
      what: 'a product written as two words',
      scene: 'a private name in a file, a product written as two words: refused, and the name is not shown',
      in: PUSH,
      from: '  add_name(apart($0))\n',
      to: '',
    },
    {
      what: 'a name over two lines',
      scene: 'a private name in a file, two words, broken over two lines: refused, and the name is not shown',
      in: PUSH,
      from: '  before = as_it_stands\n  before_apart = taken_apart\n',
      to: '',
    },
    {
      what: 'the text of a tag',
      scene: 'a private name in the text of a tag',
      in: PUSH,
      from: "look_into 'the text of a tag'",
      to: ':',
    },
    {
      what: 'a commit that lies on another server',
      scene: 'a commit that already lies on another server is still looked at',
      in: PUSH,
      from: 'git ls-remote "$server"',
      to: 'git for-each-ref --format="%(objectname)" refs/remotes',
    },
    {
      what: 'a new address behind the name of a server',
      scene: 'a new address stands behind the name of a server: an old history is looked at again',
      in: PUSH,
      from: 'git ls-remote "$server"',
      to: 'git for-each-ref --format="%(objectname)" "refs/remotes/$1"',
    },
    {
      what: 'a name cut in two by a hyphen',
      scene: 'a private name in a file, one word, cut in two by a hyphen: refused, and the name is not shown',
      in: PUSH,
      from: '"  |  " together($0) " "',
      to: '" "',
    },
    {
      what: 'a name in quotes from a printed page',
      scene: 'a private name in a file, in quotes from a printed page: refused, and the name is not shown',
      in: PUSH,
      from: '  gsub(/\\302[\\200-\\277]|\\342\\200[\\200-\\277]/, " ", text)\n',
      to: '',
    },
    {
      what: 'only the name of the branch here is read',
      scene: 'a private name in the name that the branch gets on the server',
      in: PUSH,
      from: '"$name_here" "$name_there" >',
      to: '"$name_here" >',
    },
    {
      what: 'a file that nobody can look into goes',
      scene: 'a private name in a file with a line break in its name: nobody can look into it, so it does not go',
      in: PUSH,
      from: 'Give it another name."\n    refused=1',
      to: 'Give it another name."',
    },
    {
      what: 'the refusal shows the name of the file',
      scene: 'a private name in the name of a file and in its text: the refusal does not show it',
      in: PUSH,
      from: 'if [ $? -eq 1 ]; then shown=$file; else shown="a file of $short_number"; fi',
      to: 'shown=$file',
    },
  ],
  'save/nothing around it.test.mjs': [
    {
      what: 'no look at the temporary folder',
      scene: 'there is no temporary folder: nothing is saved',
      in: SAVE,
      from: '|| {\n  echo \'Not saved: there is no room in the temporary folder, so nobody can look at what would go out. Tell the person.\'\n  exit 1\n}',
      to: '',
    },
    {
      what: 'the repository around a Workspace is saved',
      scene: 'a Workspace without a git inside another repository: the save stops and touches nothing',
      in: SAVE,
      from: 'while [ "$up" != "$top" ] &&',
      to: 'while false &&',
    },
    {
      what: 'any repository counts as a Workspace',
      scene: 'any other repository is no Workspace',
      in: SAVE,
      from: 'if [ ! -d Topics ] && [ ! -f .githooks/save ]; then',
      to: 'if false; then',
    },
  ],
  'save/one person.test.mjs': [
    {
      what: 'the line "Open to" is not read',
      scene: 'the line "Open to" names a team: nothing is saved, brought in or sent',
      in: SAVE,
      from: 's/^\\*\\*Open to:\\*\\* *//p',
      to: 's/^\\*\\*Opened to:\\*\\* *//p',
    },
    {
      what: 'the first of two names counts as the only one',
      scene: 'the line "Open to" names Ida and one more: nothing is saved, brought in or sent',
      in: SAVE,
      from: '! is_same_name "$name" "$me"; then',
      to: '! is_same_name "${name%%,*}" "$me"; then',
    },
    {
      what: 'nobody looks who says yes',
      scene: 'somebody else says yes there: nothing is saved, brought in or sent',
      in: SAVE,
      from: 's/^\\*\\*Says yes to[^:]*:\\*\\* *//p',
      to: 's/^\\*\\*Says no to[^:]*:\\*\\* *//p',
    },
    {
      what: 'another name in the settings counts for nothing',
      scene: 'the settings name somebody else: nothing is saved, brought in or sent',
      in: SAVE,
      from: 'list_who_can_open_it() {\n  page_in "$1" .githooks/settings | sed -n \'s/^open=//p\'\n',
      to: 'list_who_can_open_it() {\n',
    },
    {
      what: 'what comes from the server is not read first',
      scene: 'the page that comes from the server names a team: the work stays here, and nothing is brought in',
      in: SAVE,
      from: '    stop_when_somebody_else_is_named "$theirs" \'Saved here only, and nothing was brought in or sent\'\n',
      to: '',
    },
    {
      what: 'a server and nobody named: everything goes',
      scene: 'the save stays here and asks, and the answer in the settings sends it',
      in: SAVE,
      from: '    doubt=\'README.md does not say who can open this Workspace\'\n',
      to: '',
    },
    {
      what: 'the answer on the other laptop is not seen',
      scene: 'he answered on one laptop, and the other one shows work signed by somebody else: it does not ask again',
      in: SAVE,
      from: ' || says_nobody_else "$theirs"; then',
      to: '; then',
    },
    {
      what: 'nobody is told without a server, and yet asked',
      scene: 'there is no server: nothing can go out, so nobody is asked',
      in: SAVE,
      from: '  if [ -z "$server" ]; then\n    find_other_name\n    sent=',
      to: '  if [ -z "$server" ]; then\n    find_doubt\n    sent=',
    },
    {
      what: 'nobody looks who worked in it',
      scene: 'the save stays here, brings nothing in, and asks',
      in: SAVE,
      from: 'HEAD ${theirs:+"$theirs"} | sort -u | without_me |',
      to: 'HEAD ${theirs:+"$theirs"} | sort -u | sed \'/./d\' |',
    },
    {
      what: 'the answer does not settle it',
      scene: 'it was Ida herself under another name: open= settles it, and everything goes on',
      in: SAVE,
      from: '  if says_nobody_else folder || says',
      to: '  if says',
    },
    {
      what: 'only the first look at the server counts',
      scene: "Tomas sends at the very moment of the save: Ida's work stays here",
      in: SAVE,
      from: '    find_doubt\n    if [ -n "$doubt" ]; then\n      sent=',
      to: '    [ -n "$now" ] && [ $attempt -gt 1 ] || find_doubt\n    if [ -n "$doubt" ]; then\n      sent=',
    },
    {
      what: 'capitals make another person',
      scene: 'capitals make nobody else',
      in: SAVE,
      from: '  [ "$(small "$1")" = "$(small "$2")" ]',
      to: '  [ "$1" = "$2" ]',
    },
  ],
  'save/lines of other tools.test.mjs': [
    {
      what: 'every line of the server is fetched',
      scene: 'the other laptop does not bring that line in, and does not take it away',
      in: SAVE,
      from: '"+refs/heads/$1:refs/remotes/origin/$1"',
      to: "'+refs/heads/*:refs/remotes/origin/*'",
    },
    {
      what: 'what is gone from the server goes here too',
      scene: 'the tool brought its line here itself, and it is gone from the server: it stays here',
      in: SAVE,
      from: '--no-prune origin "+refs/heads/$1:refs/remotes/origin/$1"',
      to: "--prune origin '+refs/heads/*:refs/remotes/origin/*'",
    },
    {
      what: 'the line of a tool counts as the main line',
      scene: 'the tool was the first to send anything to a new server: the Workspace goes beside it',
      in: SAVE,
      from: '  if ! git merge-base HEAD "refs/remotes/origin/$now_called" >/dev/null 2>&1; then return 0; fi',
      to: '  if false; then return 0; fi',
    },
    {
      what: 'every line here is sent',
      scene: 'a line of a tool that lies here is not sent',
      in: SAVE,
      from: '"HEAD:refs/heads/$main_line" >/dev/null',
      to: '"HEAD:refs/heads/$main_line" "refs/heads/*:refs/heads/*" >/dev/null',
    },
  ],
  'save/older Workspace.test.mjs': [
    {
      what: 'the check of the person is put aside',
      scene: 'a person with a check of their own keeps it',
      in: SAVE,
      from: '  if [ -n "$(find "$git_folder/hooks" ! -type d ! -name \'*.sample\' 2>/dev/null)" ]; then return 0; fi\n',
      to: '',
    },
    {
      what: 'a check for the whole computer is not seen',
      scene: 'a check for the whole computer stays too',
      in: SAVE,
      from: 'if [ -n "$(git config core.hooksPath)" ] ||',
      to: 'if',
    },
    {
      what: 'the check is never turned on',
      scene: 'nothing was set up: the first save turns the check of the Workspace on',
      in: SAVE,
      from: '  patient_git config core.hooksPath .githooks\n',
      to: '  :\n',
    },
    {
      what: 'the line end of Windows in README.md',
      scene: 'an editor of Windows wrote README.md: its line ends change nobody',
      in: SAVE,
      from: " | tr -d '\\r' | sed 's/ *$//'",
      to: " | sed 's/ *$//'",
    },
    {
      what: 'a folder with a git of its own goes in empty',
      scene: 'it is said once, and no empty folder goes instead of it',
      in: SAVE,
      from: 'sed -n \'s|/$||p\' > "$temporary/own"',
      to: 'sed -n "/^$/p" > "$temporary/own"',
    },
    {
      what: 'an old lock stays for ever',
      scene: 'it is from long ago, and its number is another program now: the save goes on',
      in: SAVE,
      from: '-mmin +10',
      to: '-mmin +99999999',
      also: ['[ $tries -gt 600 ]', '[ $tries -gt 3 ]'],
    },
    {
      what: "what the person's own git ignores is not told",
      scene: "the person's own git ignores every PDF: said once, with the way to let them in",
      in: SAVE,
      from: '  say_what_git_ignores\n',
      to: '',
    },
    {
      what: 'a copy of another name is not told',
      scene: 'the other copy is not called origin: the save says that nothing is sent there',
      in: SAVE,
      from: 'sent=${other_name:+"',
      to: 'sent=${no_name:+"',
    },
  ],
  'save/alone.test.mjs': [
    {
      what: 'a film was left out, and the person need not hear of it',
      scene: 'a large film with brackets in its name: left out, and said once',
      in: SAVE,
      from: ' && [ "$left_out_before" = "$(cat "$told" .gitignore 2>/dev/null)" ]',
      to: '',
    },
    {
      what: 'the words of a save are kept with every line',
      scene: 'words of several lines: only the first line is kept',
      in: SAVE,
      from: 'words=$(first_line "$request")',
      to: 'words=$request',
    },
    {
      what: 'a misspelt request counts as the words of a save',
      scene: 'a word that begins like a request and is none: refused, and not taken for the words of a save',
      in: SAVE,
      from: '  --*)\n',
      to: '  --)\n',
    },
    {
      what: 'a large file is left out without a word',
      scene: 'a large film with brackets in its name: left out, and said once',
      in: SAVE,
      from: '  echo "Left out: \\"$1\\" has $(megabytes',
      to: '  : "Left out: \\"$1\\" has $(megabytes',
    },
    {
      what: 'a large file is told with every save',
      scene: 'a file grew too large: said once, and the rest is saved',
      in: SAVE,
      from: 'elif ! stands_in "$file" "$told"; then',
      to: 'else',
    },
  ],
  'save/at once.test.mjs': [
    {
      what: 'two saves at once do not wait',
      scene: 'another save holds the Workspace: this one waits, and then saves',
      in: SAVE,
      from: 'until is_made_by_me "$lock"; do',
      to: 'until mkdir -p "$lock" 2>/dev/null; do',
    },
    {
      what: 'a lock is not read again before it is cleared',
      scene: 'a save ended and the next one took the lock meanwhile: it is not taken for the dead one',
      in: SAVE,
      from: '  [ "$(cat "$lock/by" 2>/dev/null)" = "$number" ]\n',
      to: '  return 0\n',
    },
    {
      what: 'who clears a lock does not look again',
      scene: 'a save ended and the next one took the lock meanwhile: it is not taken for the dead one',
      in: SAVE,
      from: 'is_dead && rm -rf "$lock"',
      to: 'rm -rf "$lock"',
    },
    {
      what: 'two clear a dead lock',
      scene: 'two saves find the same dead lock: one clears it, the other waits',
      in: SAVE,
      from: 'if is_made_by_me "$lock.old"',
      to: 'if mkdir -p "$lock.old" 2>/dev/null',
    },
    {
      what: 'a lock that comes and goes counts as no leave',
      scene: 'a lock that comes and goes does not mean that nobody may write there',
      in: SAVE,
      from: 'if [ ! -d "$lock" ] && ! can_write_beside_it; then',
      to: 'if [ ! -d "$lock" ]; then',
    },
    {
      what: 'bringing it up to date forgets a page that is being joined',
      scene: 'another conversation brings the Workspace up to date while a page is joined: the joined page stays',
      in: SAVE,
      from: '  if there_is MERGE_HEAD; then\n    echo \'Not brought',
      to: '  if false; then\n    echo \'Not brought',
    },
    {
      what: 'the lock trusts mkdir alone',
      scene: 'mkdir says yes although another save holds the Workspace: this one waits all the same',
      in: SAVE,
      from: '(set -C; : >',
      to: '(: >',
    },
    {
      what: 'a picture is to be joined like a page',
      scene: 'both changed the same picture: nobody can join that, so the person is asked which one stays',
      in: SAVE,
      from: 'elif is_text HEAD MERGE_HEAD "$file"; then',
      to: 'elif true; then',
    },
    {
      what: 'another conversation decides which picture stays',
      scene: 'both changed the same picture: nobody can join that, so the person is asked which one stays',
      in: SAVE,
      from: '  if [ -n "$is_joining" ]; then stop_before_a_choice "$@"; fi\n',
      to: '',
    },
    {
      what: 'a save takes away whichever lock lies there',
      scene: 'a save slept with the laptop, and another one holds the Workspace now: it leaves that lock alone',
      in: SAVE,
      from: 'if [ -n "$own_lock" ] && [ "$(cat "$own_lock/by" 2>/dev/null)" = $$ ]; then',
      to: 'if [ -n "$own_lock" ]; then',
    },
    {
      what: 'a full disk looks like another save',
      needs: '/dev/full', // only Linux has a file that is always full
      scene: 'the disk is full: the save says so, and leaves no lock behind',
      in: SAVE,
      from: '(echo $$ > "$1/by") 2>/dev/null && return 0\n',
      to: '(echo $$ > "$1/by") 2>/dev/null && return 0\n  echo "Not saved: another save has not finished."\n  exit 1\n',
    },
  ],
  'save/copy of the folder.test.mjs': [
    {
      what: 'a side line is sent as it is called',
      scene: 'the work goes to the main line, and the save names the folder to go on in',
      in: SAVE,
      from: '"HEAD:refs/heads/$main_line" >/dev/null',
      to: 'HEAD >/dev/null',
    },
    {
      what: 'the save does not say that the folder is behind',
      scene: 'unsaved changes in the folder: they are not touched, and its own save brings both together',
      in: SAVE,
      from: '  elif [ -n "$is_on_server" ]; then',
      to: '  elif false; then',
    },
  ],
  'save/side line.test.mjs': [
    {
      what: 'a side line is not put onto the main line',
      scene: 'somebody made one in the folder itself: the work goes to the main line, and the folder too',
      in: SAVE,
      from: '  if [ -n "$aside" ]; then bring_to_main_line; fi\n',
      to: '',
    },
  ],
  'save/by hand.test.mjs': [
    {
      what: 'a large file, committed by hand',
      scene: 'a file over 5 MB: stopped',
      in: COMMIT,
      from: 'LARGEST=5242880',
      to: 'LARGEST=52428800',
    },
    {
      what: 'two versions side by side, committed by hand',
      scene: 'two versions side by side in one page: stopped',
      in: COMMIT,
      from: "grep --cached --no-color --full-name -lIE '^(<<<<<<<|>>>>>>>) '",
      to: "grep --cached --no-color --full-name -lIE '^(<<<<<<<<|>>>>>>>>) '",
    },
  ],
  'save/settings of the person.test.mjs': [
    {
      what: 'the save believes the program that the person compares with',
      scene: 'another program compares, and git believes it: a line is saved and sent, and a page with two versions is not',
      in: SAVE,
      from: 'git diff --no-ext-diff --no-textconv',
      to: 'git diff --no-textconv',
    },
    {
      what: 'the check reads names that git has coloured',
      scene: 'git shows colours everywhere: a line is saved and sent, and a page with two versions is not',
      in: COMMIT,
      from: 'git grep --cached --no-color',
      to: 'git grep --cached',
    },
    {
      what: 'the save puts unsaved work of the folder aside',
      scene: 'git puts unsaved work aside, and a copy of the folder is saved: the folder itself keeps its page',
      in: SAVE,
      from: '(cd "$folder" && bring_together "$saved" ',
      to: '(cd "$folder" && git merge -q "$saved" ',
    },
    {
      what: 'the save joins as the person set it up: only forward',
      scene: 'git may only go forward: what was written on two laptops is joined all the same',
      in: SAVE,
      from: 'merge -q --no-edit --ff --commit',
      to: 'merge -q --no-edit --commit',
    },
    {
      what: 'the save joins as the person set it up: unsaved work put aside',
      scene: 'git puts unsaved work aside when it joins: no page gets two versions without a word',
      in: SAVE,
      from: 'patient_git -c merge.autoStash=false -c',
      to: 'patient_git -c',
    },
    {
      what: 'the save sends as the person set it up',
      scene: 'git sends tags along: a private mark stays where it was made',
      in: SAVE,
      from: 'push -q --no-follow-tags origin',
      to: 'push -q origin',
    },
    {
      what: 'git joins by what it remembers',
      scene: 'git remembers how a page was joined once: the save asks all the same, and both versions stand in the page',
      in: SAVE,
      from: ' -c rerere.enabled=false',
      to: '',
    },
    {
      what: 'git shortens the words of a save',
      scene: 'git takes lines with # out of the words of a save: they are kept, and it saves',
      in: SAVE,
      from: 'commit -q --cleanup=whitespace',
      to: 'commit -q',
    },
    {
      what: 'a join that is no join',
      scene: 'git makes one commit of all that a join brings, and no join of it: the save sends all the same',
      in: SAVE,
      from: ' --commit --no-squash',
      to: ' --commit',
    },
    {
      what: 'the save follows the folder that a hook names',
      scene: 'from a hook of another repository, which tells git its own folder: only the Workspace is saved',
      in: SAVE,
      from: 'unset $(git rev-parse --local-env-vars) GIT_NAMESPACE\n',
      to: '',
    },
    {
      what: 'a folder of another user has no git',
      scene: 'in a folder that belongs to another user: nobody says that there are no earlier versions',
      in: SAVE,
      from: '    *safe.directory*)',
      to: '    *no.such.words*)',
    },
  ],
  'save/what it says.test.mjs': [
    {
      what: 'the save says that it sent what the server did not take',
      scene: 'the server answers and does not take it',
      in: SAVE,
      from: '  sent=" here. $server did not take it; the next save tries again"',
      to: '  sent=" and sent to $server"',
    },
    {
      what: 'the check refuses, and the save goes on',
      scene: 'the check stops it: nothing is saved, nothing is sent, and the save ends with an error',
      in: SAVE,
      from: '  echo \'Not saved. Mend what is named above and save again.\'\n  exit 1\n',
      to: '  echo \'Not saved. Mend what is named above and save again.\'\n',
    },
    {
      what: 'the save gives up when the other laptop sends at that moment',
      scene: 'another page: that one comes in, and this one goes out with the same save',
      in: SAVE,
      from: 'for attempt in 1 2 3 4 5 6 7 8 9; do',
      to: 'for attempt in 1; do',
    },
    {
      what: 'a join that the check refuses counts as saved',
      scene: 'a check of her own refuses a join that keeps only what Ida wrote: not saved',
      in: SAVE,
      from: 'if [ -z "$is_joining" ] && compare --cached --quiet; then return 0; fi',
      to: 'if compare --cached --quiet; then return 0; fi',
    },
    {
      what: 'two versions that meet while it is sent are not named',
      scene: 'the same place of the same page: the agent joins the two versions',
      in: SAVE,
      from: 'then join_with "$theirs" "$server"; fi',
      to: 'then bring_together "$theirs" >/dev/null || return 0; fi',
    },
    {
      what: 'the old main line is made anew on the server',
      scene: 'its main line has another name now: nothing goes out under the old one, and the agent gets the command',
      in: SAVE,
      from: '  if ! git merge-base HEAD "refs/remotes/origin/$now_called" >/dev/null 2>&1; then return 0; fi',
      to: '  return 0',
    },
    {
      what: 'an answer that got lost counts as a no',
      scene: 'it takes the save, and its answer gets lost: the save says that it was sent',
      in: SAVE,
      from: '    if is_in HEAD "$theirs" || send_main_line; then',
      to: '    if send_main_line; then',
    },
  ],
  'workspace law.test.mjs': [
    {
      what: 'the law judges what a join brings in',
      scene: 'a file with a wrong name comes in from the other laptop: it stops no join',
      in: COMMIT,
      from: '    { raw_changes HEAD; raw_changes MERGE_HEAD; } | sort | uniq -d\n',
      to: '    raw_changes HEAD\n',
    },
    {
      what: 'the law judges what nobody saves',
      scene: 'a file with a wrong name lies there from before: it stops no save',
      in: COMMIT,
      from: '| xargs -0 lawcheck check',
      to: '> /dev/null; lawcheck check --full',
    },
    {
      what: 'the law takes a name with a dash for an option',
      scene: 'the name of a new file begins with a dash: the law judges it, and does not take it for an option',
      in: COMMIT,
      from: 's|^|./|',
      to: 's|^||',
    },
  ],
  'save/while git joins.test.mjs': [
    {
      what: 'nothing is kept of a page that git replaces',
      scene: '--update: both lines are in the page',
      in: SAVE,
      from: '  keep_what_git_replaces "$1"\n',
      to: '',
    },
    {
      what: 'a page that was moved here is not kept in its new place',
      scene: 'the page was moved here and changed on the other laptop: both lines are in it, in its new place',
      in: SAVE,
      from: '--diff-filter=MDT HEAD "$1"',
      to: '--diff-filter=MDT "HEAD...$1"',
    },
    {
      what: 'a page is held although something in it is not saved',
      scene: 'nothing comes in for a page with an unsaved line, and another agent writes it anew: it gets no marks',
      in: SAVE,
      from: '!($0 in UNSAVED)',
      to: '1',
    },
    {
      what: 'a name with a dash is an option when two pages are compared',
      scene: 'the name of the page begins with a dash: both lines are in it',
      in: SAVE,
      from: 'cmp -s "$kept/$file" "./$file"\n      case',
      to: 'cmp -s "$kept/$file" "$file"\n      case',
    },
    {
      what: 'a name with a dash is an option when two pages are joined',
      scene: 'the name of the page begins with a dash: both lines are in it',
      in: SAVE,
      from: '"$temporary/before" "./$file"',
      to: '"$temporary/before" "$file"',
    },
    {
      what: 'a page that became a link is not held',
      scene: 'the page is a link on the other laptop: what the other agent wrote gets a place of its own, and nothing goes through the link',
      in: SAVE,
      from: '--diff-filter=MDT HEAD',
      to: '--diff-filter=MD HEAD',
    },
    {
      what: 'what was written goes through a link into another page',
      scene: 'the page is a link on the other laptop: what the other agent wrote gets a place of its own, and nothing goes through the link',
      in: SAVE,
      from: 'if [ -d "$file" ] || [ -h "$file" ] ||',
      to: 'if [ -d "$file" ] ||',
    },
    {
      what: 'nobody looks what a dead save held',
      scene: 'a save was cut off after the join: the next one puts what the other agent wrote beside, once',
      in: SAVE,
      from: 'take_lock\nput_back_what_a_dead_save_kept\n',
      to: 'take_lock\n',
    },
    {
      what: 'a page that was taken away is not kept',
      scene: 'it was taken away on the other laptop: what the other agent wrote lies there still',
      in: SAVE,
      from: '--diff-filter=MDT HEAD "$1"',
      to: '--diff-filter=MT HEAD "$1"',
    },
    {
      what: 'a join is taken back after the second names are gone',
      scene: '--update takes the join back, because the page has an unsent line here and was taken away there: what the other agent wrote stays',
      in: SAVE,
      from: '= --update ]; then take_the_join_back; fi\n  put_back_what_was_written_meanwhile\n',
      to: '= --update ]; then put_back_what_was_written_meanwhile; take_the_join_back; fi\n  put_back_what_was_written_meanwhile\n',
    },
    {
      what: 'the page of before covers what came in',
      scene: 'an ordinary save: both lines are in the page',
      in: SAVE,
      from: 'git merge-file -q -L \'written here\' -L before -L \'came in\' "$kept/$file" "$temporary/before" "./$file" 2>/dev/null',
      to: 'true',
    },
    {
      what: 'a folder in the place of a page takes what was written',
      scene: 'there is a folder on the other laptop where the page was: what the other agent wrote gets a place of its own',
      in: SAVE,
      from: 'if [ -d "$file" ] || [ -h',
      to: 'if [ -h',
    },
    {
      what: 'the folder of the main line is brought forward by git alone',
      scene: 'a copy of the folder brings its work into the folder where the other agent writes',
      in: SAVE,
      from: 'bring_together "$saved" --ff-only',
      to: 'git merge -q "$saved" --ff-only',
    },
    {
      what: 'nobody looks whether git dropped what came',
      scene: 'git drops what was written on the other laptop in another page: the save joins once more, and both are there',
      in: SAVE,
      from: 'if [ $joined -eq 0 ] && it_brought_nothing; then',
      to: 'if false; then',
    },
    {
      what: 'the join that dropped something stays',
      scene: 'git drops what was written on the other laptop in the same page: the save joins once more, and both are there',
      in: SAVE,
      from: '    patient_git reset -q --soft "$before_it"\n',
      to: '',
    },
    {
      what: 'a join that was held up is not tried again',
      scene: 'the page that comes in too: the save takes that line as well, and everything is sent',
      in: SAVE,
      from: '    [ $round -lt 5 ] || break\n',
      to: '    break\n',
    },
    {
      what: 'a name that git cut off counts as a file in the way',
      scene: 'a hundred pages that come in too: the save takes all those lines, and everything is sent',
      in: SAVE,
      from: 'if is_named_whole "$file"; then',
      to: 'if true; then',
    },
    {
      what: 'a file that no save takes is taken for one that is written to again',
      scene: 'a drawing that has grown too large to be saved: the save names it and what to do, and does not try for ever',
      in: SAVE,
      from: '    [ -s "$temporary/staying" ] || continue\n',
      to: '    continue\n',
    },
  ],
  'save/only here.test.mjs': [
    {
      what: 'git takes a join back together with what is not saved',
      scene: '--update: it was taken away on the other laptop, and here it has a line that is not sent and one that is not saved: both stay',
      in: SAVE,
      from: 'if [ -s "$temporary/unsaved" ]; then',
      to: 'if false; then',
    },
    {
      what: 'git writes over a film that was left out',
      scene: '--update: the one here stays, and the agent hears what to do',
      in: SAVE,
      from: '"$1" HEAD; then return 0; fi\n  stop_when_something_lies_in_the_way "$1"\n',
      to: '"$1" HEAD; then return 0; fi\n',
    },
    {
      what: 'a save writes over a film that was left out',
      scene: 'an ordinary save: the one here stays, and the agent hears what to do',
      in: SAVE,
      from: '    stop_when_something_lies_in_the_way "$1"\n    bring_together "$1" && return 0\n',
      to: '    bring_together "$1" && return 0\n',
    },
    {
      what: 'a page comes over a folder',
      scene: 'a page comes where a folder with something that git ignores lies',
      in: SAVE,
      from: 'if (tolower(path) in FILE) hit = path',
      to: 'if (0) hit = path',
    },
    {
      what: 'a small file under the name of a film is passed over without a word',
      scene: 'a small file under the name of a film that was left out once: said once, and it goes when the line is taken out',
      in: SAVE,
      from: 'is_small_now "$file" && ',
      to: 'false && ',
    },
    {
      what: 'a page that was taken away has two versions',
      scene: 'it was taken away here, and got a line on the other laptop: nobody is asked for a version that is not there',
      in: SAVE,
      from: '    if ! has_two_versions "$file"; then\n',
      to: '    if false; then\n',
    },
    {
      what: 'a join takes a large file from every laptop',
      scene: 'a scan came in with git itself, and two versions of a page are joined: the scan stays everywhere',
      in: SAVE,
      from: '    if is_kept_already "$(git rev-parse ":$file")"; then continue; fi\n    patient_git reset',
      to: '    patient_git reset',
    },
    {
      what: 'the name of a film goes into the last line of .gitignore',
      scene: '.gitignore ends without a line end: the name of the film gets a line of its own',
      in: SAVE,
      from: 'then echo >> .gitignore; fi',
      to: 'then :; fi',
    },
    {
      what: 'every page with marks of git is stopped',
      scene: 'a guide among the sources: it is saved as it came, also when two versions of a page are joined',
      in: COMMIT,
      from: '  [ -n "$known" ]\n',
      to: '  :\n',
    },
    {
      what: "our check does not run beside the person's",
      scene: 'Ida has checks of her own for the whole computer: a page with two versions does not go out all the same',
      in: SAVE,
      from: '    sh "$own_folder/pre-commit" || not_saved\n',
      to: '    :\n',
    },
    {
      what: 'git is asked about each file that comes in',
      scene: 'a folder with 300 pages got another name, and one line is joined: the save does not ask git about each of them',
      in: SAVE,
      from: "| awk -v most=$LARGEST '$1 + 0 > most' | while",
      to: '| while',
    },
  ],
};

/** Runs one test file of a copy, or one scene of it, on this computer's own shell. Gives whether it is green. */
function isGreen(folder, file, scene) {
  const env = { ...process.env, ON_LAPTOP: 'own' };
  delete env.NODE_TEST_CONTEXT; // or the inner run would report to the outer one
  const only = scene ? [`--test-name-pattern=${scene.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}`] : [];
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [...only, join(folder, 'test', file)], { env, stdio: 'ignore' });
    child.on('close', (exit) => resolve(exit === 0));
  });
}

function copyOfTheRepository() {
  const folder = mkdtempSync(join(tmpdir(), 'house-rules-planted-'));
  cpSync(PLUGIN, folder, { recursive: true, filter: (path) => basename(path) !== '.git' });
  return folder;
}

/** Changes one place in a file. When the place is gone, the fault proves nothing any more and has to be written anew. */
function plant(folder, file, from, to) {
  const path = join(folder, file);
  const parts = readFileSync(path, 'utf8').split(from);
  assert.equal(parts.length, 2, `${file} holds this ${parts.length - 1} times and not once: ${from}`);
  writeFileSync(path, parts.join(to));
}

const atOnce = { concurrency: Math.max(2, Math.ceil(availableParallelism() / 2)) };

describe('without a fault every test is green, or a red one would prove nothing', atOnce, () => {
  for (const file of Object.keys(FAULTS)) {
    test(file, async () => assert.ok(await isGreen(PLUGIN, file)));
  }
});

describe('planted faults', atOnce, () => {
  for (const [file, faults] of Object.entries(FAULTS)) {
    for (const { what, needs, scene, in: program, from, to, also } of faults) {
      const skip = needs && !existsSync(needs) && `this computer has no ${needs}`;
      test(`${what} (${file})`, { skip }, async () => {
        const folder = copyOfTheRepository();
        try {
          plant(folder, program, from, to);
          if (also) plant(folder, program, ...also);
          assert.equal(await isGreen(folder, file, scene), false, `nobody saw it: ${scene ?? file} is still green`);
        } finally {
          rmSync(folder, { recursive: true, force: true });
        }
      });
    }
  }
});
