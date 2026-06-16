import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
// 💡 Custom axios config use kar rahe hain jo aapke project mein pehle se bani hai
import API from "../api/axios"; 

function Home() {
  const navigate = useNavigate();

  // --- STATES ---
  const [userData] = useState({ id: 1, username: "asma" }); // Logged-in user
  
  // State to keep track of numeric IDs that the logged-in user follows
  const [followingList, setFollowingList] = useState([]); 

  // Dynamic Posts State (Muneeb ki ID ko direct integer 3 de diya hai taaki 400 error na aaye)
  const [posts, setPosts] = useState([
    {
      id: 1,
      userId: 3, // Valid integer for NestJS ParseIntPipe
      username: "muneeb",
      image: "https://picsum.photos/600/600?random=10",
      caption: "Loving the weather today! 🌤️",
      likes: 1,
      hasLiked: false,
      comments: [
        { username: "ayesha", text: "Nice picture!" },
        { username: "ali", text: "Awesome view" }
      ]
    }
  ]);

  // Dynamic Stories State
  const [stories, setStories] = useState([
    { id: 1, userId: 3, username: "muneeb", image: "https://picsum.photos/100/100?random=1" },
    { id: 5, userId: 4, username: "ayesha", image: "https://picsum.photos/100/100?random=2" },
    { id: 3, userId: 5, username: "ali", image: "https://picsum.photos/100/100?random=3" }
  ]);

  const [showPostForm, setShowPostForm] = useState(false);
  const [postCaption, setPostCaption] = useState("");
  const [commentInputs, setCommentInputs] = useState({});

  const storyInputRef = useRef(null);
  const postInputRef = useRef(null);

  // --- FUNCTIONS ---
  const handleFollowToggle = async (targetUserId) => {
    // Agar string uuid/placeholder pass ho jaye toh use static number 3 par map kar dein testing ke liye
    let safeId = targetUserId;
    if (typeof targetUserId === 'string' && isNaN(Number(targetUserId))) {
      safeId = 3; 
    }

    const targetIdParsed = parseInt(safeId, 10);
    
    if (isNaN(targetIdParsed)) {
      console.error("Invalid numeric ID format rejected.");
      return;
    }

    const isAlreadyFollowing = followingList.includes(targetIdParsed);

    try {
      if (isAlreadyFollowing) {
        await API.delete(`/follow/${targetIdParsed}`);
        setFollowingList(prev => prev.filter(id => id !== targetIdParsed));
      } else {
        await API.post(`/follow/${targetIdParsed}`);
        setFollowingList(prev => [...prev, targetIdParsed]);
      }
    } catch (error) {
      console.error("Follow/Unfollow tracking error:", error);
      
      // Local UI fallback block taaki dummy flows working rahein
      if (isAlreadyFollowing) {
        setFollowingList(prev => prev.filter(id => id !== targetIdParsed));
      } else {
        setFollowingList(prev => [...prev, targetIdParsed]);
      }
    }
  };

  const handleStoryUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      const newStory = {
        id: Date.now(),
        userId: userData.id, 
        username: userData.username,
        image: imageUrl
      };
      setStories([newStory, ...stories]);
      alert("Story added successfully!");
    }
  };

  const handlePostUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      const newPost = {
        id: Date.now(),
        userId: userData.id, 
        username: userData.username,
        image: imageUrl,
        caption: postCaption || "No caption",
        likes: 0,
        hasLiked: false,
        comments: []
      };
      setPosts([newPost, ...posts]);
      setPostCaption("");
      setShowPostForm(false);
      alert("Post published successfully!");
    }
  };

  const handleLike = (postId) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          likes: post.hasLiked ? post.likes - 1 : post.likes + 1,
          hasLiked: !post.hasLiked
        };
      }
      return post;
    }));
  };

  const handleAddComment = (postId, e) => {
    e.preventDefault();
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;

    setPosts(posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          comments: [...post.comments, { username: userData.username, text: text }]
        };
      }
      return post;
    }));
    setCommentInputs({ ...commentInputs, [postId]: "" });
  };

  return (
    <div style={styles.container}>
      
      {/* INSTAGRAM HEADER */}
      <div style={styles.header}>
        <h2 style={styles.logo}>Instagram</h2>
        
        <div style={styles.headerRight}>
          <button 
            onClick={() => navigate("/chat")} 
            style={styles.chatIconBtn}
            title="Direct Messages"
          >
            📥
          </button>

          <button onClick={() => setShowPostForm(!showPostForm)} style={styles.createPostBtn}>
            {showPostForm ? "Cancel" : "➕ New Post"}
          </button>
        </div>
      </div>

      {/* HIDDEN GALLERY INPUT FOR STORY */}
      <input 
        type="file" 
        accept="image/*" 
        ref={storyInputRef} 
        style={{ display: "none" }} 
        onChange={handleStoryUpload} 
      />

      {/* INSTAGRAM STORIES BAR */}
      <div style={styles.storiesContainer}>
        <div style={styles.storyCard} onClick={() => storyInputRef.current.click()}>
          <div style={{ ...styles.storyCircle, borderColor: "#0095f6" }}>
            <img src="https://picsum.photos/100/100?random=5" alt="my avatar" style={styles.storyImg} />
            <div style={styles.plusBadge}>+</div>
          </div>
          <span style={{ ...styles.storyUserText, fontWeight: "bold" }}>Your Story</span>
        </div>

        {stories.map((story) => (
          <div key={story.id} style={styles.storyCard} onClick={() => navigate(`/profile/${story.userId || story.id}`)}>
            <div style={styles.storyCircle}>
              <img src={story.image} alt={story.username} style={styles.storyImg} />
            </div>
            <span style={styles.storyUserText}>{story.username}</span>
          </div>
        ))}
      </div>

      {/* USER POST CREATOR PANEL */}
      {showPostForm && (
        <div style={styles.uploadBox}>
          <h4 style={{ margin: "0 0 10px 0" }}>Create New Post</h4>
          <input 
            type="text" 
            placeholder="Write a caption here..." 
            value={postCaption}
            onChange={(e) => setPostCaption(e.target.value)}
            style={styles.inputField}
          />
          <input 
            type="file" 
            accept="image/*" 
            ref={postInputRef} 
            style={{ display: "none" }} 
            onChange={handlePostUpload} 
          />
          <button 
            type="button" 
            onClick={() => {
              if(!postCaption.trim()) { alert("Pehle caption likhein!"); return; }
              postInputRef.current.click();
            }} 
            style={styles.galleryBtn}
          >
            📁 Open Gallery & Share
          </button>
        </div>
      )}

      {/* INSTAGRAM TIMELINE FEED */}
      <div style={{ paddingBottom: "5px" }}>
        {posts.map((post) => {
          const isFollowingUser = followingList.includes(Number(post.userId));

          return (
            <div key={post.id} style={styles.postCard}>
              
              <div style={styles.postHeader}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => navigate(`/profile/${post.userId || post.id}`)}>
                  <div style={styles.avatarPlaceholder}></div>
                  <strong>{post.username}</strong>
                </div>

                {post.username !== userData.username && (
                  <button
                    onClick={() => handleFollowToggle(post.userId)}
                    style={{
                      ...styles.followActionBtn,
                      backgroundColor: isFollowingUser ? "#efefef" : "#0095f6",
                      color: isFollowingUser ? "#000" : "#fff",
                    }}
                  >
                    {isFollowingUser ? "Following" : "Follow"}
                  </button>
                )}
              </div>

              <img 
                src={post.image} 
                alt="Post Content" 
                style={styles.postMedia} 
                onDoubleClick={() => handleLike(post.id)}
              />

              <div style={styles.actionRow}>
                <span onClick={() => handleLike(post.id)} style={{ cursor: "pointer", fontSize: "24px" }}>
                  {post.hasLiked ? "❤️" : "🤍"}
                </span>
                <span style={{ fontSize: "24px", cursor: "pointer" }}>💬</span>
              </div>

              <div style={{ padding: "0 15px 10px 15px" }}>
                <strong>{post.likes} likes</strong>
                <p style={{ margin: "5px 0", fontSize: "14px" }}>
                  <strong>{post.username}</strong> {post.caption}
                </p>

                {post.comments.map((comment, index) => (
                  <p key={index} style={styles.commentLine}>
                    <strong>{comment.username}</strong> {comment.text}
                  </p>
                ))}
              </div>

              <form onSubmit={(e) => handleAddComment(post.id, e)} style={styles.commentBar}>
                <input
                  type="text"
                  placeholder={`Add a comment as ${userData.username}...`}
                  value={commentInputs[post.id] || ""}
                  onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                  style={styles.commentInput}
                />
                <button type="submit" style={styles.commentSubmitBtn}>Post</button>
              </form>

            </div>
          );
        })}
      </div>

    </div>
  );
}

// 👑 FIXED STYLES BLOCK (Yahan bracket syntax bilkul wrap aur strict hai)
const styles = {
  container: { maxWidth: "450px", margin: "0 auto", backgroundColor: "#fff", minHeight: "100vh", fontFamily: "sans-serif", borderLeft: "1px solid #dbdbdb", borderRight: "1px solid #dbdbdb" },
  header: { display: "flex", justifyContent: "space-between", padding: "10px 15px", borderBottom: "1px solid #dbdbdb", alignItems: "center", position: "sticky", top: 0, backgroundColor: "#fff", zIndex: 10 },
  logo: { fontSize: "22px", margin: 0, fontWeight: "bold", fontStyle: "italic", letterSpacing: "1px" },
  headerRight: { display: "flex", alignItems: "center", gap: "12px" }, 
  chatIconBtn: { backgroundColor: "transparent", border: "none", fontSize: "22px", cursor: "pointer", padding: "4px", display: "flex", alignItems: "center" }, 
  createPostBtn: { backgroundColor: "#0095f6", color: "#fff", border: "none", borderRadius: "4px", padding: "6px 12px", cursor: "pointer", fontWeight: "bold" },
  storiesContainer: { display: "flex", padding: "12px 15px", overflowX: "auto", borderBottom: "1px solid #dbdbdb", gap: "12px" },
  storyCard: { display: "flex", flexDirection: "column", alignItems: "center", minWidth: "65px", cursor: "pointer" },
  storyCircle: { width: "56px", height: "56px", borderRadius: "50%", padding: "2px", border: "2px solid #c13584", position: "relative" },
  storyImg: { width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" },
  plusBadge: { position: "absolute", bottom: 0, right: 0, backgroundColor: "#0095f6", color: "#fff", borderRadius: "50%", width: "16px", height: "16px", fontSize: "12px", display: "flex", justifyContent: "center", alignItems: "center", border: "2px solid #fff", fontWeight: "bold" },
  storyUserText: { fontSize: "11px", marginTop: "5px", color: "#262626", overflow: "hidden", textOverflow: "ellipsis", width: "60px", textAlign: "center" },
  uploadBox: { padding: "15px", backgroundColor: "#f9f9f9", borderBottom: "1px solid #dbdbdb", display: "flex", flexDirection: "column", gap: "10px" },
  inputField: { padding: "8px", border: "1px solid #ccc", borderRadius: "4px", fontSize: "14px" },
  galleryBtn: { padding: "10px", backgroundColor: "#4CAF50", color: "#fff", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer", textAlign: "center" },
  postCard: { borderBottom: "1px solid #dbdbdb", display: "flex", flexDirection: "column", marginTop: "5px" },
  postHeader: { display: "flex", padding: "10px 15px", alignItems: "center", justifyContent: "space-between", fontSize: "14px" },
  avatarPlaceholder: { width: "30px", height: "30px", borderRadius: "50%", backgroundColor: "#eee" },
  followActionBtn: { border: "none", borderRadius: "4px", padding: "5px 12px", cursor: "pointer", fontWeight: "bold", fontSize: "13px" },
  postMedia: { width: "100%", maxHeight: "450px", objectFit: "cover" },
  actionRow: { padding: "10px 15px 5px 15px", display: "flex", gap: "15px" },
  commentLine: { margin: "3px 0", fontSize: "13px", color: "#333" },
  commentBar: { display: "flex", borderTop: "1px solid #efefef", padding: "10px 15px", alignItems: "center" },
  commentInput: { flex: 1, border: "none", outline: "none", fontSize: "14px" },
  commentSubmitBtn: { background: "none", border: "none", color: "#0095f6", fontWeight: "bold", cursor: "pointer" }
};

export default Home;