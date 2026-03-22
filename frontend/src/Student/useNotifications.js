import { useState, useEffect, useCallback } from "react";

const EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

const getKey = (studentId) => `student_notifications_${studentId}`;

const loadNotifications = (studentId) => {
  try {
    const raw = localStorage.getItem(getKey(studentId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveNotifications = (studentId, notifs) => {
  localStorage.setItem(getKey(studentId), JSON.stringify(notifs));
};

export const addNotification = (studentId, { title, message, type }) => {
  const notifs = loadNotifications(studentId);
  const newNotif = {
    id: Date.now(),
    title,
    message,
    type,
    time: new Date().toISOString(),
    unread: true,
    seenAt: null,
  };
  saveNotifications(studentId, [newNotif, ...notifs]);
};

const useNotifications = (studentId) => {
  const [notifications, setNotifications] = useState([]);

  const refresh = useCallback(() => {
    if (!studentId) return;
    const now = Date.now();
    const notifs = loadNotifications(studentId);
    // Remove seen notifications older than 10 minutes
    const filtered = notifs.filter((n) => {
      if (n.seenAt && now - new Date(n.seenAt).getTime() >= EXPIRY_MS) return false;
      return true;
    });
    if (filtered.length !== notifs.length) saveNotifications(studentId, filtered);
    setNotifications(filtered);
  }, [studentId]);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 30000); // check every 30s
    return () => clearInterval(interval);
  }, [refresh]);

  const markSeen = useCallback((id) => {
    const notifs = loadNotifications(studentId);
    const updated = notifs.map((n) =>
      n.id === id ? { ...n, unread: false, seenAt: n.seenAt || new Date().toISOString() } : n
    );
    saveNotifications(studentId, updated);
    setNotifications(updated.filter((n) => {
      if (n.seenAt && Date.now() - new Date(n.seenAt).getTime() >= EXPIRY_MS) return false;
      return true;
    }));
  }, [studentId]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  return { notifications, markSeen, unreadCount, refresh };
};

export default useNotifications;
