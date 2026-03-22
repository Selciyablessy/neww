import { useState, useEffect, useCallback } from "react";

const EXPIRY_MS = 10 * 60 * 1000; // 10 min after seen
const getKey  = (id) => `faculty_notifications_${id}`;
const load    = (id) => { try { return JSON.parse(localStorage.getItem(getKey(id)) || "[]"); } catch { return []; } };
const save    = (id, n) => localStorage.setItem(getKey(id), JSON.stringify(n));

/* ── push a new notification (called internally) ── */
const push = (facultyId, { title, message, type }) => {
  const existing = load(facultyId);
  // deduplicate by title+message
  if (existing.some((n) => n.title === title && n.message === message)) return;
  save(facultyId, [
    { id: Date.now(), title, message, type, time: new Date().toISOString(), unread: true, seenAt: null },
    ...existing,
  ]);
};

const useFacultyNotifications = (facultyId) => {
  const [notifications, setNotifications] = useState([]);
  /* track last-known connect statuses to detect changes */
  const [prevStatuses, setPrevStatuses] = useState({});

  const refresh = useCallback(() => {
    if (!facultyId) return;
    const now = Date.now();
    const notifs = load(facultyId);
    const filtered = notifs.filter((n) => !(n.seenAt && now - new Date(n.seenAt).getTime() >= EXPIRY_MS));
    if (filtered.length !== notifs.length) save(facultyId, filtered);
    setNotifications(filtered);
  }, [facultyId]);

  /* ── poll connect requests ── */
  useEffect(() => {
    if (!facultyId) return;
    const poll = async () => {
      try {
        const data = await fetch("http://localhost:8080/api/connect/all").then((r) => r.json());
        const mine = Array.isArray(data) ? data.filter((c) => String(c.facultyId) === String(facultyId)) : [];
        mine.forEach((c) => {
          const prev = prevStatuses[c.id];
          if (prev && prev !== c.status) {
            if (c.status === "ACCEPTED")
              push(facultyId, { title: "Connect Request Accepted", message: `An alumni accepted your connect request.`, type: "alumni" });
            if (c.status === "REJECTED")
              push(facultyId, { title: "Connect Request Rejected", message: `An alumni declined your connect request.`, type: "alumni" });
          }
        });
        const map = {};
        mine.forEach((c) => { map[c.id] = c.status; });
        setPrevStatuses(map);
        refresh();
      } catch (_) {}
    };
    poll();
    const id = setInterval(poll, 5000);
    return () => clearInterval(id);
  }, [facultyId, prevStatuses, refresh]);

  /* ── poll unread inbox messages ── */
  const [unreadMessages, setUnreadMessages] = useState(0);
  useEffect(() => {
    if (!facultyId) return;
    const pollInbox = async () => {
      try {
        const users = await fetch("http://localhost:8080/api/chat/faculty-users").then((r) => r.json());
        if (!Array.isArray(users)) return;
        let total = 0;
        await Promise.all(
          users.map(async (u) => {
            try {
              const msgs = await fetch(
                `http://localhost:8080/api/chat/faculty-conversation?facultyId=${facultyId}&userId=${u.id}&userRole=${u.role}`
              ).then((r) => r.json());
              if (Array.isArray(msgs)) {
                const unread = msgs.filter((m) => m.senderType !== "Faculty").length;
                // generate notification for new messages
                const lastMsg = msgs[msgs.length - 1];
                if (lastMsg && lastMsg.senderType !== "Faculty") {
                  push(facultyId, {
                    title: `New message from ${u.name}`,
                    message: lastMsg.message?.slice(0, 120) || "You have a new message.",
                    type: "message",
                  });
                }
                total += unread;
              }
            } catch (_) {}
          })
        );
        setUnreadMessages(total);
        refresh();
      } catch (_) {}
    };
    pollInbox();
    const id = setInterval(pollInbox, 5000);
    return () => clearInterval(id);
  }, [facultyId, refresh]);

  const markSeen = useCallback((id) => {
    const notifs = load(facultyId);
    const updated = notifs.map((n) => n.id === id ? { ...n, unread: false, seenAt: n.seenAt || new Date().toISOString() } : n);
    save(facultyId, updated);
    setNotifications(updated.filter((n) => !(n.seenAt && Date.now() - new Date(n.seenAt).getTime() >= EXPIRY_MS)));
  }, [facultyId]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  return { notifications, markSeen, unreadCount, unreadMessages, refresh };
};

export default useFacultyNotifications;
