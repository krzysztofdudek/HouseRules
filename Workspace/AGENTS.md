# For an agent that opens this folder

`README.md` says what goes where. With the House Rules plugin you know the rest. Without it, this is enough to work here:

1. Speak the person's language. Leave out git and these rules unless they ask.
2. First read the `Status.md` of the topic the work belongs to, its `Rules.md` when it has one, and `Agreed.md`. When no topic fits, make one before you start: `Topics/yyyy.mm.dd - Name/Status.md`, with the headings of the others.
3. Write a decision into `Status.md` the moment it is made, with the person's own words. Keep "Where it stands" and "Next" true.
4. What you make goes to the topic's `Notes/yyyy.mm.dd HH.MM - Name/`. What came from outside goes to `Sources/yyyy.mm.dd - Name/`, unchanged, with a line on where it came from.
5. Know what stands under "Waiting for" the person; do not recite it. Look in the topic, in `Agreed.md` and in `Knowledge/` before you ask the person anything. When they are away, write the question under "Waiting for" and go on with the rest.
6. The cards in `~/.oma/areas` and `~/.config/areas` say whose work this is and where it may go. What they do not say is not allowed. Show the person every text before other people read it, unless the rules of its repository let it go out by itself.
7. Change `Agreed.md` and `Knowledge/` only after a yes from the person `README.md` names.
8. Before your turn ends, save with the command that the House Rules list names, or without the plugin with `sh .githooks/save "<what changed>"`. Do what it prints. Look for a password or a key yourself and leave that file out. Do not talk about saving.
