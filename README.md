# NK Osnovno – web template

Demo website for the **Osnovno** package (300 €): a generic football club template named
"NK Osnovno". Pages: Početna, O klubu, Škola nogometa, Članarina, Sponzori, Kontakt.

To preview it, open `index.html` in a browser. Nothing needs to be installed.

---

## How we work together

Two people can work at the same time, for example one on **Početna** and the other on
**Škola nogometa**. Each person works on their own *branch* (a private copy).
Claude then merges the branches into `main`.

### One-time setup (each person)

1. Install **GitHub Desktop**: https://desktop.github.com and sign in with your GitHub account.
2. **File → Clone repository →** pick `desinec/nk-osnovno-web` → choose a folder → **Clone**.
   (The repository is private, so the owner has to invite the second person first:
   on github.com, open the repository, then **Settings → Collaborators → Add people**.)

### Every time you start a task

1. In GitHub Desktop, click **Fetch origin**, then **Pull** if offered, so you start from the latest `main`.
2. **Current branch → New branch.** Name it after your task, for example
   `pocetna` or `skola-nogometa`. Create it from `main`.
3. Edit the files in any editor (VS Code, Notepad++…) and check the result in the browser.

### When you're done (or at the end of the day)

1. In GitHub Desktop, write a short summary, for example "Nova sekcija na Početnoj",
   then click **Commit to <your branch>**.
2. Click **Publish branch** (the first time) or **Push origin** (after that).
3. Tell Claude: *"merge branches `pocetna` and `skola-nogometa` into main"*.
   Claude merges them, fixes any clashes, checks the pages, and pushes the result to `main`.
4. Afterwards, switch back to `main` in GitHub Desktop and **Pull**, so you have the merged version.

### Rules that keep merges painless

- **Each person edits only their own page.** If both of you change the same lines,
  Claude has to choose between the versions.
- **Shared parts:** the colours, the menu, the footer and the club details block
  (name, address, IBAN, fees…). Agree first on who changes them, or leave them to one person.
- Commit and push often. Small changes merge more easily than one huge change at the end.
- Don't rename or move files without telling the other person.
