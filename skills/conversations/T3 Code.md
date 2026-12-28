# T3 Code

Here a conversation is called a thread. One that was started for a single piece of work is a child thread, and a helper is a subagent. A thread stands on the person's list only when they will deal with it themselves.

| To | Use |
|---|---|
| start a helper | your program's own tool for subagents, in the foreground |
| give code away | `delegate_task` with `isolation: "worktree"`, always: two that change code in one folder spoil each other's work |
| start any other child thread | `delegate_task`: `target.environmentId` for another computer, `target.providerInstanceId` for another provider; with a title the person can read |
| start a thread on the person's list | `t3_thread_launch`, only when they asked for one or a rule names it |
| let something run on a schedule | `schedule_task`, from the thread that every run writes into; its prompt says everything a run needs, because nobody is there to ask |
| find a thread | `t3_thread_list` with `allProjects: true` and `titleContains`; a lead has exactly its title, no parent, and is not settled. Look here first, then on each computer that `t3_environment_links` lists |
| know what another thread did | `t3_thread_read`, before you say anything about it |
| write to a thread | `t3_thread_send` with `mode: "queue"` |
| put a thread into a group | `t3_thread_group` |
| close a thread | `t3_thread_organize` with `settle` |
| link a pull request that you opened or changed | `link_pull_request` |
| reach another computer | `t3_environment_links` lists them; every tool here takes an `environmentId` |

- **Most of these tools come late.** Search for one by its name. Never say that one is missing before you searched.
- **A thread for one piece that is on the person's list** settles itself as the last step of that work. While it waits for them it stays open and says in one sentence what it needs.
- **A child thread** settles nothing: its end wakes the thread that started it. When it needs the person, it says so in its answer, and the thread that started it tells them.
- **A thread started with `t3_thread_launch`** does not wake the one that started it. It writes to it when it has a question, when a pull request is ready, and when its work ends.
- **A message says everything needed to act:** what was done, what waits and on whom, and the exact question. The other thread does not read yours.
- **Every thread about a Workspace works in its one folder on this computer,** on its main branch: no branch, no copy, no pull request, and no `isolation`. A thread that T3 started in a copy of it brings there what it already wrote in the copy.
- **Name a thread to the person by its `link`,** never by its number. A number passed in a message, to answer that one thread, is fine.
- **Without T3** a helper stands in for the child thread.

## Replacing a lead

The new one starts with `t3_thread_launch`, in the same project on the same computer, with your provider and model. Its first prompt says what it takes over, where to begin, and names your schedules and your group. `t3_thread_update` changes the titles, yours first, so that one thread carries the name. `list_scheduled_tasks` shows what is bound to you: the new one makes each again with `schedule_task`, then you delete yours with `delete_scheduled_task`. The new one joins your group. Stop what still runs for you: the new one starts it again. Tell the person in one line, with its link, and settle yourself.
