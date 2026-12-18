import { useState } from "react";

function LikeButton() {
  const [likes, setLikes] = useState(0);

  return (
    <div className="row">
      <button onClick={() => setLikes(likes + 1)}>Add a like</button>
      <span>Likes: {likes}</span>
    </div>
  );
}

export default LikeButton;
