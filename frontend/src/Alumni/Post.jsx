
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Avatar,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  IconButton,
  Divider,
  Menu,
  MenuItem,
  Badge
} from "@mui/material";

import MoreVertIcon from "@mui/icons-material/MoreVert";
import ThumbUpAltOutlinedIcon from "@mui/icons-material/ThumbUpAltOutlined";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import ImageIcon from "@mui/icons-material/Image";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import LogoutIcon from "@mui/icons-material/Logout";
import logo from "../assets/gradlink-dark.png";

import "./Post.css";

const Post = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [posts, setPosts] = useState([]);
  const [showLogout, setShowLogout] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [file, setFile] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [commentInputs, setCommentInputs] = useState({});

  const currentUser = {
    name: "Sornaa",
    batch: "CSE 2026",
    avatar: "S"
  };

  // ================= CREATE POST =================
  const handleCreatePost = () => {
    if (!content.trim() && !image && !file) return;

    const newPost = {
      id: Date.now(),
      author: currentUser,
      content,
      image: image ? URL.createObjectURL(image) : null,
      file: file
        ? { name: file.name, url: URL.createObjectURL(file) }
        : null,
      likes: 0,
      comments: [],
      showComments: false,
      timestamp: new Date().toLocaleString()
    };

    setPosts([newPost, ...posts]);
    setContent("");
    setImage(null);
    setFile(null);
  };

  // ================= LIKE POST =================
  const handleLike = (id) => {
    setPosts(posts.map(p =>
      p.id === id ? { ...p, likes: p.likes + 1 } : p
    ));
  };

  // ================= TOGGLE COMMENTS =================
  const toggleComments = (id) => {
    setPosts(posts.map(p =>
      p.id === id ? { ...p, showComments: !p.showComments } : p
    ));
  };

  // ================= ADD COMMENT =================
  const handleAddComment = (postId) => {
    const text = commentInputs[postId];
    if (!text?.trim()) return;

    const newComment = {
      id: Date.now(),
      user: currentUser,
      text,
      likes: 0
    };

    setPosts(posts.map(p =>
      p.id === postId
        ? { ...p, comments: [...p.comments, newComment] }
        : p
    ));

    setCommentInputs({ ...commentInputs, [postId]: "" });
  };

  // ================= DELETE COMMENT =================
  const handleDeleteComment = (postId, commentId) => {
    setPosts(posts.map(p =>
      p.id === postId
        ? {
            ...p,
            comments: p.comments.filter(c => c.id !== commentId)
          }
        : p
    ));
  };

  // ================= LIKE COMMENT =================
  const handleLikeComment = (postId, commentId) => {
    setPosts(posts.map(p =>
      p.id === postId
        ? {
            ...p,
            comments: p.comments.map(c =>
              c.id === commentId
                ? { ...c, likes: c.likes + 1 }
                : c
            )
          }
        : p
    ));
  };

  // ================= DELETE POST =================
  const handleDelete = (id) => {
    setPosts(posts.filter(p => p.id !== id));
    handleClose();
  };

  // ================= EDIT POST =================
  const handleEdit = (id) => {
    const updated = prompt("Edit your post:", selectedPost?.content);
    if (!updated) return;

    setPosts(posts.map(p =>
      p.id === id ? { ...p, content: updated } : p
    ));

    handleClose();
  };

  const handleOpen = (e, post) => {
    setAnchorEl(e.currentTarget);
    setSelectedPost(post);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setSelectedPost(null);
  };

  const headerStyles = {
    header: {
      background: "#041822",
      borderBottom: "1px solid #E5E7EB",
      position: "sticky",
      top: 0,
      zIndex: 1000,
      width: "100%",
    },
    container: {
      height: "64px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 40px",
      boxSizing: "border-box",
    },
    logo: {
      height: "42px",
      cursor: "pointer",
      objectFit: "contain",
    },
    navCenter: {
      display: "flex",
      alignItems: "center",
      gap: "28px",
      color: "#E2E8F0",
      fontSize: "14px",
      fontWeight: 500,
      marginLeft: "40px",
    },
    rightMenu: {
      display: "flex",
      alignItems: "center",
      gap: "20px",
      color: "#E2E8F0",
    },
    iconWrapper: {
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
    },
  };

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
      {/* ===== LOGOUT MODAL ===== */}
      <AnimatePresence>
        {showLogout && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(6,30,41,0.45)",
              backdropFilter: "blur(6px)",
              zIndex: 9999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                background: "#FFFFFF",
                padding: "28px 30px",
                borderRadius: "12px",
                width: "340px",
                textAlign: "center",
                boxShadow: "0 14px 35px rgba(6,30,41,0.15)",
                border: "1px solid #E5E7EB",
              }}
            >
              <div
                style={{
                  width: "50px",
                  height: "50px",
                  borderRadius: "12px",
                  background: "#F3F4F4",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 16px",
                  fontSize: "20px",
                  color: "#041822",
                  fontWeight: "600",
                }}
              >
                ⎋
              </div>

              <h3
                style={{
                  color: "#041822",
                  marginBottom: "6px",
                  fontSize: "18px",
                  fontWeight: "600",
                }}
              >
                Confirm Logout
              </h3>

              <p
                style={{
                  fontSize: "13.5px",
                  color: "#6B7280",
                  marginBottom: "24px",
                  lineHeight: "1.6",
                }}
              >
                You are about to logout from the Alumni Dashboard.
                Please confirm to continue.
              </p>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={() => setShowLogout(false)}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid #E5E7EB",
                    background: "#ffffff",
                    color: "#041822",
                    fontWeight: "500",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>

                <button
                  onClick={() => navigate("/login")}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: "#1D546D",
                    color: "white",
                    fontWeight: "600",
                    cursor: "pointer",
                  }}
                >
                  Logout
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <header style={headerStyles.header}>
        <div style={headerStyles.container}>
          <img
            src={logo}
            alt="GradLink"
            style={headerStyles.logo}
            onClick={() => navigate("/alumni-dashboard")}
          />

          <div style={headerStyles.navCenter}>
            {navItems.map((item, index) => {
              const isActive = location.pathname === item.path;
              return (
                <span
                  key={index}
                  onClick={() => navigate(item.path)}
                  style={{
                    cursor: "pointer",
                    color: isActive ? "#5F9598" : "#E2E8F0",
                    fontWeight: isActive ? 600 : 500,
                    borderBottom: isActive
                      ? "2px solid #5F9598"
                      : "2px solid transparent",
                    paddingBottom: "4px",
                    transition: "all 0.2s ease",
                  }}
                >
                  {item.label}
                </span>
              );
            })}
          </div>

          <div style={headerStyles.rightMenu}>
            <div style={headerStyles.iconWrapper}>
              <Badge badgeContent={3} color="error">
                <NotificationsNoneIcon style={{ color: "#E2E8F0", fontSize: "24px" }} />
              </Badge>
            </div>

            <ChatBubbleOutlineIcon
              style={{ color: "#E2E8F0", cursor: "pointer", fontSize: "24px" }}
            />

            <LogoutIcon
              onClick={() => setShowLogout(true)}
              style={{ color: "#E2E8F0", cursor: "pointer", fontSize: "24px" }}
            />
          </div>
        </div>
      </header>

    <div className="three-column-layout">

      {/* LEFT SIDEBAR */}
      <div className="left-sidebar">
        <Card className="sidebar-card">
          <CardContent>
            <Typography variant="h6">Alumni Network</Typography>
            <Typography variant="body2">Connect & Share</Typography>
          </CardContent>
        </Card>
      </div>

      {/* CENTER FEED */}
      <div className="center-feed">

        {/* CREATE POST */}
        <Card className="create-post-card">
          <CardContent>

            <div className="create-header">
              <Avatar>{currentUser.avatar}</Avatar>
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder="Share something with alumni..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>

            {/* IMAGE PREVIEW */}
            {image && (
              <img
                src={URL.createObjectURL(image)}
                alt="preview"
                className="post-image-preview"
              />
            )}

            {/* FILE PREVIEW */}
            {file && (
              <div className="file-preview">
                📎 {file.name}
              </div>
            )}

            <div className="create-post-action">

              <label>
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => setImage(e.target.files[0])}
                />
                <IconButton component="span">
                  <ImageIcon />
                </IconButton>
              </label>

              <label>
                <input
                  type="file"
                  hidden
                  onChange={(e) => setFile(e.target.files[0])}
                />
                <IconButton component="span">
                  <AttachFileIcon />
                </IconButton>
              </label>

              <Button
                variant="contained"
                className="post-btn"
                onClick={handleCreatePost}
              >
                Post
              </Button>
            </div>

          </CardContent>
        </Card>

        {/* POSTS */}
        {posts.map(post => (
          <Card key={post.id} className="post-card">
            <CardContent>

              {/* HEADER */}
              <div className="post-header">
                <div className="post-user">
                  <Avatar>{post.author.avatar}</Avatar>
                  <div>
                    <Typography className="post-name">
                      {post.author.name}
                    </Typography>
                    <Typography className="post-time">
                      {post.timestamp}
                    </Typography>
                  </div>
                </div>

                <IconButton onClick={(e) => handleOpen(e, post)}>
                  <MoreVertIcon />
                </IconButton>
              </div>

              {/* CONTENT */}
              <Typography className="post-content">
                {post.content}
              </Typography>

              {/* IMAGE */}
              {post.image && (
                <img src={post.image} alt="post" className="post-image" />
              )}

              {/* FILE */}
              {post.file && (
                <a
                  href={post.file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="post-file"
                >
                  📎 {post.file.name}
                </a>
              )}

              <Divider />

              {/* ACTIONS */}
              <div className="post-actions">
                <Button
                  startIcon={<ThumbUpAltOutlinedIcon />}
                  onClick={() => handleLike(post.id)}
                >
                  Like ({post.likes})
                </Button>

                <Button
                  startIcon={<ChatBubbleOutlineIcon />}
                  onClick={() => toggleComments(post.id)}
                >
                  Comment ({post.comments.length})
                </Button>
              </div>

              {/* COMMENT SECTION */}
              {post.showComments && (
                <div className="comment-section">

                  <div className="add-comment">
                    <Avatar className="comment-avatar">
                      {currentUser.avatar}
                    </Avatar>

                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Write a comment..."
                      value={commentInputs[post.id] || ""}
                      onChange={(e) =>
                        setCommentInputs({
                          ...commentInputs,
                          [post.id]: e.target.value
                        })
                      }
                    />

                    <Button
                      size="small"
                      onClick={() => handleAddComment(post.id)}
                    >
                      Post
                    </Button>
                  </div>

                  {post.comments.map(comment => (
                    <div key={comment.id} className="comment-card">
                      <Avatar className="comment-avatar">
                        {comment.user.avatar}
                      </Avatar>

                      <div className="comment-content">
                        <Typography className="comment-name">
                          {comment.user.name}
                        </Typography>

                        <Typography className="comment-text">
                          {comment.text}
                        </Typography>

                        <div className="comment-actions">
                          <Button
                            size="small"
                            onClick={() =>
                              handleLikeComment(post.id, comment.id)
                            }
                          >
                            👍 {comment.likes}
                          </Button>

                          <Button
                            size="small"
                            onClick={() =>
                              handleDeleteComment(post.id, comment.id)
                            }
                          >
                            Delete
                          </Button>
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

      {/* RIGHT SIDEBAR */}
      <div className="right-sidebar">
        <Card className="sidebar-card">
          <CardContent>
            <Typography variant="h6">Trending</Typography>
            <Typography variant="body2">
              #AlumniMeet <br />
              #CareerOpportunities <br />
              #PlacementUpdates
            </Typography>
          </CardContent>
        </Card>
      </div>

      {/* MENU */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
        <MenuItem onClick={() => handleEdit(selectedPost?.id)}>
          <EditIcon fontSize="small" /> Edit
        </MenuItem>
        <MenuItem onClick={() => handleDelete(selectedPost?.id)}>
          <DeleteIcon fontSize="small" /> Delete
        </MenuItem>
      </Menu>

    </div>
    </>
  );
};

export default Post;

