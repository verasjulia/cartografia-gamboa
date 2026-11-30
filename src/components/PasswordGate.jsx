import { useState } from "react";

// key in the browser's storage that remembers the right password
const STORAGE_KEY = "gamboa-acesso";

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await window.crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function readStorage() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStorage(value) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // private window or blocked storage: asked again on the next visit
  }
}

/**
 * Password screen shown before the platform (config.js `SENHA_HASH`, the
 * SHA-256 of the password). Only keeps casual visitors out: the site's files
 * stay public. Once the right password is typed, the browser remembers it.
 * With no hash set, the platform opens directly.
 */
export default function PasswordGate({ hash, title, subtitle, children }) {
  const [unlocked, setUnlocked] = useState(
    () => !hash || readStorage() === hash
  );
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  if (unlocked) return children;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!window.crypto?.subtle) {
      setError(true);
      return;
    }
    if ((await sha256(value)) === hash) {
      writeStorage(hash);
      setUnlocked(true);
    } else {
      setError(true);
      setValue("");
    }
  };

  return (
    <div className="password-gate">
      <form className="password-gate-box" onSubmit={onSubmit}>
        <h1>{title}</h1>
        {subtitle && (
          <p className="password-gate-subtitle" lang="en">
            {subtitle}
          </p>
        )}
        <label htmlFor="password-gate-input">
          Senha de acesso <span lang="en">· Password</span>
        </label>
        <input
          id="password-gate-input"
          type="password"
          value={value}
          autoFocus
          autoComplete="current-password"
          onChange={(e) => {
            setValue(e.target.value);
            setError(false);
          }}
        />
        {error && (
          <p className="password-gate-error" role="alert">
            Senha incorreta <span lang="en">· Wrong password</span>
          </p>
        )}
        <button type="submit">
          Entrar <span lang="en">· Enter</span>
        </button>
      </form>
    </div>
  );
}
