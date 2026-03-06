"use client";

import { useState } from "react";

type IncomingRequest = {
  id: string;
  fromUser: { username: string | null; name: string | null };
};

type OutgoingRequest = {
  id: string;
  toUser: { username: string | null; name: string | null };
};

type FriendEntry = {
  friend: { username: string | null; name: string | null };
};

type Props = {
  initialIncoming: IncomingRequest[];
  initialOutgoing: OutgoingRequest[];
  initialFriends: FriendEntry[];
};

export default function FriendsClient({ initialIncoming, initialOutgoing, initialFriends }: Props) {
  const [toUsername, setToUsername] = useState("");
  const [incoming, setIncoming] = useState<IncomingRequest[]>(initialIncoming);
  const [outgoing, setOutgoing] = useState<OutgoingRequest[]>(initialOutgoing);
  const [friends, setFriends] = useState<FriendEntry[]>(initialFriends);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadData() {
    const response = await fetch("/api/friends/list");
    if (!response.ok) return;
    const body = await response.json();
    setIncoming(body.incoming || []);
    setOutgoing(body.outgoing || []);
    setFriends(body.friends || []);
  }

  return (
    <main className="page space-y-6">
      <section className="card space-y-4">
        <h1 className="section-title">Friends</h1>

        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={async (event) => {
            event.preventDefault();
            setMessage("");
            setError("");
            setLoading(true);

            const response = await fetch("/api/friends/request", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ toUsername }),
            });

            const body = await response.json();
            setLoading(false);
            if (!response.ok) {
              setError(body.error || "Could not send request.");
              return;
            }

            setToUsername("");
            setMessage("Friend request sent.");
            await loadData();
          }}
        >
          <input className="input" placeholder="Friend username" value={toUsername} onChange={(event) => setToUsername(event.target.value)} />
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send"}
          </button>
        </form>

        {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
      </section>

      <section className="card">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Incoming</h2>
        <ul className="space-y-2">
          {incoming.map((request) => (
            <li key={request.id} className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-medium text-slate-900">@{request.fromUser.username || "unknown"}</span>
              <div className="flex gap-2">
                <button
                  className="btn-primary"
                  onClick={async () => {
                    await fetch("/api/friends/respond", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ requestId: request.id, action: "accept" }),
                    });
                    await loadData();
                  }}
                >
                  Accept
                </button>
                <button
                  className="btn-secondary"
                  onClick={async () => {
                    await fetch("/api/friends/respond", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ requestId: request.id, action: "decline" }),
                    });
                    await loadData();
                  }}
                >
                  Decline
                </button>
              </div>
            </li>
          ))}
          {incoming.length === 0 ? <li className="text-sm text-slate-500">No incoming requests.</li> : null}
        </ul>
      </section>

      <section className="card">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Outgoing</h2>
        <ul className="space-y-2">
          {outgoing.map((request) => (
            <li key={request.id} className="rounded-xl border border-slate-200 p-3 text-sm text-slate-700">
              Pending: @{request.toUser.username || "unknown"}
            </li>
          ))}
          {outgoing.length === 0 ? <li className="text-sm text-slate-500">No outgoing requests.</li> : null}
        </ul>
      </section>

      <section className="card">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Friends List</h2>
        <ul className="space-y-2">
          {friends.map((entry, index) => (
            <li key={`${entry.friend.username}-${index}`} className="rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-800">
              @{entry.friend.username || "unknown"}
            </li>
          ))}
          {friends.length === 0 ? <li className="text-sm text-slate-500">No friends yet.</li> : null}
        </ul>
      </section>
    </main>
  );
}
