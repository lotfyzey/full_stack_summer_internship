const DEPARTMENTS = {
  computer: "هندسة الحاسب",
  communications: "الاتصالات",
  control: "التحكم",
};

function getCourses(department) {
  const raw = localStorage.getItem(`courses_${department}`);
  return raw ? JSON.parse(raw) : [];
}

function saveCourses(department, courses) {
  localStorage.setItem(`courses_${department}`, JSON.stringify(courses));
}

function addCourse(department, { name, description, link }) {
  const courses = getCourses(department);
  courses.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name,
    description,
    link,
    likes: 0,
    comments: [],
  });
  saveCourses(department, courses);
}

function toggleCourseLike(department, courseId) {
  const courses = getCourses(department);
  const course = courses.find((c) => c.id === courseId);
  if (course) {
    course.likes += 1;
    saveCourses(department, courses);
  }
}

function addCourseComment(department, courseId, { author, text }) {
  const courses = getCourses(department);
  const course = courses.find((c) => c.id === courseId);
  if (course) {
    course.comments.push({ author, text, date: new Date().toISOString() });
    saveCourses(department, courses);
  }
}

function getVideos() {
  const raw = localStorage.getItem("videos");
  return raw ? JSON.parse(raw) : [];
}

function saveVideos(videos) {
  localStorage.setItem("videos", JSON.stringify(videos));
}

function addVideo({ title, description, link, category }) {
  const videos = getVideos();
  videos.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    title,
    description,
    link,
    category,
    reactions: { like: 0, love: 0, fire: 0 },
    comments: [],
  });
  saveVideos(videos);
}

function reactToVideo(videoId, reactionType) {
  const videos = getVideos();
  const video = videos.find((v) => v.id === videoId);
  if (video) {
    video.reactions[reactionType] = (video.reactions[reactionType] || 0) + 1;
    saveVideos(videos);
  }
}

function addVideoComment(videoId, { author, text }) {
  const videos = getVideos();
  const video = videos.find((v) => v.id === videoId);
  if (video) {
    video.comments.push({ author, text, date: new Date().toISOString() });
    saveVideos(videos);
  }
}

function getWebinar() {
  const raw = localStorage.getItem("webinar");
  return raw ? JSON.parse(raw) : null;
}

function saveWebinar(webinar) {
  localStorage.setItem("webinar", JSON.stringify(webinar));
}

function clearWebinar() {
  localStorage.removeItem("webinar");
}

function bookWebinar({ doctorName, title, datetime, link }) {
  saveWebinar({ doctorName, title, datetime, link });
}

function isWebinarUpcoming(webinar) {
  if (!webinar) return false;
  return new Date(webinar.datetime).getTime() > Date.now();
}

function pruneExpiredWebinar() {
  const webinar = getWebinar();
  if (webinar && !isWebinarUpcoming(webinar)) {
    clearWebinar();
    return null;
  }
  return webinar;
}