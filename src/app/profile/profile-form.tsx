"use client";

import { useState } from "react";

type Props = {
  initialUsername: string;
  initialName: string;
  initialImage: string;
};

export function ProfileForm({ initialUsername, initialName, initialImage }: Props) {
  const [username, setUsername] = useState(initialUsername);
  const [name, setName] = useState(initialName);
  const [image, setImage] = useState(initialImage);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  return (
    <form
      className="space-y-3"
      onSubmit={async (event) => {
        event.preventDefault();
        setMessage("");
        setError("");
        setSaving(true);

        const response = await fetch("/api/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, name, image }),
        });

        const body = await response.json();
        setSaving(false);
        if (!response.ok) {
          setError(body.error || "Update failed.");
          return;
        }

        setMessage("Profile updated.");
      }}
    >
      <input className="input" placeholder="Username" value={username} onChange={(event) => setUsername(event.target.value)} required />
      <input className="input" placeholder="Display name" value={name} onChange={(event) => setName(event.target.value)} />
      <input className="input" placeholder="Avatar image URL" value={image} onChange={(event) => setImage(event.target.value)} />
      <button className="btn-primary" type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save profile"}
      </button>
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </form>
  );
}
