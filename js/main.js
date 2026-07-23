/* ========================================
   回忆录 · 增强交互体验 JS
   版本：2.0 — UI Designer
   ======================================== */

'use strict';

document.addEventListener('DOMContentLoaded', function () {
  initHeroParticles();
  loadEvents();
  initScrollAnimations();
  initProgressBar();
  initBackToTop();
  initNavToggle();
  initNavScrollEffect();
});

// ========================================
// 1. 封面粒子效果
// ========================================
function initHeroParticles() {
  var container = document.getElementById('heroParticles');
  if (!container) return;

  var isMobile = window.innerWidth < 768;
  var count = isMobile ? 15 : 30;

  for (var i = 0; i < count; i++) {
    var particle = document.createElement('div');
    particle.className = 'hero-particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.width = (Math.random() * 3 + 1) + 'px';
    particle.style.height = particle.style.width;
    particle.style.animationDuration = (Math.random() * 15 + 10) + 's';
    particle.style.animationDelay = (Math.random() * 10) + 's';
    particle.style.opacity = Math.random() * 0.3 + 0.1;
    container.appendChild(particle);
  }
}

// ========================================
// 2. 加载事件数据
// ========================================
function loadEvents() {
  fetch('data/events.json')
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (events) {
      renderEvents(events);
      buildNav(events);
      // 渲染完成后重新触发滚动检测
      setTimeout(refreshScrollAnimations, 100);
    })
    .catch(function (err) {
      console.error('加载 events.json 失败:', err);
      document.getElementById('events-container').innerHTML =
        '<div class="container" style="text-align:center;padding:80px 0;">' +
          '<p style="font-size:1.1rem;color:var(--text-muted);margin-bottom:12px;">还没有添加回忆事件</p>' +
          '<p style="font-size:0.85rem;color:var(--text-muted-light);">请编辑 <code>data/events.json</code> 添加你的事件</p>' +
        '</div>';
    });
}

// ========================================
// 3. 渲染事件章节
// ========================================
function renderEvents(events) {
  var container = document.getElementById('events-container');
  var html = '';

  events.forEach(function (event, index) {
    var photoItems = buildPhotoItems(event);
    var videoHtml = buildVideoHtml(event);

    html +=
      '<section class="event-section" id="event-' + event.id + '">' +
        '<div class="container">' +
          '<div class="event-header">' +
            '<h2 class="event-title">' + escapeHtml(event.title) + '</h2>' +
            '<span class="event-date">' + escapeHtml(event.date) + '</span>' +
            '<p class="event-desc">' + escapeHtml(event.description) + '</p>' +
          '</div>' +
          '<div class="photo-grid" id="gallery-' + event.id + '">' +
            photoItems +
          '</div>' +
          videoHtml +
        '</div>' +
      '</section>';

    // 事件间分隔符
    if (index < events.length - 1) {
      html += '<div class="section-divider">&#x2726; &nbsp; &#x2726; &nbsp; &#x2726;</div>';
    }
  });

  container.innerHTML = html;

  // 为每个事件初始化 lightGallery
  events.forEach(function (event) {
    var galleryEl = document.getElementById('gallery-' + event.id);
    if (galleryEl && galleryEl.children.length > 0 && typeof lightGallery !== 'undefined') {
      try {
        lightGallery(galleryEl, {
          selector: 'a',
          plugins: [lgZoom, lgThumbnail, lgVideo],
          speed: 400,
          closeOnTap: true,
          closable: true,
          escKey: true,
          hideBarsDelay: 3000,
          thumbnail: true,
          animateThumb: true,
          videojs: false,
          youtubePlayerParams: { modestbranding: 1, rel: 0 },
          vimeoPlayerParams: { byline: 0, portrait: 0, title: 0 }
        });
      } catch (e) {
        console.warn('lightGallery init skipped:', e.message);
      }
    }
  });
}

// ========================================
// 4. 构建照片 HTML（含骨架屏 + 说明遮罩）
// ========================================
function buildPhotoItems(event) {
  var html = '';
  var photos = event.photos || [];
  var basePath = 'photos/' + event.id + '/';

  photos.forEach(function (photo, idx) {
    // 前 4 张为特色展示（仅当照片数 > 6 时）
    var isFeatured = idx < 4 && photos.length > 6;
    var caption = photo.caption || '';
    var src = basePath + encodeURIComponent(photo.file || photo);
    var imgSrc = src;

    html +=
      '<a class="' + (isFeatured ? 'featured ' : '') + '" href="' + src + '" ' +
        'data-sub-html="' + escapeHtml(caption) + '">' +
        // 骨架屏占位
        '<div class="skeleton"></div>' +
        '<img src="' + imgSrc + '" alt="' + escapeHtml(caption || event.title + ' ' + (idx + 1)) + '" ' +
          'loading="lazy" ' +
          'onerror="this.parentNode.removeChild(this);this.parentNode.classList.add(\'ph\');this.parentNode.querySelector(\'.skeleton\')?.remove();" ' +
          'onload="this.classList.add(\'loaded\');this.parentNode.querySelector(\'.skeleton\')?.remove();">' +
        '<div class="photo-caption">' + escapeHtml(caption) + '</div>' +
      '</a>';
  });

  return html;
}

// ========================================
// 5. 构建视频 HTML
// ========================================
function buildVideoHtml(event) {
  var videos = event.videos || [];
  if (videos.length === 0) return '';

  var html = '<div class="container"><div class="video-label">视频</div></div>';
  videos.forEach(function (video) {
    var src = 'videos/' + encodeURIComponent(video.file || video);
    html +=
      '<div class="container">' +
        '<div class="video-wrapper">' +
          '<video controls preload="metadata" poster="' + (video.poster || '') + '">' +
            '<source src="' + src + '" type="video/mp4">' +
            '您的浏览器不支持视频播放。' +
          '</video>' +
        '</div>' +
      '</div>';
  });

  return html;
}

// ========================================
// 6. 构建导航链接
// ========================================
function buildNav(events) {
  var nav = document.getElementById('navLinks');
  var html = '<a href="#top" data-nav="home">首页</a>';
  events.forEach(function (event) {
    html += '<a href="#event-' + event.id + '" data-section="event-' + event.id + '">' + escapeHtml(event.title) + '</a>';
  });
  nav.innerHTML = html;

  // 点击导航关闭汉堡菜单
  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      closeNavMenu();
    });
  });
}

// ========================================
// 7. 汉堡菜单控制
// ========================================
function initNavToggle() {
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('navLinks');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', function () {
    var isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen);
  });

  // 点击外部关闭
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.navbar')) {
      closeNavMenu();
    }
  });
}

function closeNavMenu() {
  var nav = document.getElementById('navLinks');
  var toggle = document.getElementById('navToggle');
  if (nav && toggle) {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }
}

// ========================================
// 8. 滚动动画（Intersection Observer）
// ========================================
var scrollObserver = null;

function initScrollAnimations() {
  // 创建观察器
  scrollObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // 观察一次后解绑
        scrollObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });
}

// 刷新观察（重新绑定动态生成的元素）
function refreshScrollAnimations() {
  // 观察事件章节
  document.querySelectorAll('.event-section:not(.visible)').forEach(function (el) {
    if (scrollObserver) scrollObserver.observe(el);
  });

  // 观察分隔符
  document.querySelectorAll('.section-divider:not(.visible)').forEach(function (el) {
    if (scrollObserver) scrollObserver.observe(el);
  });

  // 观察图片卡片（延迟交错进入）
  document.querySelectorAll('.photo-grid a').forEach(function (el, index) {
    // 用 setTimeout 实现交错效果
    setTimeout(function () {
      if (scrollObserver) scrollObserver.observe(el);
    }, index * 30);
  });
}

// ========================================
// 9. 阅读进度条
// ========================================
function initProgressBar() {
  var bar = document.getElementById('progressBar');
  if (!bar) return;

  function updateProgress() {
    var scrollTop = window.scrollY;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = Math.min(progress, 100) + '%';
  }

  window.addEventListener('scroll', updateProgress, { passive: true });
}

// ========================================
// 10. 回到顶部按钮
// ========================================
function initBackToTop() {
  var btn = document.getElementById('backToTop');
  if (!btn) return;

  window.addEventListener('scroll', function () {
    if (window.scrollY > window.innerHeight * 0.5) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ========================================
// 11. 导航栏滚动效果 + 活跃章节高亮
// ========================================
function initNavScrollEffect() {
  var navbar = document.getElementById('navbar');
  var navLinks = document.getElementById('navLinks');
  var hero = document.getElementById('top');
  if (!navbar) return;

  var sections = [];
  var navItems = [];

  function collectSections() {
    sections = [];
    navItems = [];

    // 收集所有事件章节
    document.querySelectorAll('.event-section[id]').forEach(function (section) {
      sections.push(section);
    });

    // 收集导航项
    if (navLinks) {
      navLinks.querySelectorAll('a[data-section]').forEach(function (item) {
        navItems.push(item);
      });
    }
  }

  function updateNav() {
    var scrollY = window.scrollY;
    var heroHeight = hero ? hero.offsetHeight : window.innerHeight;

    // 导航栏背景
    if (scrollY > 50) {
      navbar.classList.add('scrolled');
      navbar.classList.remove('at-hero');
    } else {
      navbar.classList.remove('scrolled');
      navbar.classList.add('at-hero');
    }

    // 活跃章节高亮
    var currentSection = '';
    var offset = 120;

    sections.forEach(function (section) {
      var top = section.offsetTop - offset;
      var bottom = top + section.offsetHeight;
      if (scrollY >= top && scrollY < bottom) {
        currentSection = section.id;
      }
    });

    navItems.forEach(function (item) {
      var sectionId = item.getAttribute('data-section');
      if (sectionId === currentSection) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // 首页高亮
    var homeLink = navLinks ? navLinks.querySelector('[data-nav="home"]') : null;
    if (homeLink) {
      if (scrollY < heroHeight * 0.6) {
        homeLink.classList.add('active');
      } else {
        homeLink.classList.remove('active');
      }
    }
  }

  // 首次收集
  setTimeout(collectSections, 200);

  // 观察器：DOM 变化时重新收集
  var mutationObserver = new MutationObserver(function () {
    collectSections();
  });
  mutationObserver.observe(document.getElementById('events-container'), {
    childList: true,
    subtree: true
  });

  window.addEventListener('scroll', updateNav, { passive: true });
  window.addEventListener('resize', collectSections, { passive: true });
  updateNav();
}

// ========================================
// 12. HTML 转义
// ========================================
function escapeHtml(str) {
  if (!str) return '';
  var div = document.createElement('div');
  div.appendChild(document.createTextNode(String(str)));
  return div.innerHTML;
}

// ========================================
// 13. 全局：电脑端点击大图任意位置退出
// ========================================
document.addEventListener('click', function (e) {
  var lg = document.querySelector('.lg-outer.lg-visible');
  if (!lg) return;
  if (e.target.closest('.lg-toolbar, .lg-thumb-outer, .lg-prev, .lg-next')) return;
  var closeBtn = lg.querySelector('.lg-close button');
  if (closeBtn) closeBtn.click();
});
