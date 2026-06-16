import React, { useState, useEffect } from "react";

function Explore() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentUser, setCurrentUser] = useState({ id: 8, username: "asma", following: [] }); // Apka logged-in user

  // 1. Database se saare users load karna
  useEffect(() => {
    fetch("http://localhost:3000/users/all")
      .then((res) => res.json())
      .then((data) => {
        // Apne aap ko list mein se nikal dena
        const filtered = data.filter((u) => u.username !== currentUser.username);
        setUsers(filtered);
      });
  }, [currentUser.username]);

  // 2. Follow / Unfollow Button Click Handler
  const handleFollow = async (targetUsername) => {
    try {
      const res = await fetch("http://localhost:3000/users/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentUserId: currentUser.id, targetUsername }),
      });

      if (res.ok) {
        const updatedUser = await res.json();
        setCurrentUser(updatedUser); // Current user ki followings state update ho gayi
        alert(`Successfully updated follow status for @${targetUsername}`);
      }
    } catch (err) {
      console.error("Error following user:", err);
    }
  };

  // Search filter logic
  const displayedUsers = users.filter((user) =>
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.username?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={styles.container}>
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>Explore & Search</h2>
      
      {/* Search Bar Input */}
      <input
        type="text"
        placeholder="Search users by name or username..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={styles.searchBar}
      />

      {/* Users List Layout */}
      <div style={styles.listContainer}>
        {displayedUsers.map((user) => {
          const isFollowing = currentUser.following?.includes(user.username);
          return (
            <div key={user.id} style={styles.userCard}>
              <div style={styles.userInfo}>
                <div style={styles.avatarPlaceholder}></div>
                <div>
                  <strong style={{ display: "block" }}>{user.name}</strong>
                  <span style={{ color: "#777", fontSize: "14px" }}>@{user.username}</span>
                </div>
              </div>
              <button
                onClick={() => handleFollow(user.username)}
                style={{
                  ...styles.followBtn,
                  backgroundColor: isFollowing ? "#efefef" : "#0095f6",
                  color: isFollowing ? "#000" : "#fff",
                }}
              >
                {isFollowing ? "Following" : "Follow"}
              </button>
            </div>
          );
        })}
        {displayedUsers.length === 0 && (
          <p style={{ textAlign: "center", color: "#999" }}>No users found</p>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: "500px", margin: "0 auto", padding: "20px", fontFamily: "sans-serif", backgroundColor: "#fff", minHeight: "100vh" },
  searchBar: { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #dbdbdb", fontSize: "15px", marginBottom: "20px", boxSizing: "border-box" },
  listContainer: { display: "flex", flexDirection: "column", gap: "15px" },
  userCard: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f1f1f1" },
  userInfo: { display: "flex", alignItems: "center", gap: "15px" },
  avatarPlaceholder: { width: "45px", height: "45px", borderRadius: "50%", backgroundColor: "#eee" },
  followBtn: { border: "none", borderRadius: "5px", padding: "7px 15px", fontWeight: "bold", cursor: "pointer", fontSize: "14px" }
};

export default Explore;