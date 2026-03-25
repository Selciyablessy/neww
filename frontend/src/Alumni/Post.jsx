import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Avatar, Card, CardContent, Typography, TextField,
  Button, IconButton, Divider, Menu, MenuItem, Badge
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import ThumbUpAltOutlinedIcon from "@mui/icons-material/ThumbUpAltOutlined";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import ImageIcon from "@mui/icons-material/Image";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import LogoutIcon from "@mui/icons-material/Logout";
import logo from "../assets/gradlink-dark.png";
import "./Post.css";

const Post = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");
  const alumniId = loggedInUser.id;
  const [showLogout, setShowLogout] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const [posts, setPosts] = useState([]);
  const [commentCounts, setCommentCounts] = useState({});
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [commentInputs, setCommentInputs] = useState({});
  const [openComments, setOpenComments] = useState({});
  const [editingPostId, setEditingPostId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [alumniNames, setAlumniNames] = useState({});

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch(`http://localhost:8080/api/notifications/${loggedInUser.id}/count`)
      .then((r) => r.ok ? r.json() : { count: 0 })
      .then((d) => setNotifCount(d.count || 0))
      .catch(() => {});
    // fetch fresh profile to ensure correct user
    fetch(`http://localhost:8080/api/alumni/${loggedInUser.id}`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => { if (data?.id) localStorage.setItem("user", JSON.stringify(data)); })
      .catch(() => {})
      .finally(() => fetchPosts());
  }, []);

  const fetchPosts = () => {
    fetch("http://localhost:8080/api/posts")
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data)) return;
        setPosts(data.map((p) => ({ ...p, comments: [] })));
        data.forEach((p) => {
          fetch(`http://localhost:8080/api/posts/${p.id}/comments`)
            .then((r) => r.json())
            .then((comments) => {
              setCommentCounts((prev) => ({ ...prev, [p.id]: comments.length }));
            })
            .catch(() => {});
        });
        // fetch names for all unique alumni authors
        const uniqueIds = [...new Set(data.map((p) => p.alumniId).filter(Boolean))];
        uniqueIds.forEach((id) => {
          fetch(`http://localhost:8080/api/alumni/${id}`)
            .then((r) => r.ok ? r.json() : null)
            .then((a) => {
              if (a?.name) setAlumniNames((prev) => ({ ...prev, [id]: a.name }));
            })
            .catch(() => {});
        });
      })
      .catch(() => {});
  };

  // ===== CREATE POST =====
  const handleCreatePost = async () => {
    if (!content.trim() && !image) return;

    let imageBase64 = null;
    let fileName = null;

    if (image) {
      fileName = image.name;
      imageBase64 = await toBase64(image);
    }

    const res = await fetch("http://localhost:8080/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alumniId, content, imageBase64, fileName }),
    });
    const created = await res.json();
    setPosts((prev) => [created, ...prev]);
    setContent("");
    setImage(null);
  };

  const toBase64 = (file) =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });

  // ===== LIKE POST =====
  const handleLike = async (id) => {
    const res = await fetch(`http://localhost:8080/api/posts/${id}/like`, { method: "PATCH" });
    const updated = await res.json();
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, likes: updated.likes } : p)));
  };

  // ===== DELETE POST =====
  const handleDelete = async (id) => {
    await fetch(`http://localhost:8080/api/posts/${id}`, { method: "DELETE" });
    setPosts((prev) => prev.filter((p) => p.id !== id));
    handleClose();
  };

  // ===== EDIT POST =====
  const handleEditSave = async (id) => {
    const res = await fetch(`http://localhost:8080/api/posts/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: editContent }),
    });
    const updated = await res.json();
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, content: updated.content } : p)));
    setEditingPostId(null);
    setEditContent("");
  };

  // ===== TOGGLE COMMENTS =====
  const toggleComments = async (postId) => {
    const isOpen = openComments[postId];
    if (!isOpen) {
      const res = await fetch(`http://localhost:8080/api/posts/${postId}/comments`);
      const data = await res.json();
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, comments: data } : p)));
      setCommentCounts((prev) => ({ ...prev, [postId]: data.length }));
    }
    setOpenComments((prev) => ({ ...prev, [postId]: !isOpen }));
  };

  // ===== ADD COMMENT =====
  const handleAddComment = async (postId) => {
    const text = commentInputs[postId];
    if (!text?.trim()) return;
    const res = await fetch(`http://localhost:8080/api/posts/${postId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorId: alumniId,
        authorName: loggedInUser.name || "Alumni",
        authorRole: "Alumni",
        text,
      }),
    });
    const newComment = await res.json();
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, comments: [...(p.comments || []), newComment] } : p
      )
    );
    setCommentCounts((prev) => ({ ...prev, [postId]: (prev[postId] || 0) + 1 }));
    setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
  };

  // ===== DELETE COMMENT =====
  const handleDeleteComment = async (postId, commentId) => {
    await fetch(`http://localhost:8080/api/posts/comments/${commentId}`, { method: "DELETE" });
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, comments: p.comments.filter((c) => c.id !== commentId) } : p
      )
    );
    setCommentCounts((prev) => ({ ...prev, [postId]: Math.max((prev[postId] || 1) - 1, 0) }));
  };

  // ===== LIKE COMMENT =====
  const handleLikeComment = async (postId, commentId) => {
    const res = await fetch(`http://localhost:8080/api/posts/comments/${commentId}/like`, { method: "PATCH" });
    const updated = await res.json();
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, comments: p.comments.map((c) => (c.id === commentId ? { ...c, likes: updated.likes } : c)) }
          : p
      )
    );
  };

  const handleOpen = (e, post) => { setAnchorEl(e.currentTarget); setSelectedPost(post); };
  const handleClose = () => { setAnchorEl(null); setSelectedPost(null); };

  const navItems = [
    { label: "Dashboard", path: "/alumni-dashboard" },
    { label: "Profile", path: "/alumni-profile" },
    { label: "Career", path: "/alumni-career" },
    { label: "Mentorship", path: "/alumni-mentorship" },
    { label: "Posts", path: "/alumni-post" },
    { label: "Directory", path: "/directory" },
  ];

  return (
    <>
      {/* LOGOUT MODAL */}
      <AnimatePresence>
        {showLogout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.45)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.2 }}
              style={{ background: "#fff", padding: "28px 30px", borderRadius: "12px", width: "340px", textAlign: "center", boxShadow: "0 14px 35px rgba(6,30,41,0.15)", border: "1px solid #E5E7EB" }}>
              <div style={{ width: "50px", height: "50px", borderRadius: "12px", background: "#F3F4F4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "20px" }}>⎋</div>
              <h3 style={{ color: "#041822", marginBottom: "6px", fontSize: "18px", fontWeight: "600" }}>Confirm Logout</h3>
              <p style={{ fontSize: "13.5px", color: "#6B7280", marginBottom: "24px", lineHeight: "1.6" }}>You are about to logout from the Alumni Dashboard.</p>
              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => setShowLogout(false)} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "1px solid #E5E7EB", background: "#fff", color: "#041822", fontWeight: "500", cursor: "pointer" }}>Cancel</button>
                <button onClick={() => { localStorage.clear(); navigate("/login"); }} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "none", backgroundColor: "#1D546D", color: "white", fontWeight: "600", cursor: "pointer" }}>Logout</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER */}
      <header style={{ background: "#041822", borderBottom: "1px solid #0a2535", position: "sticky", top: 0, zIndex: 1000 }}>
        <div style={{ height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 40px", boxSizing: "border-box" }}>
          <img src={logo} alt="GradLink" style={{ height: "42px", objectFit: "contain", cursor: "pointer" }} onClick={() => navigate("/alumni-dashboard")} />
          <div style={{ display: "flex", alignItems: "center", gap: "28px", fontSize: "14px", fontWeight: 500, marginLeft: "40px", flex: 1 }}>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <span key={item.path} onClick={() => navigate(item.path)}
                  style={{ cursor: "pointer", color: isActive ? "#5F9598" : "#E2E8F0", fontWeight: isActive ? 600 : 500, borderBottom: isActive ? "2px solid #5F9598" : "2px solid transparent", paddingBottom: "4px", transition: "all 0.2s ease" }}>
                  {item.label}
                </span>
              );
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <Badge badgeContent={notifCount || 0} color="error">
              <NotificationsNoneIcon style={{ color: "#E2E8F0", fontSize: "24px", cursor: "pointer" }} onClick={() => { if (notifCount > 0) { fetch(`http://localhost:8080/api/notifications/${loggedInUser.id}/read-all`, { method: "PATCH" }).then(() => setNotifCount(0)).catch(() => {}); } }} />
            </Badge>
            <ChatBubbleOutlineIcon onClick={() => navigate("/alumni-inbox")} style={{ color: "#E2E8F0", cursor: "pointer", fontSize: "24px" }} />
            <LogoutIcon onClick={() => setShowLogout(true)} style={{ color: "#E2E8F0", cursor: "pointer", fontSize: "24px" }} />
          </div>
        </div>
      </header>

      <div className="three-column-layout">

        {/* LEFT SIDEBAR — My Profile Summary */}
        <div className="left-sidebar">
          <Card className="sidebar-card">
            <CardContent style={{ textAlign: "center" }}>
              <Avatar style={{ background: "#1D546D", width: 56, height: 56, fontSize: 22, margin: "0 auto 10px" }}>
                {loggedInUser.name?.charAt(0) || "A"}
              </Avatar>
              <Typography style={{ fontWeight: 700, fontSize: 15, color: "#041822" }}>{loggedInUser.name || "Alumni"}</Typography>
              <Typography style={{ fontSize: 12, color: "#6B7280", marginBottom: 4 }}>{loggedInUser.jobTitle || "Alumni"}</Typography>
              <Typography style={{ fontSize: 12, color: "#9CA3AF" }}>{loggedInUser.department || ""} {loggedInUser.batch ? `• Batch ${loggedInUser.batch}` : ""}</Typography>
              <div style={{ borderTop: "1px solid #f0f4f8", marginTop: 14, paddingTop: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <Typography style={{ fontSize: 12, color: "#6B7280" }}>My Posts</Typography>
                  <Typography style={{ fontSize: 12, fontWeight: 700, color: "#1D546D" }}>{posts.filter(p => p.alumniId === alumniId).length}</Typography>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography style={{ fontSize: 12, color: "#6B7280" }}>Total Likes</Typography>
                  <Typography style={{ fontSize: 12, fontWeight: 700, color: "#1D546D" }}>{posts.filter(p => p.alumniId === alumniId).reduce((sum, p) => sum + (p.likes || 0), 0)}</Typography>
                </div>
              </div>
              <button onClick={() => navigate("/alumni-profile")}
                style={{ marginTop: 14, width: "100%", padding: "8px", borderRadius: 8, border: "1px solid #1D546D", background: "transparent", color: "#1D546D", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                View Profile
              </button>
            </CardContent>
          </Card>

          <Card className="sidebar-card" style={{ marginTop: 16 }}>
            <CardContent>
              <Typography style={{ fontWeight: 700, fontSize: 13, color: "#041822", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.5px" }}>Quick Links</Typography>
              {[
                { label: "🎓 My Career", path: "/alumni-career" },
                { label: "🤝 Mentorship", path: "/alumni-mentorship" },
                { label: "📋 Directory", path: "/directory" },
              ].map((link) => (
                <div key={link.path} onClick={() => navigate(link.path)}
                  style={{ padding: "8px 0", fontSize: 13, color: "#1D546D", cursor: "pointer", borderBottom: "1px solid #f0f4f8", fontWeight: 500 }}>
                  {link.label}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* CENTER FEED */}
        <div className="center-feed">

          {/* CREATE POST */}
          <Card className="create-post-card">
            <CardContent>
              <div className="create-header">
                <Avatar style={{ background: "#1D546D" }}>{loggedInUser.name?.charAt(0) || "A"}</Avatar>
                <TextField fullWidth multiline rows={3} placeholder="Share something with alumni..."
                  value={content} onChange={(e) => setContent(e.target.value)} />
              </div>

              {image && <img src={URL.createObjectURL(image)} alt="preview" className="post-image-preview" />}

              <div className="create-post-action">
                <label>
                  <input type="file" hidden accept="image/*" onChange={(e) => setImage(e.target.files[0])} />
                  <IconButton component="span"><ImageIcon /></IconButton>
                </label>
                <Button variant="contained" className="post-btn" onClick={handleCreatePost}>Post</Button>
              </div>
            </CardContent>
          </Card>

          {/* POSTS FEED */}
          {posts.map((post) => (
            <Card key={post.id} className="post-card">
              <CardContent>

                {/* POST HEADER */}
                <div className="post-header">
                  <div className="post-user">
                    <Avatar style={{ background: "#1D546D" }}>{(alumniNames[post.alumniId] || loggedInUser.name || "A").charAt(0).toUpperCase()}</Avatar>
                    <div>
                      <Typography className="post-name">
                        {post.alumniId === alumniId ? loggedInUser.name : (alumniNames[post.alumniId] || `Alumni #${post.alumniId}`)}
                      </Typography>
                      <Typography className="post-time">
                        {post.createdAt ? new Date(post.createdAt).toLocaleString() : ""}
                      </Typography>
                    </div>
                  </div>
                  {post.alumniId === alumniId && (
                    <IconButton onClick={(e) => handleOpen(e, post)}><MoreVertIcon /></IconButton>
                  )}
                </div>

                {/* EDIT MODE */}
                {editingPostId === post.id ? (
                  <div style={{ margin: "12px 0" }}>
                    <TextField fullWidth multiline rows={3} value={editContent} onChange={(e) => setEditContent(e.target.value)} />
                    <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                      <Button size="small" variant="contained" style={{ background: "#1D546D" }} onClick={() => handleEditSave(post.id)}>Save</Button>
                      <Button size="small" onClick={() => setEditingPostId(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <Typography className="post-content">{post.content}</Typography>
                )}

                {/* POST IMAGE */}
                {post.imageBase64 && <img src={post.imageBase64} alt="post" className="post-image" />}

                <Divider />

                {/* POST ACTIONS */}
                <div className="post-actions">
                  <Button startIcon={<ThumbUpAltOutlinedIcon />} onClick={() => handleLike(post.id)}>
                    Like ({post.likes || 0})
                  </Button>
                  <Button startIcon={<ChatBubbleOutlineIcon />} onClick={() => toggleComments(post.id)}>
                    Comment ({commentCounts[post.id] || 0})
                  </Button>
                </div>

                {/* COMMENTS */}
                {openComments[post.id] && (
                  <div className="comment-section">
                    <div className="add-comment">
                      <Avatar className="comment-avatar" style={{ background: "#1D546D" }}>{loggedInUser.name?.charAt(0) || "A"}</Avatar>
                      <TextField size="small" fullWidth placeholder="Write a comment..."
                        value={commentInputs[post.id] || ""}
                        onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                        onKeyDown={(e) => e.key === "Enter" && handleAddComment(post.id)}
                      />
                      <Button size="small" onClick={() => handleAddComment(post.id)}>Post</Button>
                    </div>

                    {(post.comments || []).map((comment) => (
                      <div key={comment.id} className="comment-card">
                        <Avatar className="comment-avatar" style={{ background: "#5F9598" }}>{comment.authorName?.charAt(0) || "U"}</Avatar>
                        <div className="comment-content">
                          <Typography className="comment-name">{comment.authorName}</Typography>
                          <Typography className="comment-text">{comment.text}</Typography>
                          <div className="comment-actions">
                            <Button size="small" onClick={() => handleLikeComment(post.id, comment.id)}>👍 {comment.likes || 0}</Button>
                            {comment.authorId === alumniId && (
                              <Button size="small" onClick={() => handleDeleteComment(post.id, comment.id)}>Delete</Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

              </CardContent>
            </Card>
          ))}

        </div>

        {/* RIGHT SIDEBAR — Stats + Tips */}
        <div className="right-sidebar">
          <Card className="sidebar-card">
            <CardContent>
              <Typography style={{ fontWeight: 700, fontSize: 13, color: "#041822", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.5px" }}>Feed Stats</Typography>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <Typography style={{ fontSize: 13, color: "#6B7280" }}>Total Posts</Typography>
                <Typography style={{ fontSize: 13, fontWeight: 700, color: "#1D546D" }}>{posts.length}</Typography>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <Typography style={{ fontSize: 13, color: "#6B7280" }}>Total Likes</Typography>
                <Typography style={{ fontSize: 13, fontWeight: 700, color: "#1D546D" }}>{posts.reduce((sum, p) => sum + (p.likes || 0), 0)}</Typography>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <Typography style={{ fontSize: 13, color: "#6B7280" }}>Total Comments</Typography>
                <Typography style={{ fontSize: 13, fontWeight: 700, color: "#1D546D" }}>{Object.values(commentCounts).reduce((a, b) => a + b, 0)}</Typography>
              </div>
            </CardContent>
          </Card>

          <Card className="sidebar-card" style={{ marginTop: 16 }}>
            <CardContent>
              <Typography style={{ fontWeight: 700, fontSize: 13, color: "#041822", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.5px" }}>Posting Tips</Typography>
              {[
                "💡 Share career milestones",
                "🤝 Offer mentorship advice",
                "💼 Post job opportunities",
                "🎓 Share learning resources",
                "👏 Celebrate achievements",
              ].map((tip, i) => (
                <Typography key={i} style={{ fontSize: 12, color: "#4B5563", marginBottom: 8, lineHeight: 1.5 }}>{tip}</Typography>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* MENU */}
        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
          <MenuItem onClick={() => { setEditingPostId(selectedPost?.id); setEditContent(selectedPost?.content); handleClose(); }}>
            <EditIcon fontSize="small" style={{ marginRight: 8 }} /> Edit
          </MenuItem>
          <MenuItem onClick={() => handleDelete(selectedPost?.id)}>
            <DeleteIcon fontSize="small" style={{ marginRight: 8 }} /> Delete
          </MenuItem>
        </Menu>

      </div>
    </>
  );
};

export default Post;
