(function () {
  const department = document.body.dataset.department;
  const listEl = document.getElementById("courses-list");
  const searchInput = document.getElementById("course-search");
  const form = document.getElementById("add-course-form");

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }
  function escapeAttr(str) {
    return String(str).replace(/"/g, "&quot;");
  }

  function renderCourses(filterText = "") {
    const courses = getCourses(department);
    const filtered = filterText
      ? courses.filter((c) => c.name.toLowerCase().includes(filterText.toLowerCase()))
      : courses;

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state">${
        courses.length === 0
          ? "لسه مفيش كورسات مضافة في القسم ده. كن أول من يضيف كورس!"
          : "مفيش كورسات مطابقة للبحث."
      }</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((course) => {
        const commentsHtml = course.comments
          .map((c) => `<div class="comment-item"><strong>${escapeHtml(c.author)}:</strong> ${escapeHtml(c.text)}</div>`)
          .join("");

        return `
        <div class="item-card" data-id="${course.id}">
          <h3>${escapeHtml(course.name)}</h3>
          <p class="item-desc">${escapeHtml(course.description)}</p>
          <a class="item-link" href="${escapeAttr(course.link)}" target="_blank" rel="noopener">رابط الكورس ↗</a>
          <div class="item-actions">
            <button class="reaction-btn like-btn" data-id="${course.id}">👍 مفيد (${course.likes})</button>
          </div>
          <div class="comments-section">
            <details>
              <summary>التعليقات (${course.comments.length})</summary>
              <div class="comment-list">${commentsHtml || '<span class="form-hint">لسه مفيش تعليقات</span>'}</div>
              <form class="comment-form" data-id="${course.id}">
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

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const name = form.name.value.trim();
    const description = form.description.value.trim();
    const link = form.link.value.trim();
    if (!name || !description || !link) return;
    addCourse(department, { name, description, link });
    form.reset();
    renderCourses(searchInput.value);
  });

  searchInput.addEventListener("input", function () {
    renderCourses(searchInput.value);
  });

  listEl.addEventListener("click", function (e) {
    const likeBtn = e.target.closest(".like-btn");
    if (likeBtn) {
      toggleCourseLike(department, likeBtn.dataset.id);
      renderCourses(searchInput.value);
    }
  });

  listEl.addEventListener("submit", function (e) {
    const commentForm = e.target.closest(".comment-form");
    if (commentForm) {
      e.preventDefault();
      const author = commentForm.author.value.trim();
      const text = commentForm.text.value.trim();
      if (!author || !text) return;
      addCourseComment(department, commentForm.dataset.id, { author, text });
      renderCourses(searchInput.value);
    }
  });

  renderCourses();
})();