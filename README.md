# 📖 我们的回忆录

一个回忆录风格的在线照片/视频展示网站，部署在 GitHub Pages 上，免费、无需服务器。

## 快速开始

### 第一步：上传照片

把照片和视频放到对应文件夹：

```
photos/事件名/      ← 照片放这里（支持 jpg/png/webp）
videos/             ← 视频放这里（支持 mp4）
```

例如：`photos/our-wedding/wedding-01.jpg`

### 第二步：编辑事件配置

打开 `data/events.json`，按照以下格式添加你的事件：

```json
{
  "id": "your-event-name",          // 文件夹名字，不能有中文和空格
  "title": "事件标题",               // 显示在页面上的标题
  "date": "2024年5月",              // 日期文本
  "description": "事件描述文字",     // 简短描述
  "photos": [
    { "file": "photo-01.jpg", "caption": "照片说明" },
    { "file": "photo-02.jpg", "caption": "另一张照片说明" }
  ],
  "videos": [
    { "file": "video.mp4", "poster": "" }
  ]
}
```

> **提示**：如果某事件没有视频，把 `"videos": []` 留空即可。

### 第三步：提交到 GitHub

1. 打开你的 GitHub 仓库
2. 点击 **Add file** → **Upload files**
3. 把照片、视频和编辑好的文件拖进去
4. 点击 **Commit changes**

等待 1-2 分钟，GitHub Actions 会自动构建部署。

### 第四步：访问网站

网址：`https://WDJWDJWDJWDJWDJ.github.io/memoir/`

---

## 项目结构

```
memoir/
├── index.html          # 主页面
├── css/style.css       # 样式文件
├── js/main.js          # JavaScript 逻辑
├── data/events.json    # 事件配置文件 ← 你需要编辑这个
├── photos/             # 照片文件夹
│   └── 事件名/         # 每个事件一个子文件夹
├── videos/             # 视频文件夹
└── README.md           # 本说明文件
```

## 技术栈

- [lightGallery](https://www.lightgalleryjs.com/) - 相册展示组件
- GitHub Pages - 免费托管
- 纯静态页面，无需后端服务器
