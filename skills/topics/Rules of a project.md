# Rules of one project

How agents work on one project, as the person set it, stands in `Rules.md` of its topic, beside the status file. The start of a conversation in that project's repository shows it.

## Who writes, and when

- **The lead of the topic writes it, and only on the person's wish.** No agent proposes a rule. A worker that hears such a wish writes nothing and passes it on to the lead with the person's words (skill `handover`).
- **Show one finished sentence with its end, and ask.** For example: "Until today, 18:00: the lead settles small things without asking Jon. Shall I write it down?" Write it only after a yes to that sentence, with the day, the hour and the person's words. Always write the hour: two answers of one day are often the same word.
- **A rule that ends a ban names it** under `Lifts`, and you name the ban when you ask. A ban of any general rule holds until a rule names it. When that rule ends, the ban is back.
- **A change goes the same way:** the new sentence, a new yes, its own day, hour and words. The save refuses a sentence, `Until`, `Lifts` or a part changed under an old `Yes`.
- **A removal too.** Only a rule whose end has passed may be cleared away without asking.
- **Ten rules in force at most.** Before an eleventh, ask which one goes.

## The file

```markdown
# Rules of Price list

**Repositories:** git.example.org/jon-abara/price-list, git.example.org/jon-abara/price-page

## Everybody

- The price page may go out on a Friday.
  Lifts: "Nothing goes out on a Friday."
  Yes: 2027.05.12 09:15, "Prices may go up on a Friday."

## The lead

- The lead settles small things without asking Jon.
  Until: 2027.05.14 18:00
  Yes: 2027.05.14 17:40, "Yes, until six."

## The workers

- Every change of a screen comes with a short film of it.
  Yes: 2027.05.10 11:05, "Yes, a film each time."
```

- `Repositories` holds the addresses of the project's repositories, with commas between. A repository without an address is named by its folder, `~/Studio/prices`, which still holds when it gets an address. After a comma the line may go on in the next one.
- The three headings stay as they are, in English. A heading without a rule may be left out. With no rule at all the file is its title and the line `Repositories`.
- A rule is one line that begins with `-` at the margin. `Lifts`, `Until` and `Yes` stand under it, indented. The words of the person stand between quotation marks, in their language.
- `Until` is a day, to its last minute, or a day and an hour, by the computer's clock: `2027.05.14` or `2027.05.14 18:00`. Stop keeping a rule when its end has passed, also in a conversation that began before.

A Workspace from an older pattern does not take this file yet: see "A newer pattern" in [SKILL.md](SKILL.md) first.
