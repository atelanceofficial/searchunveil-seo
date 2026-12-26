# Use SearchUnveil with your assistant

This page helps you add SearchUnveil to Claude Code, Cursor or Codex, so you can ask about your website in a chat. You can do it without typing a command.

**For the browser alone, open SearchUnveil and choose Quick start → Browser.** The hosted app offers **Live AI search** without an API key. You can also check a saved answer or try a sample Search Console report. The offline HTML works on a computer without a server.

## Add to a project without commands

1. Open **Quick start** and choose **Claude Code**, **Cursor** or **Codex**.
2. In a supported desktop browser, select **Choose project folder**. Pick the folder you open in your editor. Check the displayed name and select **Add to project**. This adds and verifies three files. You can cancel before writing. The app will leave an existing installation alone.
3. Start a new chat in that same project. Ask “Use SearchUnveil to review my home page. What should I fix first and why?” Allow the assistant to run the local analysis if you trust the project and the requested action.

For the coding assistant only, install [Node.js](https://nodejs.org/en/download) 20.19 or later on the machine where the project runs. The assistant runs the tool for you. No SearchUnveil account is required for local checks.

## Install from the ZIP

1. In **Quick start**, select your assistant and download its ZIP. For example, choose **Download ZIP for Claude Code**.
2. Open the ZIP on your computer. Copy the folder inside it. Its name is `.claude` for Claude Code, `.cursor` for Cursor or `.agents` for Codex.
3. Open the folder that holds your website files. Paste the folder you copied there. If your project is called **My site** and you use Claude Code, the result should be **My site → .claude → skills → searchunveil**.
4. Open that project in your assistant and start a new chat. Try the message shown in **Quick start**.

**If the folder is hidden**, open **Can’t find the folder?** under the download button for instructions for Windows, Mac and Linux.

**If asked to replace a file or folder**, choose **Cancel**. In a supported desktop browser such as Chrome or Edge, use **Choose project folder** to add SearchUnveil without overwriting an existing installation.

<details>
<summary>Optional terminal method for the general searchunveil-skill.zip</summary>

1. Use Node.js 20.19 or later. A current LTS release is recommended.
2. Extract `searchunveil-skill.zip`. Open a terminal in the folder that contains the extracted `searchunveil` directory.
3. Replace `../my-site` with the path to an **existing website project**. Set `--agent` to `claude`, `cursor`, `codex` or `all`.

```sh
node searchunveil/scripts/searchunveil.mjs install --project "../my-site" --agent all
```

Append `--dry-run` to see the destinations without changing the project. The installer copies three files per client. It leaves global settings and project instructions alone.

</details>

| Client | Project folder | Optional shortcut in chat |
| :--- | :--- | :--- |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/searchunveil/` | `/searchunveil` |
| [Cursor](https://cursor.com/docs/skills) | `.cursor/skills/searchunveil/` | `/searchunveil` |
| [Codex](https://developers.openai.com/codex/skills/) | `.agents/skills/searchunveil/` | `$searchunveil` |

If you prefer a manual install, copy the entire extracted `searchunveil` directory into the selected client's `skills` folder. Check that `SKILL.md` sits directly in the project folder shown above.

## Run your first check

Open the website project and start a new agent chat. Replace the filenames with files that exist in the project. Enter these prompts in **chat**, outside the terminal.

**Claude Code or Cursor**

> /searchunveil Review index.html for SEO. Show the most important fix, the HTML behind it and how to verify the change.

**Codex**

> $searchunveil Read export.zip from Search Console. Compare clicks and impressions if the export has enough daily data. Which page should I review first?

**Türkçe örnek**

> $searchunveil index.html dosyasını incele. En önemli sorunu, sayfadaki kanıtını ve düzeltmeyi nasıl doğrulayacağımı Türkçe açıkla.

Reports support English, Turkish, German, Spanish, French, Arabic and Simplified Chinese.

## Ask a question or check an edit

From your website project, use the files you already have. These three commands work offline. Replace `.agents` with `.cursor` or `.claude` if needed.

```sh
node .agents/skills/searchunveil/scripts/searchunveil.mjs review revised.html --before original.html --question "How long do I have to return an item?"
node .agents/skills/searchunveil/scripts/searchunveil.mjs visibility inspect --site example.com --brand "Example Outdoor" --answers reply.txt
node .agents/skills/searchunveil/scripts/searchunveil.mjs visibility trend earlier.json later.json
```

Ask in the page’s language. A matching passage can help you check what the page says. Read it before treating it as an answer. The second command reads one plain-text reply. The last command takes two SearchUnveil visibility records. It compares fresh answers for the same question and model in both files. [See the matching rules](AI-VISIBILITY.md#saving-checks-and-following-them-over-time).

## Build and install from source

Run these commands from the root of the SearchUnveil repository with Node.js 22.22.2 on the 22.x line or 24.15.0 and later.

```sh
npm ci
npm run skill:install -- --project "../my-site" --agent codex
```

This builds the same [skill](../apps/skill/skill/SKILL.md) and installs it in the chosen project. To build only the archive, use `npm run build:skill`. The file is written to `apps/skill/dist/searchunveil-skill.zip`.

## Check the installation

Run this from the website project for Codex. For Cursor or Claude Code, replace `.agents` with `.cursor` or `.claude`.

```sh
node .agents/skills/searchunveil/scripts/searchunveil.mjs --help
node .agents/skills/searchunveil/scripts/searchunveil.mjs review "./index.html" --lang en
```

- **Missing from chat?** Check that the editor opened the correct root, that project skills are enabled, and that the agent can run Node.js. Start a fresh session. In Cursor, type `/` and select SearchUnveil.
- **Updating?** Rerunning with an identical copy leaves it untouched. If an existing installation differs, move its `searchunveil` folder outside the skills directory and reinstall. Review any local edits before replacing them.
- **Removing it?** Move only the listed `searchunveil` folder out of each selected client's skills directory. Other skills and configuration can stay in place.

## What leaves the computer

A saved page or export is processed by the local command. Your coding assistant may send its context, including command output, to its own provider. For sensitive data, run the command directly in a terminal. A public page review requests the URL and the site's robots.txt. The reviewer reads served HTML without running page JavaScript.

The optional [AI visibility workflow](../apps/skill/skill/references/visibility-check.md) can score existing answers locally. Asking assistants through the skill requires connected answer tools. Their providers may charge separately. The skill instructs the assistant to show the estimate and wait for explicit approval before any paid call. Installing the skill starts no subscription.
