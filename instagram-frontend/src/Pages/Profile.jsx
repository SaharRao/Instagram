import React, { useState, useEffect } from "react";
import { FollowButton } from '../components/FollowButton';

function Profile() {
  const [userPosts, setUserPosts] = useState([]);
  const [userData] = useState({ id: 1, username: "asma", bio: "Software Engineer 💻 | Coffee Lover ☕", fullName: "Asma Khan" });

  // 1. Dynamic state variables to track stats without breaking or refreshing the view
  const [followerCount, setFollowerCount] = useState(150); // initial seed data
  const [followingCount, setFollowingCount] = useState(180); // initial seed data
  const [isFollowing, setIsFollowing] = useState(false);   // toggles starting layout state

  // 2. Callback function passed directly down to your FollowButton handler
  const handleFollowCountUpdate = (isNowFollowing) => {
    setIsFollowing(isNowFollowing);
    setFollowerCount((prevCount) => isNowFollowing ? prevCount + 1 : prevCount - 1);
  };

  // Backend se sirf is user ki posts load karna
  useEffect(() => {
    const fetchMyPosts = async () => {
      try {
        const res = await fetch(`http://localhost:3000/posts/user/${userData.id}`);
        if (res.ok) {
          const data = await res.json();
          setUserPosts(data);
        }
      } catch (err) {
        console.error("Profile posts loading error:", err);
      }
    };
    fetchMyPosts();
  }, [userData.id]);

  return (
    <div style={styles.container}>
      {/* PROFILE HEADER INFO */}
      <div style={styles.profileHeader}>
        <div style={styles.avatarContainer}>
          <img src="https://picsum.photos/150/150?random=5" alt="profile" style={styles.avatar} />
        </div>
        
        <div style={styles.infoContainer}>
          {/* Header section combining user handle name alongside the active button block */}
          <div style={styles.usernameHeaderRow}>
            <h2 style={styles.username}>@{userData.username}</h2>
            <FollowButton 
              targetUserId={userData.id}
              initialIsFollowing={isFollowing}
              onFollowChange={handleFollowCountUpdate}
            />
          </div>
          
          <div style={styles.statsRow}>
            <span><strong>{userPosts.length}</strong> posts</span>
            <span><strong>{followerCount}</strong> followers</span>
            <span><strong>{followingCount}</strong> following</span>
          </div>

          <div style={styles.bioSection}>
            <strong>{userData.fullName}</strong>
            <p style={{ margin: "5px 0 0 0", fontSize: "14px", color: "#262626" }}>{userData.bio}</p>
          </div>
        </div>
      </div>

      <hr style={{ border: "0", borderTop: "1px solid #dbdbdb", margin: "20px 0" }} />

      {/* INSTAGRAM GRID LAYOUT (3 Columns) */}
      <div style={styles.grid}>
        {userPosts.map((post) => (
          <div key={post.id} style={styles.gridItem}>
            <img src={post.image} alt="user upload" style={styles.gridImage} />
          </div>
        ))}
        {userPosts.length === 0 && (
          <p style={{ gridColumn: "span 3", textAlign: "center", color: "#999", marginTop: "20px" }}>No Posts Yet</p>
        )}
      </div>
    </div>
  );
}

// Styling Object
const styles = {
  container: { maxWidth: "600px", margin: "0 auto", backgroundColor: "#fff", minHeight: "100vh", fontFamily: "sans-serif", padding: "20px" },
  profileHeader: { display: "flex", gap: "40px", alignItems: "center", padding: "10px 0" },
  avatarContainer: { flex: "1", display: "flex", justifyContent: "center" },
  avatar: { width: "120px", height: "120px", borderRadius: "50%", objectFit: "cover", border: "1px solid #dbdbdb" },
  infoContainer: { flex: "2" },
  usernameHeaderRow: { display: "flex", alignItems: "center", gap: "20px", marginBottom: "15px" }, // Formats handle and button inline
  username: { fontSize: "24px", fontWeight: "300", margin: "0" },
  statsRow: { display: "flex", gap: "25px", marginBottom: "15px", fontSize: "15px" },
  bioSection: { fontSize: "15px", lineHeight: "1.4" },
  grid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "4px" },
  gridItem: { aspectRatio: "1 / 1", overflow: "hidden", backgroundColor: "#eee", cursor: "pointer" },
  gridImage: { width: "100%", height: "100%", objectFit: "cover" }
};

export default Profile;