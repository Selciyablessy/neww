import { useEffect, useState, useCallback } from "react";

const useUnreadMessages = (userId, role = "Alumni") => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [perUserUnread, setPerUserUnread] = useState({});

  const loadCount = useCallback(() => {
    if (!userId) return;
    fetch(`http://localhost:8080/api/chat/unread-count?userId=${userId}&role=${role}`)
      .then(r => r.ok ? r.json() : { count: 0 })
      .then(data => setUnreadCount(data.count || 0))
      .catch(() => setUnreadCount(0));
  }, [userId, role]);

  const loadPerUser = useCallback(() => {
    if (!userId) return;
    fetch(`http://localhost:8080/api/chat/unread-per-user?userId=${userId}&role=${role}`)
      .then(r => r.ok ? r.json() : {})
      .then(data => setPerUserUnread(data || {}))
      .catch(() => {});
  }, [userId, role]);

  const markConversationRead = useCallback((otherUserId, otherRole) => {
    if (!userId) return;
    fetch(`http://localhost:8080/api/chat/mark-read?userId=${userId}&role=${role}&otherUserId=${otherUserId}&otherRole=${otherRole}`, { method: "PATCH" })
      .then(() => {
        setPerUserUnread(prev => {
          const key = `${otherRole}-${otherUserId}`;
          const removed = prev[key] || 0;
          const next = { ...prev };
          delete next[key];
          setUnreadCount(c => Math.max(0, c - removed));
          return next;
        });
      })
      .catch(() => {});
  }, [userId, role]);

  useEffect(() => {
    loadCount();
    loadPerUser();
    const interval = setInterval(() => { loadCount(); loadPerUser(); }, 5000);
    return () => clearInterval(interval);
  }, [loadCount, loadPerUser]);

  return { unreadCount, perUserUnread, markConversationRead, reload: loadCount };
};

export default useUnreadMessages;
