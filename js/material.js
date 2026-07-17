(function () {
  const videosListEl = document.getElementById("videos-list");
  const addVideoForm = document.getElementById("add-video-form");
  const bookWebinarForm = document.getElementById("book-webinar-form");
  const webinarSlot = document.getElementById("webinar-card-slot");

  const REACTIONS = [
    { key: "like", emoji: "👍" },
    { key: "love", emoji: "❤️" },
    { key: "fire", emoji: "🔥" },
  ];

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }
  function escapeAttr(str) {
    return String(str).replace(/"/g, "&quot;");
  }

  function renderWebinarCard() {
    const webinar = pruneExpiredWebinar();
    if (!webinar) {
      webinarSlot.innerHTML = "";
      return;
    }
    const dt = new Date(webinar.datetime);
    const dateStr = dt.toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" });
    webinarSlot.innerHTML = `
      <div class="item-card webinar-card">
        <span class="item-tag">ويبنار محجوز</span>
        <h3>${escapeHtml(webinar.title)}</h3>
        <p class="item-desc">مع د. ${escapeHtml(webinar.doctorName)} &middot; ${dateStr}</p>
        <a class="item-link" href="${escapeAttr(webinar.link)}" target="_blank" rel="noopener">رابط الحضور (زووم/تيمز) ↗</a>
      </div>
    `;
  }

  bookWebinarForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const doctorName = bookWebinarForm.doctorName.value.trim();
    const title = bookWebinarForm.title.value.trim();
    const datetime = bookWebinarForm.datetime.value;
    const link = bookWebinarForm.link.value.trim();
    if (!doctorName || !title || !datetime || !link) return;

    if (new Date(datetime).getTime() <= Date.now()) {
      alert("من فضلك اختار معاد في المستقبل.");
      return;
    }

    bookWebinar({ doctorName, title, datetime, link });
    bookWebinarForm.reset();
    renderWebinarCard();
  });

  function renderVideos() {
    const videos = getVideos();
    if (videos.length === 0) {
      videosListEl.innerHTML = `<div class="empty-state">لسه مفيش فيديوهات مضافة. كن أول من يضيف فيديو!</div>`;
      return;
    }

    videosListEl.innerHTML = videos
      .map((video) => {
        const reactionsHtml = REACTIONS.map(
          (r) => `<button class="reaction-btn react-btn" data-id="${video.id}" data-reaction="${r.key}">${r.emoji} ${video.reactions[r.key] || 0}</button>`
        ).join("");

        const commentsHtml = video.comments
          .map((c) => `<div class="comment-item"><strong>${escapeHtml(c.author)}:</strong> ${escapeHtml(c.text)}</div>`)
          .join("");

        return `
        <div class="item-card" data-id="${video.id}">
          <span class="item-tag">${escapeHtml(video.category)}</span>
          <h3>${escapeHtml(video.title)}</h3>
          <p class="item-desc">${escapeHtml(video.description)}</p>
          <a class="item-link" href="${escapeAttr(video.link)}" target="_blank" rel="noopener">شاهد الفيديو ↗</a>
          <div class="item-actions">${reactionsHtml}</div>
          <div class="comments-section">
            <details>
              <summary>التعليقات (${video.comments.length})</summary>
              <div class="comment-list">${commentsHtml || '<span class="form-hint">لسه مفيش تعليقات</span>'}</div>
              <form class="comment-form" data-id="${video.id}">
                <input type="text" name="author" placeholder="اسمك" required />
                <input type="text" name="text" placeholder="اكتب تعليقك..." required />
                <button type="submit">إرسال</button>
              </form>
            </details>
          </div>
        </div>`;
      })
      .join("");
  }

  addVideoForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const title = addVideoForm.title.value.trim();
    const description = addVideoForm.description.value.trim();
    const link = addVideoForm.link.value.trim();
    const category = addVideoForm.category.value;
    if (!title || !description || !link) return;
    addVideo({ title, description, link, category });
    addVideoForm.reset();
    renderVideos();
  });

  videosListEl.addEventListener("click", function (e) {
    const reactBtn = e.target.closest(".react-btn");
    if (reactBtn) {
      reactToVideo(reactBtn.dataset.id, reactBtn.dataset.reaction);
      renderVideos();
    }
  });

  videosListEl.addEventListener("submit", function (e) {
    const commentForm = e.target.closest(".comment-form");
    if (commentForm) {
      e.preventDefault();
      const author = commentForm.author.value.trim();
      const text = commentForm.text.value.trim();
      if (!author || !text) return;
      addVideoComment(commentForm.dataset.id, { author, text });
      renderVideos();
    }
  });

  renderWebinarCard();
  renderVideos();
})();