let currentUser = null;
let accounts = JSON.parse(localStorage.getItem("accounts")) || {};
let postsData = JSON.parse(localStorage.getItem("posts")) || [];
let following = JSON.parse(localStorage.getItem("following")) || {};
let notifications = JSON.parse(localStorage.getItem("notifications")) || {};

function createAccount() {
  const username = document.getElementById("accountUsername").value.trim();
  const avatar = document.getElementById("avatarUrl").value.trim() || "https://via.placeholder.com/50";
  const bio = document.getElementById("bioInput").value.trim() || "";

  if (!username) {
    alert("Please enter a username!");
    return;
  }

  accounts[username] = { avatar, bio };
  localStorage.setItem("accounts", JSON.stringify(accounts));
  document.getElementById("accountStatus").textContent = `Account created for @${username}`;
}

function login() {
  const username = document.getElementById("accountUsername").value.trim();
  if (accounts[username]) {
    currentUser = username;
    document.getElementById("accountStatus").textContent = `Logged in as @${username}`;
    document.querySelector(".account").style.display = "none";

    // Show composer and follow sections by removing the hidden class
    document.querySelector(".composer").classList.remove("hidden");
    document.querySelector(".follow").classList.remove("hidden");

    document.getElementById("logoutBtn").style.display = "inline-block";
    if (!following[currentUser]) following[currentUser] = [];
    renderPosts();
    renderFollowing();
    renderTrending();
  } else {
    alert("No account found. Please create one first.");
  }
}

function logout() {
  currentUser = null;
  document.querySelector(".account").style.display = "block";
  document.querySelector(".composer").style.display = "none";
  document.querySelector(".follow").style.display = "none";
  document.getElementById("accountStatus").textContent = "";
}

function addPost() {
  if (!currentUser) {
    alert("You must log in first!");
    return;
  }

  const input = document.getElementById("postInput");
  if (input.value.trim() !== "") {
    const newPost = {
      user: currentUser,
      avatar: accounts[currentUser].avatar,
      content: input.value,
      time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
      likes: 0,
      retweets: 0
    };

    postsData.unshift(newPost);
    localStorage.setItem("posts", JSON.stringify(postsData));
    renderPosts();
    renderTrending();
    input.value = "";
    document.getElementById("charCount").textContent = "0/280";
  }
}

function renderPosts() {
  const posts = document.getElementById("posts");
  posts.innerHTML = "";
  postsData.forEach((post, index) => {
    // Only show posts from people the current user follows (or themselves)
    if (following[currentUser].includes(post.user) || post.user === currentUser) {
      const postDiv = document.createElement("div");
      postDiv.className = "post";
      postDiv.innerHTML = `
        <img src="${post.avatar}" alt="avatar">
        <div class="post-content">
          <div class="post-header">@${post.user}</div>
          <div class="post-time">${post.time}</div>
          <div>${post.content}</div>
          <div class="actions">
            <button onclick="likePost(${index})">❤️ ${post.likes}</button>
            <button onclick="retweetPost(${index})">🔁 ${post.retweets}</button>
          </div>
        </div>
      `;
      posts.appendChild(postDiv);
    }
  });
}

function renderFollowing() {
  const list = document.getElementById("followingList");
  list.innerHTML = "";
  following[currentUser].forEach(user => {
    const li = document.createElement("li");
    li.textContent = `@${user}`;
    list.appendChild(li);
  });
}

function likePost(index) {
  postsData[index].likes++;
  localStorage.setItem("posts", JSON.stringify(postsData));
  renderPosts();
}

function retweetPost(index) {
  postsData[index].retweets++;
  localStorage.setItem("posts", JSON.stringify(postsData));
  renderPosts();
}

function renderTrending() {
  const trendingList = document.getElementById("trendingList");
  trendingList.innerHTML = "";
  const hashtags = {};
  postsData.forEach(post => {
    const matches = post.content.match(/#\w+/g);
    if (matches) {
      matches.forEach(tag => {
        hashtags[tag] = (hashtags[tag] || 0) + 1;
      });
    }
  });
  const sortedTags = Object.entries(hashtags).sort((a,b) => b[1]-a[1]).slice(0,5);
  sortedTags.forEach(([tag,count]) => {
    const li = document.createElement("li");
    li.textContent = `${tag} (${count})`;
    trendingList.appendChild(li);
  });
}

// Character counter
document.getElementById("postInput").addEventListener("input", function() {
  const count = this.value.length;
  document.getElementById("charCount").textContent = `${count}/280`;
});

function renderPosts() {
  const posts = document.getElementById("posts");
  posts.innerHTML = "";
  postsData.forEach((post, index) => {
    const postDiv = document.createElement("div");
    postDiv.className = "post";
    postDiv.innerHTML = `
      <img src="${post.avatar}" alt="avatar" onclick="viewProfile('${post.user}')" style="cursor:pointer;">
      <div class="post-content">
        <div class="post-header">@${post.user}</div>
        <div class="post-time">${post.time}</div>
        <div>${post.content}</div>
        <div class="actions">
          <button onclick="likePost(${index})">❤️ ${post.likes}</button>
          <button onclick="retweetPost(${index})">🔁 ${post.retweets}</button>
          ${post.user === currentUser ? `<button onclick="deletePost(${index})">🗑 Delete</button>` : ""}
        </div>
      </div>
    `;
    posts.appendChild(postDiv);
  });
}


// Show full profile page
function viewProfile(user) {
  document.getElementById("timeline").style.display = "none";
  document.getElementById("profilePage").classList.remove("hidden");

  const isFollowing = following[currentUser].includes(user);
  const account = accounts[user];

  const header = document.getElementById("profileHeader");
  header.innerHTML = `
    <img src="${account.avatar}" alt="avatar">
    <div>
      <h2>@${user}</h2>
      <p>${account.bio || "No bio yet."}</p>
      <p>Followers: ${countFollowers(user)}</p>
      <button onclick="toggleFollow('${user}')">
        ${isFollowing ? "Unfollow" : "Follow"}
      </button>
    </div>
  `;

  const profilePosts = document.getElementById("profilePosts");
  profilePosts.innerHTML = "";
  postsData.forEach((post, index) => {
    if (post.user === user) {
      const postDiv = document.createElement("div");
      postDiv.className = "post";
      postDiv.innerHTML = `
        <img src="${post.avatar}" alt="avatar">
        <div class="post-content">
          <div class="post-header">@${post.user}</div>
          <div class="post-time">${post.time}</div>
          <div>${post.content}</div>
          <div class="actions">
            <button onclick="likePost(${index})">❤️ ${post.likes}</button>
            <button onclick="retweetPost(${index})">🔁 ${post.retweets}</button>
          </div>
        </div>
      `;
      profilePosts.appendChild(postDiv);
    }
  });
}

// Close profile page
function closeProfile() {
  document.getElementById("profilePage").classList.add("hidden");
  document.getElementById("timeline").style.display = "block";
}

// Count followers
function countFollowers(user) {
  let count = 0;
  for (let follower in following) {
    if (following[follower].includes(user)) {
      count++;
    }
  }
  return count;
}

function viewProfile(user) {
  // Hide timeline, show profile page
  document.getElementById("timeline").style.display = "none";
  document.getElementById("profilePage").classList.remove("hidden");

  const account = accounts[user];
  if (!account) {
    document.getElementById("profileHeader").innerHTML = `<p>User @${user} does not exist.</p>`;
    document.getElementById("profilePosts").innerHTML = "";
    return;
  }

  const isFollowing = following[currentUser]?.includes(user);

  document.getElementById("profileHeader").innerHTML = `
    <img src="${account.avatar}" alt="avatar">
    <div>
      <h2>@${user}</h2>
      <p>${account.bio || "No bio yet."}</p>
      <p>Followers: ${countFollowers(user)}</p>
      ${user !== currentUser ? 
        `<button onclick="toggleFollow('${user}')">${isFollowing ? "Unfollow" : "Follow"}</button>` 
        : ""}
    </div>
  `;

  const profilePosts = document.getElementById("profilePosts");
  profilePosts.innerHTML = "";
  postsData.forEach((post, index) => {
    if (post.user === user) {
      const postDiv = document.createElement("div");
      postDiv.className = "post";
      postDiv.innerHTML = `
        <img src="${post.avatar}" alt="avatar">
        <div class="post-content">
          <div class="post-header">@${post.user}</div>
          <div class="post-time">${post.time}</div>
          <div>${post.content}</div>
          <div class="actions">
            <button onclick="likePost(${index})">❤️ ${post.likes}</button>
            <button onclick="retweetPost(${index})">🔁 ${post.retweets}</button>
            ${post.user === currentUser ? `<button onclick="deletePost(${index})">🗑 Delete</button>` : ""}
          </div>
        </div>
      `;
      profilePosts.appendChild(postDiv);
    }
  });
}

function toggleFollow(user) {
  if (!following[currentUser]) following[currentUser] = [];

  if (following[currentUser].includes(user)) {
    // Unfollow
    following[currentUser] = following[currentUser].filter(u => u !== user);
  } else {
    // Follow
    following[currentUser].push(user);
  }

  localStorage.setItem("following", JSON.stringify(following));
  viewProfile(user); // Refresh profile page with updated button + follower count
}

function notify(user, message) {
  if (!notifications[user]) notifications[user] = [];
  notifications[user].unshift(message);
  localStorage.setItem("notifications", JSON.stringify(notifications));
}

function likePost(index) {
  postsData[index].likes++;
  localStorage.setItem("posts", JSON.stringify(postsData));
  notify(postsData[index].user, `${currentUser} liked your post`);
  renderPosts();
}

function toggleFollow(user) {
  if (!following[currentUser]) following[currentUser] = [];
  if (following[currentUser].includes(user)) {
    following[currentUser] = following[currentUser].filter(u => u !== user);
    notify(user, `${currentUser} unfollowed you`);
  } else {
    following[currentUser].push(user);
    notify(user, `${currentUser} followed you`);
  }
  localStorage.setItem("following", JSON.stringify(following));
  viewProfile(user);
}

function showNotifications() {
  document.getElementById("timeline").style.display = "none";
  document.getElementById("profilePage").classList.add("hidden");
  document.getElementById("notifications").classList.remove("hidden");

  const list = document.getElementById("notificationsList");
  list.innerHTML = "";
  (notifications[currentUser] || []).forEach(note => {
    const li = document.createElement("li");
    li.textContent = note;
    list.appendChild(li);
  });
}

function deletePost(index) {
  // Only allow deleting if it's your own post
  if (postsData[index].user !== currentUser) {
    alert("You can only delete your own posts.");
    return;
  }

  postsData.splice(index, 1); // remove the post
  localStorage.setItem("posts", JSON.stringify(postsData));
  renderPosts(); // refresh feed
}
