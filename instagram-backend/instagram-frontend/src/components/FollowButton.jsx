import React, { useState } from 'react';
// Import your existing configured axios instance
import api from '../api/axios'; 

export const FollowButton = ({ targetUserId, initialIsFollowing, onFollowChange }) => {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [loading, setLoading] = useState(false);

  const handleFollowToggle = async () => {
    if (loading) return;
    setLoading(true);

    try {
      if (isFollowing) {
        // Axios Unfollow Request (DELETE /follow/:userId)
        await api.delete(`/follow/${targetUserId}`);
        setIsFollowing(false);
        onFollowChange(false); // Tells Profile.jsx to subtract 1 from the count
      } else {
        // Axios Follow Request (POST /follow/:userId)
        await api.post(`/follow/${targetUserId}`);
        setIsFollowing(true);
        onFollowChange(true); // Tells Profile.jsx to add 1 to the count
      }
    } catch (error) {
      console.error('Error updating follow status:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleFollowToggle}
      disabled={loading}
      className={`px-4 py-1.5 rounded font-semibold text-sm transition-colors ${
        isFollowing
          ? 'bg-gray-200 text-black hover:bg-gray-300' 
          : 'bg-blue-500 text-white hover:bg-blue-600' 
      }`}
    >
      {loading ? 'Processing...' : isFollowing ? 'Unfollow' : 'Follow'}
    </button>
  );
};