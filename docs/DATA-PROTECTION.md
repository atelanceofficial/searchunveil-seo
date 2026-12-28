# Data protection

What SearchUnveil's server keeps about people, how it is encrypted, and how to look after the key.

## What is kept, and where

SearchUnveil has no database. The server keeps one file, the subscriber store, and only while the [AI visibility check](AI-VISIBILITY.md) is on. Page reviews keep nothing.

| What | Where | How it is protected |
| :--- | :--- | :--- |
| Subscriber id, plan, start date, whether the key is active, the operator's note | Store file | Encrypted |
| License key | Store file | Only its SHA-256 hash, and that is encrypted too. The key is 24 random bytes, so its hash can't be guessed back. |
| Questions counted for each subscriber, by month and day | Store file | Encrypted |
| Daily totals: calls, free-trial questions, spending | Store file | Encrypted |
| Answers from the last 24 hours | The server's memory only | Gone when it restarts; found by the hash of the question |
| Names, e-mail addresses, passwords, payment details | Nowhere | Not collected. Don't write them in a note. |
| Saved reports, and the license key when the person asks to keep it | That person's browser | Their device protects them. Encrypting them there would put the key beside them. |

## How the store is encrypted

- **The whole file, with AES-256-GCM** from the OpenSSL inside Node.js. The server reads the file whole and searches it in memory, so no field has to stay readable.
- **A changed file is refused.** So is the wrong key, or a readable file put in its place. The server then stops with the reason and never overwrites the file.
- **Every writing is checked.** The new file is written beside the old one, read back, compared, and only then takes its place.
- **No key, no store.** Without `VISIBILITY_STORE_KEY` the check stays off. `VISIBILITY_STORE_PLAIN=1` allows a readable store, for development only.

Encryption protects a copy of the file: a backup, a lost disk, a shared folder. It does not protect a server that somebody has taken over, because the running server holds the key.

## The key

`VISIBILITY_STORE_KEY` is 32 random bytes, written as base64 or 64 hexadecimal digits. It belongs in the host's secret settings, never in the repository, a message or beside the file.

- **Make one:** `render.yaml` lets Render make it. Elsewhere, run `node apps/server/scripts/store-encryption.ts new-key`.
- **Keep a copy** in a password manager. **If the key is lost, the store is lost:** nobody can open it again. You would start an empty store and give every subscriber a new license key.
- **Change it** once a year, and at once if somebody may have seen it:
  1. Move the old key to `VISIBILITY_STORE_OLD_KEYS` and put a new one in `VISIBILITY_STORE_KEY`.
  2. Restart the server. It reads the store with the old key and writes it with the new one.
  3. Check with `store-encryption.ts status`, then remove `VISIBILITY_STORE_OLD_KEYS`.

  Backups made before still need the old key, so keep it in the password manager as long as you keep them.

## Encrypt a store that already exists

1. Stop the server and copy the store file somewhere safe.
2. Set `VISIBILITY_STORE_KEY`.
3. Run `node apps/server/scripts/store-encryption.ts encrypt`. It says how many subscribers it read back and compared.
4. Start the server, check that a known license key still works, then delete the readable copy.

**To go back,** stop the server and run `node apps/server/scripts/store-encryption.ts decrypt --yes` with the same key. An older version of the server can then read the file.

## If a database takes the file's place

A database searches and sorts by some columns, and an encrypted column can do neither. This is the plan for that day; nothing here is built yet.

| Field | Plan |
| :--- | :--- |
| Operator's note, and any name or e-mail address added later | Encrypt in the application, each value with its own nonce, tied to its row and column so values can't be swapped |
| License key | Keep only a keyed hash (HMAC-SHA-256, with a key of its own), in a unique column for the lookup |
| E-mail address, if people sign in with it | Encrypted value for sending, keyed hash for finding it |
| Password, if there ever is one | Argon2id or scrypt, never encryption |
| Subscriber id, plan, active or not, dates, counts, spending | Readable to the database, because quotas are counted and limited there. Protected by the provider's disk encryption, TLS, a database user that can reach only these tables, and no public address |

---

**SearchUnveil · An Atelance project**  
Return to the [project overview](../README.md).
