function fetchUserProfile(userId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = {
        id: userId,
        name: "John Kramer",
        email: "Therealjigsaw@kramer.com",
        username: "JohnnyKrameriswatching"
      };
      resolve(user);
    }, 1000);
  });
}




function fetchUserPosts(userId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const posts = [
        {
          postId: 1,
          userId: userId,
          title: "Let the Game Begin",
          content: "I want to play a game..."
        },
        {
          postId: 2,
          userId: userId,
          title: "Lessons in Survival",
          content: "Those who appreciate life through suffering truly understand its value."
        },
        {
          postId: 3,
          userId: userId,
          title: "The Final Test",
          content: "Live or die, make your choice. Redemption is earned, not given."
        }
      ];
      resolve(posts);
    }, 1500);
  });
}



function fetchPostComments(postId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.3) {
        reject(new Error('Failed to fetch comments'));
        return;
      }
      const comments = [
        {
          commentId: 1,
          postId: postId,
          username: "DetectiveHoffman",
          comment: "You can't tell, but i'm smoldering rn."
        },
        {
          commentId: 2,
          postId: postId,
          username: "AmandaYung",
          comment: "I don't think I can ever get a vaccine ever again. Thanks alot!"
        },
        {
          commentId: 3,
          postId: postId,
          username: "DrGordon",
          comment: "Could I get my leg back?"
        }
      ];
      resolve(comments);
    }, 2000);
  });
}




async function fetchDataSequentially(userId) {
  console.log('Starting sequential fetch...');
  const startTime = Date.now();

    try {
      const user = await fetchUserProfile(userId);
      console.log("User profile retrieved:", user);

      const posts = await fetchUserPosts(userId);
      console.log("Posts retrieved:", posts);

      const comments = [];
      for (const post of posts) {
        const postComments = await fetchPostComments(post.postId);
        console.log(`Comments retrieved for post ${post.postId}:`, postComments);
        comments.push({ postId: post.postId, comments: postComments });
      }
      
      const endTime = Date.now();
      console.log(`Sequential fetch took ${endTime - startTime}ms`);

      return { user, posts, comments };

      } catch (error) {
      console.error('Error in sequential fetch:', error.message);
  }
}




async function fetchDataInParallel(userId) {
  console.log('Starting parallel fetch...');
  const startTime = Date.now();
  
  try {
    const [user, posts] = await Promise.all([
      fetchUserProfile(userId),
      fetchUserPosts(userId)
    ]);
    
    console.log('User and posts retrieved simultaneously');
    
    const commentsPromises = posts.map(post => fetchPostComments(post.postId));
    const allComments = await Promise.all(commentsPromises);
    
    const endTime = Date.now();
    console.log(`Parallel fetch took ${endTime - startTime}ms`);
    
    return { user, posts, allComments };
    
  } catch (error) {
    console.error('Error in parallel fetch:', error.message);
  }
}





async function fetchDataWithErrorHandling(userId) {
  try {
    const [user, posts] = await Promise.all([
      fetchUserProfile(userId),
      fetchUserPosts(userId)
    ]);
    
    const commentsPromises = posts.map(post =>
      fetchPostComments(post.postId)
        .then(comments => comments)
        .catch(error => {
          console.warn(`Failed to fetch comments for post ${post.postId}: ${error.message}`);
          return [];
        })
    );

    const allComments = await Promise.all(commentsPromises);

    const result = { user, posts, allComments };
    console.log("Fetch completed with partial or full success:", result);
    return result;

  } catch (error) {
  
    console.error("Error fetching data:", error.message);

    const partialData = {
      user: null,
      posts: [],
      allComments: [],
      message: "Some data could not be loaded. Please try again."
    };

    const resultsDiv = document.getElementById("results");
    if (resultsDiv) {
      resultsDiv.innerHTML = `<p style="color:red;">⚠️ ${partialData.message}</p>`;
    }

    return partialData;
  }
}




async function getUserContent(userId) {
  console.log("=== Fetching all user content ===");
  
  try {
    const user = await fetchUserProfile(userId);
    console.log("Step 1: User profile retrieved -", user.name);
    
    const posts = await fetchUserPosts(userId);
    console.log("Step 2: Posts retrieved -", posts.length, "posts");
    
    const commentsPromises = posts.map(post => fetchPostComments(post.postId));
    const allComments = await Promise.all(commentsPromises);
    console.log("Step 3: Comments retrieved");
    
    const allContent = {
      user: user,
      posts: posts,
      comments: allComments
    };
    
    return allContent;
    
  } catch (error) {
    console.error("Failed to fetch user content:", error.message);
    throw error;
  }
}



document.getElementById("sequentialBtn").addEventListener("click", async () => {
  const resultsDiv = document.getElementById("results");
  resultsDiv.innerHTML = "Loading sequential fetch...";
  
  try {
    const data = await fetchDataSequentially(1);
    displayResults(data, resultsDiv);
  } catch (error) {
    resultsDiv.innerHTML = `<p style="color:red;">Error: ${error.message}</p>`;
  }
});

document.getElementById("parallelBtn").addEventListener("click", async () => {
  const resultsDiv = document.getElementById("results");
  resultsDiv.innerHTML = "Loading parallel fetch...";
  
  try {
    const data = await fetchDataInParallel(1);
    displayResults(data, resultsDiv);
  } catch (error) {
    resultsDiv.innerHTML = `<p style="color:red;">Error: ${error.message}</p>`;
  }
});





function displayResults(data, container) {
  container.innerHTML = "";

  if (!data || !data.user || !Array.isArray(data.posts)) {
    container.innerHTML = `<p style="color:red;">⚠️ Unable to load full data. Please try again.</p>`;
    console.warn("displayResults() received incomplete data:", data);
    return;
  }

  let commentGroups = data.comments || data.allComments || [];
  if (commentGroups.length && !Array.isArray(commentGroups[0])) {
    commentGroups = commentGroups.map(group => group.comments || []);
  }

  const userInfo = document.createElement("div");
  userInfo.innerHTML = `
    <h2>Results:</h2>
    <p>User: ${data.user.name}</p>
    <p>Email: ${data.user.email}</p>
  `;
  container.appendChild(userInfo);

  data.posts.forEach((post, index) => {
    const postDiv = document.createElement("div");
    postDiv.innerHTML = `
      <h3>${post.title}</h3>
      <p>${post.content}</p>
    `;

    const commentsList = document.createElement("ul");
    const comments = commentGroups[index] || [];

    if (!comments.length) {
      const li = document.createElement("li");
      li.textContent = "No comments (failed to load)";
      commentsList.appendChild(li);
    } else {
      comments.forEach(comment => {
        const li = document.createElement("li");
        li.textContent = `${comment.username}: ${comment.comment}`;
        commentsList.appendChild(li);
      });
    }

    postDiv.appendChild(commentsList);
    container.appendChild(postDiv);
  });
}