import { useState } from "react";

function CreatePost() {
  const [image, setImage] = useState("");
  const [caption, setCaption] = useState("");

  const handlePost = async () => {
    try {
      const response = await fetch(
        "http://localhost:3000/posts",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image,
            caption,
          }),
        }
      );

      const data = await response.json();

      console.log(data);
      alert("Post Created Successfully");

      setImage("");
      setCaption("");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div>
      <h2>Create Post</h2>

      <input
        type="text"
        placeholder="Image URL"
        value={image}
        onChange={(e) => setImage(e.target.value)}
      />

      <br /><br />

      <input
        type="text"
        placeholder="Caption"
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
      />

      <br /><br />

      <button onClick={handlePost}>
        Create Post
      </button>
    </div>
  );
}

export default CreatePost;