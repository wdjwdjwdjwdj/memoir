/* ========================================
   回忆录 · Main JavaScript
   ======================================== */

document.addEventListener('DOMContentLoaded', function () {
  loadEvents();
});

/** 加载 events.json 并渲染页面 */
function loadEvents() {
  fetch('data/events.json')
    .then(function (res) { return res.json(); })
    .then(function (events) {
      renderEvents(events);
      buildNav(events);
    })
    .catch(function (err) {
      console.error('加载 events.json 失败:', err);
      document.getElementById('events-container').innerHTML =
        '<p style="text-align:center;padding:60px 0;color:#999;">请先编辑 data/events.json 添加你的事件</p>';
    });
}

/** 渲染所有事件章节 */
function renderEvents(events) {
  var container = document.getElementById('events-container');
  var html = '';

  events.forEach(function (event, index) {
    var photoItems = buildPhotoItems(event);
    var videoHtml = buildVideoHtml(event);

    html +=
      '<section class="event-section" id="event-' + event.id + '">' +
        '<div class="event-header">' +
          '<h2 class="event-title">' + escapeHtml(event.title) + '</h2>' +
          '<span class="event-date">' + escapeHtml(event.date) + '</span>' +
          '<p class="event-desc">' + escapeHtml(event.description) + '</p>' +
        '</div>' +
        '<div class="photo-grid" id="gallery-' + event.id + '">' +
          photoItems +
        '</div>' +
        videoHtml +
      '</section>';

    // 在事件之间添加分隔符（除了最后一个）
    if (index < events.length - 1) {
      html += '<div class="section-divider">&#9670; &#9670; &#9670;</div>';
    }
  });

  container.innerHTML = html;

  // 为每个事件初始化 lightGallery
  events.forEach(function (event) {
    var galleryEl = document.getElementById('gallery-' + event.id);
    if (galleryEl && galleryEl.children.length > 0) {
      lightGallery(galleryEl, {
        selector: 'a',
        plugins: [lgZoom, lgThumbnail, lgVideo],
        speed: 400,
        videojs: false,
        youtubePlayerParams: { modestbranding: 1, rel: 0 },
        vimeoPlayerParams: { byline: 0, portrait: 0, title: 0 }
      });
    }
  });
}

/** 构建照片 HTML */
function buildPhotoItems(event) {
  var html = '';
  var photos = event.photos || [];
  var basePath = 'photos/' + event.id + '/';

  photos.forEach(function (photo, idx) {
    var isFeatured = idx === 0 && photos.length > 4;
    var caption = photo.caption || event.title + ' ' + (idx + 1);
    var src = basePath + encodeURIComponent(photo.file || photo);
    var imgSrc = src;

    html +=
      '<a class="' + (isFeatured ? 'featured ' : '') + '" href="' + src + '" ' +
        'data-sub-html="' + escapeHtml(caption) + '">' +
        '<img src="' + imgSrc + '" alt="' + escapeHtml(caption) + '" loading="lazy">' +
      '</a>';
  });

  return html;
}

/** 构建视频 HTML */
function buildVideoHtml(event) {
  var videos = event.videos || [];
  if (videos.length === 0) return '';

  var html = '<div class="video-label">&#9654; 视频</div>';
  videos.forEach(function (video) {
    var src = 'videos/' + encodeURIComponent(video.file || video);
    html +=
      '<div class="video-wrapper">' +
        '<video controls preload="metadata" poster="' + (video.poster || '') + '">' +
          '<source src="' + src + '" type="video/mp4">' +
          '您的浏览器不支持视频播放。' +
        '</video>' +
      '</div>';
  });

  return html;
}

/** 构建导航链接 */
function buildNav(events) {
  var nav = document.getElementById('navLinks');
  var html = '<a href="#top">首页</a>';
  events.forEach(function (event) {
    html += '<a href="#event-' + event.id + '">' + escapeHtml(event.title) + '</a>';
  });
  nav.innerHTML = html;
}

/** HTML 转义 */
function escapeHtml(str) {
  if (!str) return '';
  var div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}
